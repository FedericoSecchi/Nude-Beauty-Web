// apps-script/pedidos.gs corre en Google: acá se ejecuta tal cual con una planilla y un mail en memoria.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { bundle, pedidoFixture } from './_harness.mjs';

const CODIGO = readFileSync('apps-script/pedidos.gs', 'utf8');
let payloadAviso;
let waMessages;
test.before(async () => {
  ({ payloadAviso } = await bundle('netlify/functions/_shared/avisos.ts'));
  ({ waMessages } = await bundle('lib/whatsapp.ts'));
});

function montar({ titulos = [], clave = 're_prueba' } = {}) {
  const filas = [[...titulos]];
  const props = clave ? { RESEND_CLAVE: clave } : {};
  const est = { filas, props, mails: [], gmail: [], logs: [], mailFalla: false, resendFalla: () => false };
  const hoja = {
    getMaxColumns: () => 26,
    getLastRow: () => filas.filter((f) => f.some((v) => v !== '' && v !== undefined)).length,
    getRange: (f, c, nf = 1, nc = 1) => ({
      // Como Sheets: el apóstrofo inicial marca texto literal y no forma parte del valor.
      getValues: () =>
        Array.from({ length: nf }, (_, i) => Array.from({ length: nc }, (_, j) => filas[f - 1 + i]?.[c - 1 + j] ?? '')),
      getValue: () => filas[f - 1]?.[c - 1] ?? '',
      setValues: (vs) =>
        vs.forEach((v, i) =>
          v.forEach((x, j) => {
            if (typeof x === 'string' && /^[=+]/.test(x)) throw new Error(`fórmula: ${x}`);
            (filas[f - 1 + i] ??= [])[c - 1 + j] = typeof x === 'string' ? x.replace(/^'/, '') : x;
          }),
        ),
      setValue: (x) => void ((filas[f - 1] ??= [])[c - 1] = x),
    }),
  };
  const g = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheets: () => [hoja] }), flush() {} },
    PropertiesService: {
      getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => void (props[k] = v) }),
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: (t) => ({ t, setMimeType() { return this; } }),
    },
    MailApp: {
      getRemainingDailyQuota: () => 100,
      sendEmail: (m) => {
        if (est.mailFalla) throw new Error('sin cupo');
        est.gmail.push(m);
      },
    },
    UrlFetchApp: {
      fetch: (url, o) => {
        assert.equal(url, 'https://api.resend.com/emails');
        assert.equal(o.headers.Authorization, 'Bearer re_prueba');
        const m = JSON.parse(o.payload);
        const falla = est.resendFalla(m);
        if (!falla) est.mails.push({ from: m.from, to: m.to[0], replyTo: m.reply_to, subject: m.subject, body: m.text, htmlBody: m.html });
        return { getResponseCode: () => (falla ? 403 : 200) };
      },
    },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'duenio@example.com' }) },
    Utilities: { getUuid: () => crypto.randomUUID() },
    Logger: { log: (x) => est.logs.push(String(x)) },
    console: { error() {} },
  };
  vm.runInNewContext(CODIGO, g);
  g.preparar();
  est.post = (d) => JSON.parse(g.doPost({ postData: { contents: JSON.stringify({ secreto: props.SECRETO, ...d }) } }).t);
  est.g = g;
  return est;
}

const pagado = (over = {}) => payloadAviso(pedidoFixture({ estado: 'pagado', ...over }));

test('script · preparar crea los títulos y un secreto que no cambia al repetir', () => {
  const s = montar();
  assert.equal(s.filas[0].length, 21);
  assert.match(s.props.SECRETO, /^[0-9a-f]{64}$/);
  assert.ok(s.logs.includes(s.props.SECRETO));
  const antes = s.props.SECRETO;
  s.g.preparar();
  assert.equal(s.props.SECRETO, antes);
});

test('script · guarda el pedido, manda un mail a Soledad y uno a la clienta, y un reintento no repite nada', () => {
  const s = montar();
  assert.deepEqual(s.post(pagado()), { ok: true });
  assert.deepEqual(s.post(pagado()), { ok: true });
  assert.equal(s.filas.length, 2);
  assert.deepEqual(s.mails.map((m) => m.to), ['nudecosmeticaclean@gmail.com', 'prueba@example.com']);
  assert.equal(s.filas[1][20], 'pedido_pagado, clienta');
  assert.equal(s.mails[0].to, 'nudecosmeticaclean@gmail.com');
  assert.equal(s.mails[0].replyTo, 'prueba@example.com');
  assert.match(s.mails[0].body, /1 × Serum Multi Active · \$ 23\.300 c\/u/);
  assert.match(s.mails[0].body, /TOTAL: \$ 23\.300/);
  assert.equal(s.filas[1][14], 23300);
});

test('script · secreto incorrecto o faltante: no guarda ni avisa', () => {
  const s = montar();
  assert.deepEqual(s.post({ ...pagado(), secreto: 'otro' }), { ok: false, error: 'secreto' });
  assert.deepEqual(s.post({ ...pagado(), secreto: undefined }), { ok: false, error: 'secreto' });
  delete s.props.SECRETO;
  assert.deepEqual(s.post(pagado()), { ok: false, error: 'secreto' });
  assert.equal(s.filas.length, 1);
  assert.equal(s.mails.length, 0);
});

test('script · si el mail falla responde error; el reintento lo manda sin duplicar la fila', () => {
  const s = montar();
  s.mailFalla = true;
  s.resendFalla = () => true;
  assert.deepEqual(s.post(pagado()), { ok: false, error: 'interno' });
  assert.equal(s.filas.length, 2, 'el pedido queda anotado igual');
  s.mailFalla = false;
  s.resendFalla = () => false;
  assert.deepEqual(s.post(pagado()), { ok: true });
  assert.equal(s.filas.length, 2);
  assert.equal(s.mails.length, 2);
});

test('script · de «revisar» a pagado: misma fila, segundo mail y Despachado intacto', () => {
  const s = montar();
  s.post(pagado({ tipo: 'pedido_revisar', estado: 'revisar', motivoRevision: 'monto distinto', pago: { medio: 'mercadopago', mpMonto: 100 } }));
  assert.match(s.mails[0].body, /No despaches todavía/);
  s.filas[1][19] = 'sí';
  s.post(pagado());
  assert.equal(s.filas.length, 2);
  assert.equal(s.filas[1][3], 'pagado');
  assert.equal(s.filas[1][19], 'sí');
  assert.equal(s.mails.length, 3, 'a la clienta recién cuando queda pagado');
});

test('script · lo que escribe la clienta nunca entra como fórmula ni rompe el mail', () => {
  const s = montar();
  const comprador = { nombre: '=IMPORTXML("x")', email: 'a@b.com,otro@c.com', telefono: '+54 351 000' };
  assert.deepEqual(s.post(pagado({ comprador })), { ok: true });
  assert.equal(s.filas[1][4], '=IMPORTXML("x")');
  assert.equal(s.mails[0].replyTo, undefined);
  assert.equal(s.mails.length, 1, 'sin un mail válido no se le escribe a nadie más');
});

test('script · arrepentimiento y transferencia', () => {
  const s = montar();
  const a = { tipo: 'arrepentimiento', id: 'NUDE-ARR-1', creado: '2026-10-26T12:00:00.000Z', estado: 'arrepentimiento', numeroOrden: 'NUDE-9', nombre: 'Prueba', email: 'p@example.com', motivo: 'cambio' };
  assert.deepEqual(s.post(a), { ok: true });
  assert.equal(s.filas[1][18], 'NUDE-9');
  assert.deepEqual(s.post(pagado({ id: 'NUDE-10', tipo: 'pedido_transferencia', estado: 'pendiente_transferencia', pago: { medio: 'transferencia' } })), { ok: true });
  assert.match(s.mails[1].body, /haya entrado la transferencia/);
  assert.equal(s.mails.length, 2, 'sin pago confirmado no hay mail a la clienta');
  assert.equal(s.filas.length, 3);
});

test('script · si alguien cambió las columnas, no escribe', () => {
  assert.throws(() => montar({ titulos: ['Fecha', 'Cliente'] }), /La columna 2/);
});

test('script · mail a la clienta con retiro: botón de WhatsApp igual al de la web y sin la dirección', () => {
  const s = montar();
  const d = pagado({ comprador: { nombre: 'Ana <b>x</b>', email: 'ana@example.com', telefono: '1' }, entrega: { modo: 'retiro', zona: 'Retiro', direccionRetiro: 'Calle de Prueba 742' } });
  s.post(d);
  const m = s.mails[1];
  assert.equal(m.to, 'ana@example.com');
  assert.equal(m.replyTo, 'nudecosmeticaclean@gmail.com');
  const href = m.htmlBody.match(/href="([^"]+)"/)[1];
  assert.equal(new URL(href).searchParams.get('text'), waMessages.retiro(d.id));
  assert.ok(m.body.includes(href));
  assert.ok(!JSON.stringify(m).includes('Calle de Prueba'));
  const raro = montar();
  raro.post(pagado({ comprador: { nombre: '<img/src=x>', email: 'ana@example.com', telefono: '1' } }));
  assert.ok(!raro.mails[1].htmlBody.includes('<img'));
});

test('script · mail a la clienta con envío: no habla de retiro', () => {
  const s = montar();
  s.post(pagado({ entrega: { modo: 'envio', zona: 'Resto del país' }, envio: 6000 }));
  assert.ok(!/retiro|Mendiolaza/i.test(s.mails[1].body));
  assert.match(s.mails[1].body, /Resto del país: \$ 6\.000/);
});

test('script · si falla solo el mail a la clienta, el aviso a Soledad queda hecho y se anota', () => {
  const s = montar();
  s.resendFalla = (m) => m.to[0] === 'prueba@example.com';
  assert.deepEqual(s.post(pagado()), { ok: true });
  assert.equal(s.mails.length, 1);
  assert.equal(s.gmail.length, 0, 'a la clienta nunca se le escribe desde el Gmail personal');
  assert.equal(s.filas[1][20], 'pedido_pagado, clienta: falló');
});

test('script · los dos mails salen de pedidos@nudecosmetica.com y ninguno de Gmail', () => {
  const s = montar();
  s.post(pagado());
  assert.deepEqual(s.mails.map((m) => m.from), ['Tienda NUDE <pedidos@nudecosmetica.com>', 'NUDE Cosmética Clean <pedidos@nudecosmetica.com>']);
  assert.equal(s.gmail.length, 0);
});

test('script · si Resend falla, el aviso a Soledad sale por Gmail', () => {
  const s = montar();
  s.resendFalla = () => true;
  assert.deepEqual(s.post(pagado()), { ok: true });
  assert.deepEqual(s.gmail.map((m) => m.to), ['nudecosmeticaclean@gmail.com']);
  assert.equal(s.filas[1][20], 'pedido_pagado, clienta: falló');
});

test('script · sin la clave de Resend sigue como antes: solo el aviso a Soledad, por Gmail', () => {
  const s = montar({ clave: '' });
  assert.deepEqual(s.post(pagado()), { ok: true });
  assert.deepEqual(s.gmail.map((m) => m.to), ['nudecosmeticaclean@gmail.com']);
  assert.equal(s.mails.length, 0);
  assert.equal(s.filas[1][20], 'pedido_pagado');
  assert.throws(() => s.g.probarMail(), /RESEND_CLAVE/);
});

test('script · probarMail le escribe solo a la cuenta dueña del script', () => {
  const s = montar();
  s.g.probarMail();
  assert.deepEqual(s.mails.map((m) => m.to), ['duenio@example.com']);
  s.resendFalla = () => true;
  assert.throws(() => s.g.probarMail(), /Resend respondió 403/);
});
