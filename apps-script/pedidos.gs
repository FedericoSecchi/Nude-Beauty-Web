/**
 * NUDE · Pedidos de la web → planilla + mail a Soledad + confirmación a la clienta que ya pagó.
 *
 * Se pega en la planilla de pedidos (Extensiones → Apps Script) y se publica como app web.
 * La web le manda cada pedido por POST (netlify/functions/_shared/avisos.ts).
 *
 * Primera vez: elegir la función `preparar` y tocar Ejecutar. Crea el secreto y lo muestra en el
 * registro para copiarlo a Netlify (ORDER_WEBHOOK_SECRET). El secreto no está en este archivo.
 *
 * Para comprobar los mails: cargar RESEND_CLAVE y ejecutar `probarMail`.
 *
 * @OnlyCurrentDoc
 */

var MAIL_AVISOS = 'nudecosmeticaclean@gmail.com';
var WHATSAPP = '5493517033348';
var VERSION = '3';
// Los mails salen por Resend. La clave la carga Fede en Configuración del proyecto → Propiedades del
// script, con el nombre RESEND_CLAVE. Nunca va en este archivo: el repo es público.
var REMITENTE = 'pedidos@nudecosmetica.com';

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

/** Se ejecuta a mano: le manda a la cuenta dueña del script el mail que recibiría una clienta. */
function probarMail() {
  if (!claveResend_()) throw new Error('Falta la propiedad RESEND_CLAVE en Configuración del proyecto.');
  var mail = mailClienta_({
    id: 'PRUEBA',
    comprador: { nombre: 'Prueba' },
    entrega: { modo: 'retiro' },
    items: [{ cantidad: 1, nombre: 'Producto de prueba', precioUnitario: 1000 }],
    total: 1000,
  });
  mail.to = Session.getEffectiveUser().getEmail();
  enviarPorResend_(mail);
  Logger.log('LISTO. Mail de prueba enviado a ' + mail.to + ' desde ' + REMITENTE);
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
    confirmarALaClienta_(hoja, fila, datos);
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

  var email = emailValido_((d.comprador && d.comprador.email) || d.email);
  var mail = {
    to: MAIL_AVISOS,
    name: 'Tienda NUDE',
    subject: (TITULOS[d.tipo] + ' · ' + d.id).replace(/[\r\n]+/g, ' '),
    body: cuerpoMail_(d),
  };
  if (email) mail.replyTo = email;
  if (claveResend_()) {
    try {
      enviarPorResend_(mail);
    } catch (err) {
      // Un pedido no puede quedar sin aviso: si Resend falla, sale por Gmail como antes.
      console.error(err);
      MailApp.sendEmail(mail);
    }
  } else {
    MailApp.sendEmail(mail);
  }

  enviados.push(d.tipo);
  celda.setValue(enviados.join(', '));
  SpreadsheetApp.flush();
}

function claveResend_() {
  return String(PropertiesService.getScriptProperties().getProperty('RESEND_CLAVE') || '').trim();
}

/** Tira error si Resend no aceptó el mail. El error lleva solo el código, sin datos personales. */
function enviarPorResend_(mail) {
  var cuerpo = {
    from: mail.name + ' <' + REMITENTE + '>',
    to: [mail.to],
    subject: mail.subject,
    text: mail.body,
  };
  if (mail.htmlBody) cuerpo.html = mail.htmlBody;
  if (mail.replyTo) cuerpo.reply_to = mail.replyTo;
  var res = UrlFetchApp.fetch('https://api.resend.com/emails', {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + claveResend_() },
    payload: JSON.stringify(cuerpo),
    muteHttpExceptions: true,
  });
  var codigo = res.getResponseCode();
  if (codigo < 200 || codigo > 299) throw new Error('Resend respondió ' + codigo);
}

/** El mail si es una sola dirección válida; si no, vacío. */
function emailValido_(v) {
  var email = String(v || '').trim();
  return /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email) ? email : '';
}

/**
 * Confirmación a la clienta con el botón de WhatsApp, para quien paga y no vuelve a la web.
 * Solo con el pago aprobado: un pedido por transferencia lo crea cualquiera sin pagar, con cualquier
 * mail. Sale solo por Resend, nunca del Gmail personal. Si falla no frena nada: el aviso a Soledad ya salió, y queda anotado en «Mail enviado».
 */
function confirmarALaClienta_(hoja, fila, d) {
  if (d.tipo !== 'pedido_pagado' || !claveResend_()) return;
  var email = emailValido_(d.comprador && d.comprador.email);
  if (!email) return;
  var celda = hoja.getRange(fila, COL_MAIL);
  var enviados = String(celda.getValue() || '').split(', ').filter(Boolean);
  if (enviados.indexOf('clienta') !== -1) return;

  var marca = 'clienta';
  try {
    var mail = mailClienta_(d);
    mail.to = email;
    enviarPorResend_(mail);
  } catch (err) {
    console.error(err);
    marca = 'clienta: falló';
  }
  enviados = enviados.filter(function (x) { return x !== 'clienta: falló'; });
  enviados.push(marca);
  celda.setValue(enviados.join(', '));
  SpreadsheetApp.flush();
}

function mailClienta_(d) {
  var retiro = Boolean(d.entrega && d.entrega.modo === 'retiro');
  var nombre = String((d.comprador && d.comprador.nombre) || '').trim().split(/\s+/)[0].slice(0, 40);
  var saludo = nombre ? '¡Gracias, ' + nombre + '!' : '¡Gracias por tu compra!';
  // La dirección exacta no va: la pasa Soledad por WhatsApp.
  var paso = retiro
    ? 'Recibimos tu pago. Falta un solo paso: tocá el botón y escribile a Soledad. Te pasa la dirección en Mendiolaza Golf y coordinan el día.'
    : 'Recibimos tu pago. Soledad te escribe por WhatsApp para coordinar la entrega. Si tenés alguna duda, tocá el botón.';
  var boton = retiro ? 'Coordinar el retiro por WhatsApp' : 'Escribir por WhatsApp';
  var mensaje = retiro
    ? '¡Hola! Hice el pedido ' + d.id + ' con retiro en Mendiolaza Golf. ¿Me pasás la dirección y coordinamos el día? 💛'
    : '¡Hola! Tengo una consulta sobre el pedido ' + d.id + ' 😊';
  var link = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(mensaje);

  var detalle = [productos_(d)];
  if (descuentos_(d)) detalle.push('Descuentos: ' + descuentos_(d));
  detalle.push(retiro ? 'Retiro en Mendiolaza Golf: gratis' : entrega_(d) + (d.envio ? ': ' + pesos_(d.envio) : ''));
  detalle.push('Total: ' + pesos_(d.total));

  return {
    name: 'NUDE Cosmética Clean',
    replyTo: MAIL_AVISOS,
    subject: ('Recibimos tu pago · Pedido ' + d.id).replace(/[\r\n]+/g, ' '),
    body: [saludo, '', paso, '', boton + ':', link, '', 'Pedido ' + d.id, detalle.join('\n'), '', 'NUDE Cosmética Clean'].join('\n'),
    htmlBody:
      '<div style="max-width:520px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;font-size:17px;line-height:1.5;color:#2b2625">' +
      '<h1 style="margin:0 0 12px;font-size:26px;font-weight:normal">' + html_(saludo) + '</h1>' +
      '<p style="margin:0 0 24px">' + html_(paso) + '</p>' +
      '<p style="margin:0 0 28px"><a href="' + html_(link) + '" style="display:block;padding:16px 20px;border-radius:30px;background:#9e5a47;color:#ffffff;text-align:center;text-decoration:none;font-weight:bold">' + html_(boton) + '</a></p>' +
      '<div style="padding:18px 20px;border-radius:12px;background:#f5f1ec;font-size:15px"><b>Pedido ' + html_(d.id) + '</b><br>' +
      html_(detalle.join('\n')).replace(/\n/g, '<br>') + '</div>' +
      '<p style="margin:24px 0 0;font-size:14px;color:#6b6260">NUDE Cosmética Clean · nudecosmetica.com</p></div>',
  };
}

/** Lo que escribió la clienta va como texto, nunca como HTML. */
function html_(v) {
  return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
