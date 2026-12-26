// apps-script/pedidos.gs corre en Google: acá se ejecuta tal cual con una planilla y un mail en memoria.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { bundle, pedidoFixture } from './_harness.mjs';

const CODIGO = readFileSync('apps-script/pedidos.gs', 'utf8');
let payloadAviso;
test.before(async () => {
  ({ payloadAviso } = await bundle('netlify/functions/_shared/avisos.ts'));
});

function montar({ titulos = [] } = {}) {
  const filas = [[...titulos]];
  const props = {};
  const est = { filas, props, mails: [], logs: [], mailFalla: false };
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
        est.mails.push(m);
      },
    },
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

test('script · guarda el pedido, manda un mail y un reintento no repite nada', () => {
  const s = montar();
  assert.deepEqual(s.post(pagado()), { ok: true });
  assert.deepEqual(s.post(pagado()), { ok: true });
  assert.equal(s.filas.length, 2);
  assert.equal(s.mails.length, 1);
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
  assert.deepEqual(s.post(pagado()), { ok: false, error: 'interno' });
  assert.equal(s.filas.length, 2, 'el pedido queda anotado igual');
  s.mailFalla = false;
  assert.deepEqual(s.post(pagado()), { ok: true });
  assert.equal(s.filas.length, 2);
  assert.equal(s.mails.length, 1);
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
  assert.equal(s.mails.length, 2);
});

test('script · lo que escribe la clienta nunca entra como fórmula ni rompe el mail', () => {
  const s = montar();
  const comprador = { nombre: '=IMPORTXML("x")', email: 'a@b.com,otro@c.com', telefono: '+54 351 000' };
  assert.deepEqual(s.post(pagado({ comprador })), { ok: true });
  assert.equal(s.filas[1][4], '=IMPORTXML("x")');
  assert.equal(s.mails[0].replyTo, undefined);
});

test('script · arrepentimiento y transferencia', () => {
  const s = montar();
  const a = { tipo: 'arrepentimiento', id: 'NUDE-ARR-1', creado: '2026-10-26T12:00:00.000Z', estado: 'arrepentimiento', numeroOrden: 'NUDE-9', nombre: 'Prueba', email: 'p@example.com', motivo: 'cambio' };
  assert.deepEqual(s.post(a), { ok: true });
  assert.equal(s.filas[1][18], 'NUDE-9');
  assert.deepEqual(s.post(pagado({ id: 'NUDE-10', tipo: 'pedido_transferencia', estado: 'pendiente_transferencia', pago: { medio: 'transferencia' } })), { ok: true });
  assert.match(s.mails[1].body, /haya entrado la transferencia/);
  assert.equal(s.filas.length, 3);
});

test('script · si alguien cambió las columnas, no escribe', () => {
  assert.throws(() => montar({ titulos: ['Fecha', 'Cliente'] }), /La columna 2/);
});
