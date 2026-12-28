// Cotización con MiCorreo (API falsa, con la forma del manual) y lo que se guarda en el pedido.
import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { leerContenido } from '../../lib/contenido.mjs';
import { blobs, bundle, ctx, fakeFetch, ORDER_URL, resetBlobs, setSnapshot } from './_harness.mjs';

const contenido = leerContenido(join(import.meta.dirname, '..', '..', 'content'));
const CAJA = { largo: 16, ancho: 16, alto: 16, pesoGramos: 150, maxProductos: 6 };
const RATES = [
  { deliveredType: 'D', productType: 'EP', price: 12000, deliveryTimeMin: '1', deliveryTimeMax: '2' },
  { deliveredType: 'D', productType: 'CP', price: 9000.4, deliveryTimeMin: '2', deliveryTimeMax: '5' },
  { deliveredType: 'S', productType: 'CP', price: 6000, deliveryTimeMin: '2', deliveryTimeMax: '5' },
];
const CLAVES = ['MICORREO_USUARIO', 'MICORREO_CLAVE', 'MICORREO_CLIENTE'];

let crear, estado, bundleCotizar, avisos, correo;
test.before(async () => {
  process.env.ORDER_WEBHOOK_URL = ORDER_URL;
  crear = (await bundle('netlify/functions/crear-pedido.ts', { snapshot: true })).default;
  estado = (await bundle('netlify/functions/estado-pedido.ts', { snapshot: true })).default;
  bundleCotizar = (await bundle('netlify/functions/cotizar-envio.ts', { snapshot: true })).default;
});
test.beforeEach(() => {
  resetBlobs();
  avisos = fakeFetch();
  const base = globalThis.fetch;
  correo = { tokens: 0, consultas: [], rates: RATES, status: [] };
  globalThis.fetch = async (url, init) => {
    const u = String(url);
    if (!u.startsWith('https://api.correoargentino.com.ar/micorreo/v1/')) return base(url, init);
    if (u.endsWith('/token')) {
      assert.equal(init.headers.authorization, `Basic ${Buffer.from('u:c').toString('base64')}`);
      correo.tokens++;
      return Response.json({ token: 'jwt', expires: '2026-12-26 21:16:20' });
    }
    assert.equal(init.headers.authorization, 'Bearer jwt');
    correo.consultas.push(JSON.parse(init.body));
    const status = correo.status.shift() ?? 200;
    return status === 200 ? Response.json({ customerId: '1', rates: correo.rates }) : Response.json({ code: String(status) }, { status });
  };
  process.env.MICORREO_USUARIO = 'u';
  process.env.MICORREO_CLAVE = 'c';
  process.env.MICORREO_CLIENTE = '0000550997';
  setSnapshot({
    buildId: 'test', tienda: contenido.tienda, mpHabilitado: false, webhookAviso: true,
    productos: contenido.productos.map((p) => ({ ...p, pesoGramos: p.incluye.length ? null : 100 })),
    envios: { ...contenido.envios, caja: CAJA },
  });
});
test.after(() => CLAVES.forEach((k) => delete process.env[k]));

const post = (fn, body) =>
  fn(new Request('https://nudecosmetica.com/.netlify/functions/x', { method: 'POST', body: JSON.stringify(body) }), ctx());
const cotizar = async (slug, extra = {}) => {
  const res = await post(bundleCotizar, { zonaId: 'resto-pais', cp: '1425', items: [{ slug, cantidad: 1 }], ...extra });
  return { status: res.status, body: await res.json() };
};
const SERUM = 'serum-multi-active';
const KIT = 'kit-facial-new-skin';
const pedido = (slug, entrega) => ({
  items: [{ slug, cantidad: 1 }],
  comprador: { nombre: 'Clienta Prueba', email: 'prueba@example.com', telefono: '351 000 0000' },
  entrega: { modo: 'envio', zonaId: 'resto-pais', localidad: 'CABA', provincia: 'CABA', cp: '1425', ...entrega },
  medioPago: 'transferencia',
  terminos: true,
});

test('cotiza sucursal y domicilio en una sola consulta, con la tarifa más barata', async () => {
  const { body } = await cotizar(SERUM);
  const plazoTexto = '2 a 5 días desde el despacho, según Correo Argentino';
  assert.deepEqual(body.opciones, [
    { servicio: 'sucursal', costo: 6000, gratis: false, plazoTexto },
    { servicio: 'domicilio', costo: 9000, gratis: false, plazoTexto },
  ]);
  assert.deepEqual(correo.consultas, [{
    customerId: '0000550997', postalCodeOrigin: '5107', postalCodeDestination: '1425',
    dimensions: { weight: 250, height: 16, width: 16, length: 16 },
  }]);
});

test('kit: gratis a sucursal, con costo a domicilio', async () => {
  const { body } = await cotizar(KIT);
  assert.deepEqual(body.opciones.map((o) => [o.servicio, o.costo, o.gratis]), [['sucursal', 0, true], ['domicilio', 9000, false]]);
  assert.equal(correo.consultas[0].dimensions.weight, 550);
});

test('solo los dos kits faciales y la Nude Bag tienen envío gratis a sucursal', () => {
  assert.deepEqual(
    contenido.productos.filter((p) => p.envioGratisSucursal).map((p) => p.slug),
    ['kit-facial-experiencia-completa', KIT, 'nude-bag'],
  );
});

test('sin credenciales, con Correo caído o sin pesos: a coordinar', async () => {
  correo.status = [500];
  assert.deepEqual((await cotizar(SERUM)).body.opciones.map((o) => o.costo), [null, null]);
  delete process.env.MICORREO_CLAVE;
  assert.deepEqual((await cotizar(SERUM)).body.opciones.map((o) => o.costo), [null, null]);
  process.env.MICORREO_CLAVE = 'c';
  setSnapshot({ ...globalThis.__snapshot, productos: contenido.productos.map((p) => ({ ...p, pesoGramos: null })) });
  assert.deepEqual((await cotizar(SERUM)).body.opciones.map((o) => o.costo), [null, null]);
  assert.equal(correo.consultas.length, 1);
});

test('token vencido (401): pide otro y reintenta una vez', async () => {
  correo.status = [401];
  assert.equal((await cotizar(SERUM)).body.opciones[0].costo, 6000);
  assert.equal(correo.consultas.length, 2);
});

test('valida el pedido de cotización', async () => {
  assert.equal((await cotizar(SERUM, { cp: 'abc' })).status, 400);
  assert.equal((await cotizar(SERUM, { zonaId: 'nada' })).status, 400);
  assert.equal((await cotizar(SERUM, { items: [] })).status, 400);
});

test('pedido con envío cotizado: suma el costo y lo avisa', async () => {
  const res = await post(crear, pedido(SERUM, { servicio: 'domicilio', costoMostrado: 9000, direccion: 'Calle Falsa 123' }));
  assert.equal(res.status, 201);
  const { id, total } = await res.json();
  assert.equal(total, 18640 + 9000);
  const g = blobs('pedidos').get(id);
  assert.equal(g.entrega.zona, 'Resto del país · a domicilio por correo');
  assert.equal(g.entrega.proveedorEnvio, 'correo-argentino');
  assert.equal(avisos.avisosOk[0].envio, 9000);
});

test('no cobra un envío distinto del mostrado: 409 con el costo nuevo y no guarda nada', async () => {
  for (const costoMostrado of [1, null, undefined]) {
    const res = await post(crear, pedido(SERUM, { servicio: 'sucursal', costoMostrado }));
    assert.equal(res.status, 409);
    assert.equal((await res.json()).envio.costo, 6000);
  }
  correo.status = [500];
  const caido = await post(crear, pedido(SERUM, { servicio: 'sucursal', costoMostrado: 6000 }));
  assert.equal(caido.status, 409);
  assert.equal((await caido.json()).envio.costo, null);
  assert.equal(blobs('pedidos').size, 0);
});

test('kit a sucursal: envío 0, marcado como gratis y sin pedir dirección', async () => {
  const res = await post(crear, pedido(KIT, { servicio: 'sucursal', costoMostrado: 0 }));
  assert.equal(res.status, 201);
  const { id } = await res.json();
  assert.equal(avisos.avisosOk[0].entrega.zona, 'Resto del país · a sucursal de correo (envío gratis)');
  assert.equal(avisos.avisosOk[0].entrega.direccion, 'Sucursal de correo: la más cercana');
  const pub = await (await estado(new Request(`https://nudecosmetica.com/x?id=${id}`), ctx())).json();
  assert.equal(pub.entrega.envioGratis, true);
});

test('carrito abierto desde antes (sin servicio): sigue quedando a coordinar', async () => {
  const res = await post(crear, pedido(SERUM, { direccion: 'Calle Falsa 123' }));
  assert.equal(res.status, 201);
  assert.equal(avisos.avisosOk[0].envio, 0);
  assert.equal(avisos.avisosOk[0].entrega.zona, 'Resto del país');
  assert.equal(correo.consultas.length, 0);
});

test('pesos y caja reales: cotiza todo el catálogo; la Nude Bag llena la caja y va gratis a sucursal', async () => {
  setSnapshot({ ...globalThis.__snapshot, productos: contenido.productos, envios: contenido.envios });
  for (const p of contenido.productos) {
    correo.consultas = [];
    assert.equal((await cotizar(p.slug)).body.opciones[1].costo, 9000, p.slug);
    assert.equal(correo.consultas[0].dimensions.weight, p.pesoGramos + 130, p.slug);
  }
  assert.deepEqual((await cotizar('nude-bag')).body.opciones.map((o) => o.costo), [0, 9000]);
  // Con la Nude Bag la caja va llena: si se suma otro producto, a domicilio queda a coordinar.
  const conSuelto = await cotizar('nude-bag', { items: [{ slug: 'nude-bag', cantidad: 1 }, { slug: SERUM, cantidad: 1 }] });
  assert.deepEqual(conSuelto.body.opciones.map((o) => o.costo), [0, null]);
});
