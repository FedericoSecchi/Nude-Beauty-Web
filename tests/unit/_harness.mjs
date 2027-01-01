// Utilidades compartidas por los unit tests de las Netlify Functions.
// - bundle(entry): compila un .ts con esbuild y lo importa. `@netlify/blobs` se reemplaza por un
//   store en memoria (global, compartido entre bundles) que respeta onlyIfNew / onlyIfMatch con ETag,
//   igual que el real; así los handlers corren tal cual se despliegan.
// - fetch falso: rutea la API de Orders de MP y ORDER_WEBHOOK_URL; cuenta los avisos.
import { build } from 'esbuild';
import { createHmac } from 'node:crypto';
import { join } from 'node:path';

// Raíz del repo = cwd (npm test y Playwright corren desde ahí). Sin import.meta: Playwright pasa este
// archivo a CommonJS cuando lo importa tests/e2e/checkout-local.spec.ts y ahí import.meta no existe.
const root = process.cwd();

const BLOBS_MOCK = `
let n = 0;
export function getStore(opts) {
  const name = typeof opts === 'string' ? opts : opts.name;
  // Se resuelve en cada operación: resetBlobs() reemplaza globalThis.__blobs entre tests.
  const mapa = () => {
    const stores = (globalThis.__blobs ??= new Map());
    if (!stores.has(name)) stores.set(name, new Map());
    return stores.get(name);
  };
  const tick = () => new Promise((r) => setImmediate(r));
  return {
    async get(key) { await tick(); const e = mapa().get(key); return e ? JSON.parse(e.data) : null; },
    async getWithMetadata(key) {
      await tick();
      const e = mapa().get(key);
      return e ? { data: JSON.parse(e.data), etag: e.etag, metadata: {} } : null;
    },
    async setJSON(key, value, o = {}) {
      await tick();
      const m = mapa();
      const e = m.get(key);
      if (o.onlyIfNew && e) return { modified: false };
      if (o.onlyIfMatch && (!e || e.etag !== o.onlyIfMatch)) return { modified: false };
      const etag = '"' + ++n + '"';
      m.set(key, { data: JSON.stringify(value), etag });
      return { modified: true, etag };
    },
    async delete(key) { mapa().delete(key); },
    async list() {
      return { blobs: [...mapa().entries()].map(([key, e]) => ({ key, etag: e.etag })), directories: [] };
    },
  };
}
`;

const blobsMockPlugin = {
  name: 'blobs-mock',
  setup(b) {
    b.onResolve({ filter: /^@netlify\/blobs$/ }, () => ({ path: 'blobs', namespace: 'mock' }));
    b.onLoad({ filter: /.*/, namespace: 'mock' }, () => ({ contents: BLOBS_MOCK, loader: 'js' }));
  },
};

// Con `snapshot: true`, `_shared/catalogo` se reemplaza por uno que devuelve globalThis.__snapshot
// (lo arma cada test con setSnapshot): así se prueba el modo de venta sin depender del último build.
const snapshotMockPlugin = {
  name: 'snapshot-mock',
  setup(b) {
    b.onResolve({ filter: /_shared\/catalogo$/ }, () => ({ path: 'catalogo', namespace: 'snapshot' }));
    b.onLoad({ filter: /.*/, namespace: 'snapshot' }, () => ({
      contents: 'export function loadSnapshot() { if (!globalThis.__snapshot) throw new Error("sin snapshot"); return globalThis.__snapshot; }',
      loader: 'js',
    }));
  },
};

export function setSnapshot(snapshot) {
  globalThis.__snapshot = snapshot;
}

export async function bundle(rel, opts = {}) {
  const out = await build({
    entryPoints: [join(root, rel)],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    external: ['node:*'],
    plugins: opts.snapshot ? [blobsMockPlugin, snapshotMockPlugin] : [blobsMockPlugin],
    logLevel: 'silent',
  });
  return import(
    'data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64')
  );
}

export function blobs(store) {
  const m = globalThis.__blobs?.get(store);
  if (!m) return new Map();
  return new Map([...m.entries()].map(([k, e]) => [k, JSON.parse(e.data)]));
}

export function resetBlobs() {
  globalThis.__blobs = new Map();
}

export function putBlob(store, key, value) {
  globalThis.__blobs ??= new Map();
  if (!globalThis.__blobs.has(store)) globalThis.__blobs.set(store, new Map());
  globalThis.__blobs.get(store).set(key, { data: JSON.stringify(value), etag: '"seed"' });
}

// Dirección de retiro inventada: la real vive en Netlify (RETIRO_DIRECCION) y el repo es público.
export const DIRECCION_PRUEBA = 'Calle de Prueba 742, Mendiolaza';

export const ORDER_URL = 'https://script.google.test/macros/s/prueba/exec';

// fetch falso. `estado.aviso` = status HTTP del script de la planilla y `estado.respuesta` = su cuerpo; `estado.orders[id]` = respuesta de
// GET /v1/orders/{id}; `estado.ordersCreadas` = cada POST /v1/orders ({ body, headers }).
// Cualquier otra URL (incluida la API vieja de Preferences o /v1/payments) hace fallar el test.
export const CHECKOUT_URL = 'https://www.mercadopago.com.ar/checkout/v1/redirect?order_id=';
export function fakeFetch() {
  const estado = { aviso: 200, respuesta: '{"ok":true}', avisos: [], avisosOk: [], orders: {}, ordersCreadas: [], consultas: [] };
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url);
    if (u === ORDER_URL) {
      const body = JSON.parse(init.body);
      estado.avisos.push(body);
      if (estado.aviso === 200 && estado.respuesta === '{"ok":true}') estado.avisosOk.push(body);
      return new Response(estado.respuesta, { status: estado.aviso });
    }
    if (u === 'https://api.mercadopago.com/v1/orders' && init.method === 'POST') {
      const body = JSON.parse(init.body);
      estado.ordersCreadas.push({ body, headers: { ...init.headers } });
      const id = `ORDTST01E2E${String(estado.ordersCreadas.length).padStart(4, '0')}`;
      const order = { id, type: 'online', status: 'created', status_detail: 'created', ...body, checkout_url: CHECKOUT_URL + id };
      estado.orders[id] = { ...order, total_paid_amount: '0.00', currency: 'ARS' };
      return new Response(JSON.stringify(order), { status: 201 });
    }
    const m = u.match(/^https:\/\/api\.mercadopago\.com\/v1\/orders\/([\w-]+)$/);
    if (m && (init.method ?? 'GET') === 'GET') {
      estado.consultas.push(m[1]);
      const o = estado.orders[m[1]];
      return o
        ? new Response(JSON.stringify(o), { status: 200 })
        : new Response('not found', { status: 404 });
    }
    throw new Error(`fetch inesperado: ${u}`);
  };
  return estado;
}

/** Order como la devuelve GET /v1/orders/{id} (forma de la doc oficial), con lo que cambie `over`. */
export function orderFixture(over = {}) {
  return {
    id: 'ORD01JQ4S4KY8HWQ6NA5PXB65B3D3',
    type: 'online',
    processing_mode: 'manual',
    status: 'processed',
    status_detail: 'accredited',
    external_reference: 'NUDE-20261026-e2e001',
    total_amount: '23300.00',
    total_paid_amount: '23300.00',
    currency: 'ARS',
    transactions: {
      payments: [{ id: 'PAY01J67CQQH5904WDBVZEM4JMEP3', amount: '23300.00', paid_amount: '23300.00', status: 'processed', status_detail: 'accredited' }],
    },
    ...over,
  };
}

export function ctx(context = 'production') {
  return { log: () => {}, deploy: { context, id: 'd', published: true } };
}

/**
 * Notificación de order como la documenta MP (Checkout Pro vía Orders · notificaciones):
 * POST ?data.id=ORD…&type=order, body { action, type: "order", data: { id } } y x-signature con el
 * manifest `id:<data.id en minúsculas>;request-id:<x-request-id>;ts:<ts>;`.
 */
export function webhookRequest(orderId, secret, opts = {}) {
  const requestId = opts.requestId ?? 'req-' + orderId;
  const ts = opts.ts ?? String(Date.now());
  const manifest = `id:${orderId.toLowerCase()};request-id:${requestId};ts:${ts};`;
  const v1 = opts.v1 ?? createHmac('sha256', secret).update(manifest).digest('hex');
  return new Request(
    `https://nudecosmetica.com/.netlify/functions/mp-webhook?data.id=${orderId}&type=order`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-signature': `ts=${ts},v1=${v1}`, 'x-request-id': requestId },
      body: JSON.stringify({
        action: opts.action ?? 'order.processed',
        api_version: 'v1',
        application_id: '123456',
        date_created: '2026-11-10T12:00:00.000Z',
        id: '123456',
        live_mode: true,
        type: 'order',
        user_id: 123456,
        data: { id: opts.bodyId ?? orderId },
      }),
    },
  );
}

/** Notificación vieja de Preferences (type=payment), firmada igual: se ignora sin tocar pedidos. */
export function webhookPaymentRequest(paymentId, secret) {
  const requestId = 'req-' + paymentId;
  const ts = String(Date.now());
  const v1 = createHmac('sha256', secret).update(`id:${paymentId};request-id:${requestId};ts:${ts};`).digest('hex');
  return new Request(
    `https://nudecosmetica.com/.netlify/functions/mp-webhook?data.id=${paymentId}&type=payment`,
    {
      method: 'POST',
      headers: { 'x-signature': `ts=${ts},v1=${v1}`, 'x-request-id': requestId },
      body: JSON.stringify({ action: 'payment.updated', type: 'payment', data: { id: paymentId } }),
    },
  );
}

export function pedidoFixture(over = {}) {
  // Datos inventados (repo público).
  return {
    id: 'NUDE-20261026-e2e001',
    tipo: 'pedido_pagado',
    estado: 'pendiente_mp',
    creado: '2026-10-26T12:00:00.000Z',
    actualizado: '2026-10-26T12:00:00.000Z',
    source: 'web',
    comprador: { nombre: 'Clienta Prueba', email: 'prueba@example.com', telefono: '000' },
    entrega: { modo: 'retiro', zona: 'Retiro en Mendiolaza Golf' },
    items: [{ slug: 'serum-multi-active', nombre: 'Serum Multi Active', cantidad: 1, precioUnitario: 23300 }],
    subtotal: 23300,
    descuentos: [],
    envio: 0,
    total: 23300,
    pago: { medio: 'mercadopago' },
    ...over,
  };
}
