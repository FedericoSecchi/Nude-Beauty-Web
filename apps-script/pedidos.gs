/**
 * NUDE · Pedidos de la web → planilla + mail a Soledad.
 *
 * Se pega en la planilla de pedidos (Extensiones → Apps Script) y se publica como app web.
 * La web le manda cada pedido por POST (netlify/functions/_shared/avisos.ts).
 *
 * Primera vez: elegir la función `preparar` y tocar Ejecutar. Crea el secreto y lo muestra en el
 * registro para copiarlo a Netlify (ORDER_WEBHOOK_SECRET). El secreto no está en este archivo.
 *
 * @OnlyCurrentDoc
 */

var MAIL_AVISOS = 'nudecosmeticaclean@gmail.com';
var VERSION = '1';

var COLUMNAS = [
  'Fecha', 'ID', 'Tipo', 'Estado', 'Cliente', 'Email', 'Teléfono', 'DNI', 'Entrega', 'Dirección',
  'Productos', 'Subtotal', 'Descuentos', 'Envío', 'Total', 'Medio de pago', 'ID pago MP',
  'Notas o motivo', 'Pedido relacionado', 'Despachado', 'Mail enviado',
];
var COL_ID = 2;
var COL_DESPACHADO = 20; // La completa Soledad: el script nunca la pisa.
var COL_MAIL = 21; // Tipos ya avisados por mail, para no repetir el mail si la web reintenta.

var TITULOS = {
  pedido_pagado: 'Pedido pagado con Mercado Pago',
  pedido_transferencia: 'Pedido nuevo por transferencia',
  pedido_revisar: 'OJO: pago a revisar',
  arrepentimiento: 'Pedido de arrepentimiento',
};

/** Se ejecuta a mano una vez. Se puede repetir: no cambia el secreto ni borra filas. */
function preparar() {
  hojaPedidos_();
  var props = PropertiesService.getScriptProperties();
  var secreto = props.getProperty('SECRETO');
  if (!secreto) {
    secreto = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    props.setProperty('SECRETO', secreto);
  }
  // Deja autorizado el envío de mails y avisa si la cuenta se quedó sin cupo.
  Logger.log('Mails disponibles hoy: ' + MailApp.getRemainingDailyQuota());
  Logger.log('LISTO. Copiá este secreto en Netlify (ORDER_WEBHOOK_SECRET):');
  Logger.log(secreto);
}

/** Para comprobar desde el navegador que la app web está publicada. No muestra datos. */
function doGet() {
  return responder_({ ok: true, servicio: 'nude-pedidos', version: VERSION });
}

/**
 * Apps Script siempre contesta HTTP 200 y no recibe headers: el secreto viene en el cuerpo y el
 * resultado va en `ok`. Con ok distinto de true, la web guarda el error y reintenta.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var datos = JSON.parse(e.postData.contents);
    var secreto = PropertiesService.getScriptProperties().getProperty('SECRETO');
    if (!secreto || datos.secreto !== secreto) return responder_({ ok: false, error: 'secreto' });
    if (!datos.id || !TITULOS[datos.tipo]) return responder_({ ok: false, error: 'datos incompletos' });

    lock.waitLock(8000);
    var hoja = hojaPedidos_();
    var fila = guardarFila_(hoja, datos);
    avisarPorMail_(hoja, fila, datos);
    return responder_({ ok: true });
  } catch (err) {
    console.error(err);
    return responder_({ ok: false, error: 'interno' });
  } finally {
    lock.releaseLock();
  }
}

function responder_(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

function hojaPedidos_() {
  var hoja = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (hoja.getMaxColumns() < COLUMNAS.length) {
    hoja.insertColumnsAfter(hoja.getMaxColumns(), COLUMNAS.length - hoja.getMaxColumns());
  }
  var titulos = hoja.getRange(1, 1, 1, COLUMNAS.length);
  var actuales = titulos.getValues()[0];
  for (var i = 0; i < COLUMNAS.length; i++) {
    if (actuales[i] && actuales[i] !== COLUMNAS[i]) {
      throw new Error('La columna ' + (i + 1) + ' se llama "' + actuales[i] + '" y debería ser "' + COLUMNAS[i] + '"');
    }
  }
  titulos.setValues([COLUMNAS]);
  return hoja;
}

/** Escribe la fila del pedido, o la actualiza si ya existe. Devuelve el número de fila. */
function guardarFila_(hoja, d) {
  var ultima = hoja.getLastRow();
  var fila = 0;
  if (ultima > 1) {
    var ids = hoja.getRange(2, COL_ID, ultima - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (ids[i][0] === d.id) fila = i + 2;
    }
  }
  if (!fila) fila = ultima + 1;
  var valores = valoresFila_(d);
  hoja.getRange(fila, 1, 1, valores.length).setValues([valores]);
  SpreadsheetApp.flush();
  return fila;
}

/** Columnas 1 a 19: Despachado y Mail enviado quedan afuera. */
function valoresFila_(d) {
  var c = d.comprador || {};
  var pago = d.pago || {};
  var arrepentimiento = d.tipo === 'arrepentimiento';
  return [
    fecha_(d.creado),
    texto_(d.id),
    texto_(TITULOS[d.tipo]),
    texto_(d.estado),
    texto_(c.nombre || d.nombre),
    texto_(c.email || d.email),
    texto_(c.telefono),
    texto_(c.dni),
    texto_(entrega_(d)),
    texto_(direccion_(d)),
    texto_(productos_(d)),
    arrepentimiento ? '' : d.subtotal,
    texto_(descuentos_(d)),
    arrepentimiento ? '' : d.envio,
    arrepentimiento ? '' : d.total,
    texto_(medio_(pago)),
    texto_(pago.mpPaymentId || pago.mpOrderId),
    texto_([pago.motivoRevision, d.motivo, d.notas].filter(Boolean).join(' · ')),
    texto_(d.numeroOrden),
  ];
}

/** Un mail por pedido y tipo. Si falla, la excepción hace que la web reintente (la fila ya quedó). */
function avisarPorMail_(hoja, fila, d) {
  var celda = hoja.getRange(fila, COL_MAIL);
  var enviados = String(celda.getValue() || '').split(', ').filter(Boolean);
  if (enviados.indexOf(d.tipo) !== -1) return;

  var email = (d.comprador && d.comprador.email) || d.email || '';
  var mail = {
    to: MAIL_AVISOS,
    name: 'Tienda NUDE',
    subject: (TITULOS[d.tipo] + ' · ' + d.id).replace(/[\r\n]+/g, ' '),
    body: cuerpoMail_(d),
  };
  if (/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email)) mail.replyTo = email;
  MailApp.sendEmail(mail);

  enviados.push(d.tipo);
  celda.setValue(enviados.join(', '));
  SpreadsheetApp.flush();
}

function cuerpoMail_(d) {
  var lineas = [TITULOS[d.tipo], 'Número: ' + d.id, ''];
  var agregar = function (nombre, valor) {
    if (valor) lineas.push(nombre + ': ' + valor);
  };
  if (d.tipo === 'arrepentimiento') {
    agregar('Pedido', d.numeroOrden);
    agregar('Nombre', d.nombre);
    agregar('Email', d.email);
    agregar('Motivo', d.motivo);
  } else {
    var c = d.comprador || {};
    if (d.tipo === 'pedido_transferencia') lineas.push('Fijate que haya entrado la transferencia antes de despachar.', '');
    if (d.tipo === 'pedido_revisar') {
      lineas.push('No despaches todavía: el pago no coincide con el pedido.');
      agregar('Qué pasó', d.pago && d.pago.motivoRevision);
      agregar('Pagó', d.pago && d.pago.mpMonto ? pesos_(d.pago.mpMonto) : '');
      lineas.push('');
    }
    lineas.push('PRODUCTOS', productos_(d), '');
    agregar('Subtotal', pesos_(d.subtotal));
    agregar('Descuentos', descuentos_(d));
    agregar('Envío', d.envio ? pesos_(d.envio) : '');
    agregar('TOTAL', pesos_(d.total));
    agregar('Pago', medio_(d.pago || {}));
    lineas.push('', 'CLIENTA');
    agregar('Nombre', c.nombre);
    agregar('Teléfono', c.telefono);
    agregar('Email', c.email);
    agregar('DNI', c.dni);
    lineas.push('', 'ENTREGA');
    agregar('Modo', entrega_(d));
    agregar('Dirección', direccion_(d));
    agregar('Notas', d.notas);
  }
  lineas.push('', 'Está anotado en la planilla de pedidos. Si respondés este mail, le escribís a la clienta.');
  return lineas.join('\n');
}

// --- Formato ---

/** Texto literal: el apóstrofo evita que Sheets interprete "=…" o "+54…" como fórmula o número. */
function texto_(v) {
  return v === undefined || v === null || v === '' ? '' : "'" + String(v);
}

function fecha_(iso) {
  var f = new Date(iso);
  return isNaN(f.getTime()) ? '' : f;
}

function pesos_(n) {
  var signo = n < 0 ? '-' : '';
  return signo + '$ ' + String(Math.round(Math.abs(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function productos_(d) {
  return (d.items || [])
    .map(function (i) {
      return i.cantidad + ' × ' + i.nombre + (i.variante ? ' (' + i.variante + ')' : '') + ' · ' + pesos_(i.precioUnitario) + ' c/u';
    })
    .join('\n');
}

function descuentos_(d) {
  return (d.descuentos || [])
    .map(function (x) {
      return x.motivo + ': ' + pesos_(-Math.abs(x.monto));
    })
    .join(' · ');
}

function entrega_(d) {
  if (!d.entrega) return '';
  return d.entrega.modo === 'retiro' ? 'Retiro' : 'Envío · ' + (d.entrega.zona || '');
}

function direccion_(d) {
  var e = d.entrega || {};
  if (e.modo === 'retiro') return e.direccionRetiro || '';
  return [e.direccion, e.localidad, e.provincia, e.cp ? 'CP ' + e.cp : ''].filter(Boolean).join(', ');
}

function medio_(pago) {
  if (pago.medio === 'mercadopago') return 'Mercado Pago';
  return pago.medio === 'transferencia' ? 'Transferencia' : '';
}
