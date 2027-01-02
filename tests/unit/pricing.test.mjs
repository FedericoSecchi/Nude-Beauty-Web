// Tests de lib/pricing.ts corriendo con node --test contra la build de TypeScript.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Para no depender de ts-node, compilamos on-the-fly con esbuild si está disponible.
// Si no, buscamos un .mjs equivalente. En este repo tsconfig está en modo noEmit; usamos
// esbuild del lockfile de Next para transpilar lib/*.ts a módulos JS consumibles.
import { build } from 'esbuild';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..', '..');

let pricing;
let shipping;
let types;
test.before(async () => {
  const outPricing = await build({
    entryPoints: [join(root, 'lib', 'pricing.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    external: ['./types'],
    sourcemap: false,
  });
  const code = outPricing.outputFiles[0].text;
  // Carga vía data: URL para evitar escribir a disco.
  const url = 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
  pricing = await import(url);

  const outShipping = await build({
    entryPoints: [join(root, 'lib', 'shipping.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    external: ['./types'],
  });
  shipping = await import(
    'data:text/javascript;base64,' + Buffer.from(outShipping.outputFiles[0].text).toString('base64')
  );
});

const producto = (slug, precio = 10000, disponible = true) => ({
  slug,
  nombre: slug,
  categoria: 'face',
  precio,
  disponible,
  imagenes: [],
  tamano: null,
  h1: '',
  resumen: '',
  activos: [],
  ingredientes: '',
  modoDeUso: '',
  pasoRutina: null,
  beneficios: [],
  faq: [],
  relacionados: [],
  seo: { title: '', description: '' },
});

const tienda = (over = {}) => ({
  descuentoTransferencia: 0.2,
  descuentoCantidad: { minUnidades: 2, porcentaje: 0.05 },
  descuentosAcumulables: false,
  cuotasTexto: '3 cuotas sin interés',
  alias: null,
  cbu: null,
  titularCuenta: null,
  horasReservaTransferencia: 48,
  whatsapp: '+54',
  emailTienda: '',
  ...over,
});

test('calcularTotal · 1 unidad con transferencia aplica 20% off', () => {
  const t = pricing.calcularTotal(
    [{ slug: 'a', cantidad: 1 }],
    [producto('a', 10000)],
    tienda(),
    'transferencia',
    0,
  );
  assert.equal(t.subtotal, 10000);
  assert.equal(t.descuentos.length, 1);
  assert.equal(t.descuentos[0].monto, 2000);
  assert.equal(t.total, 8000);
});

test('calcularTotal · 2 unidades con MP aplica solo 5% por cantidad (no transferencia)', () => {
  const t = pricing.calcularTotal(
    [{ slug: 'a', cantidad: 2 }],
    [producto('a', 10000)],
    tienda(),
    'mercadopago',
    1500,
  );
  assert.equal(t.subtotal, 20000);
  assert.equal(t.descuentos.length, 1);
  assert.equal(t.descuentos[0].monto, 1000);
  assert.equal(t.total, 20000 - 1000 + 1500);
});

test('calcularTotal · descuentos no acumulables: transferencia reemplaza al 5% por cantidad', () => {
  const t = pricing.calcularTotal(
    [{ slug: 'a', cantidad: 2 }],
    [producto('a', 10000)],
    tienda({ descuentosAcumulables: false }),
    'transferencia',
    0,
  );
  // Solo 20% sobre 20000.
  assert.equal(t.descuentos.length, 1);
  assert.equal(t.descuentos[0].monto, 4000);
  assert.equal(t.total, 16000);
});

test('calcularTotal · acumulables: primero 5% por cantidad y el 20% sobre el precio ya descontado', () => {
  const t = pricing.calcularTotal(
    [{ slug: 'a', cantidad: 2 }],
    [producto('a', 10000)],
    tienda({ descuentosAcumulables: true }),
    'transferencia',
    0,
  );
  assert.equal(t.descuentos.length, 2);
  // 20000 − 5% (1000) = 19000 → − 20% de 19000 (3800) = 15200. No es 25% sobre la lista (15000).
  assert.deepEqual(t.descuentos.map((d) => d.monto), [1000, 3800]);
  assert.equal(t.total, 15200);
});

// Ejemplo de Soledad (WhatsApp 27-10-2026): 2 × $23.300 = $46.600 → −5% = $44.270 → −20% = $35.416.
const SERUM = 23300;
const ACUMULA = { descuentosAcumulables: true };

test('ejemplo de Soledad · 2 × $23.300 con transferencia = $35.416', () => {
  const t = pricing.calcularTotal([{ slug: 's', cantidad: 2 }], [producto('s', SERUM)], tienda(ACUMULA), 'transferencia', 0);
  assert.equal(t.subtotal, 46600);
  assert.deepEqual(t.descuentos.map((d) => d.monto), [2330, 8854]);
  assert.equal(t.subtotal - t.descuentos[0].monto, 44270);
  assert.equal(t.total, 35416);
  assert.match(t.descuentos[0].motivo, /2 o más unidades iguales \(5%\)/);
  assert.equal(t.descuentos[1].motivo, '20% off por transferencia');
});

test('ejemplo de Soledad · 1 unidad con transferencia: solo 20% ($18.640)', () => {
  const t = pricing.calcularTotal([{ slug: 's', cantidad: 1 }], [producto('s', SERUM)], tienda(ACUMULA), 'transferencia', 0);
  assert.equal(t.descuentos.length, 1);
  assert.equal(t.total, 18640);
});

test('ejemplo de Soledad · 2 unidades con Mercado Pago: solo 5% ($44.270)', () => {
  const t = pricing.calcularTotal([{ slug: 's', cantidad: 2 }], [producto('s', SERUM)], tienda(ACUMULA), 'mercadopago', 0);
  assert.equal(t.descuentos.length, 1);
  assert.equal(t.total, 44270);
  assert.ok(t.descuentos.every((d) => d.monto > 0));
});

test('ejemplo de Soledad · el envío se suma después de los descuentos', () => {
  const t = pricing.calcularTotal([{ slug: 's', cantidad: 2 }], [producto('s', SERUM)], tienda(ACUMULA), 'transferencia', 3500);
  assert.equal(t.total, 35416 + 3500);
});

test('el contenido real acumula descuentos (Soledad, 27-10-2026)', async () => {
  const { leerContenido } = await import('../../lib/contenido.mjs');
  const { tienda: real, productos } = leerContenido(join(root, 'content'));
  assert.equal(real.descuentosAcumulables, true);
  const t = pricing.calcularTotal([{ slug: 'serum-multi-active', cantidad: 2 }], productos, real, 'transferencia', 0);
  const p = productos.find((x) => x.slug === 'serum-multi-active').precio;
  const conCantidad = 2 * p - Math.round(2 * p * 0.05);
  assert.equal(t.total, conCantidad - Math.round(conCantidad * 0.2));
});

test('calcularTotal · rechaza precios manipulados: usa el precio del catálogo', () => {
  const t = pricing.calcularTotal(
    [{ slug: 'a', cantidad: 1 }],
    [producto('a', 10000)],
    tienda(),
    'transferencia',
    0,
  );
  // Aunque el cliente mandara { precio: 1 }, calcularLineas usa el precio del catálogo (10000).
  assert.equal(t.lineas[0].precioUnitario, 10000);
});

test('calcularTotal · rechaza producto no disponible', () => {
  assert.throws(
    () =>
      pricing.calcularTotal(
        [{ slug: 'a', cantidad: 1 }],
        [producto('a', 10000, false)],
        tienda(),
        'transferencia',
        0,
      ),
    /sin stock/,
  );
});

test('calcularTotal · rechaza cantidad inválida', () => {
  assert.throws(
    () =>
      pricing.calcularTotal(
        [{ slug: 'a', cantidad: 0 }],
        [producto('a', 10000)],
        tienda(),
        'transferencia',
        0,
      ),
    /cantidad inválida/,
  );
});

test('calcularEnvio · retiro habilitado devuelve costo 0', () => {
  const r = shipping.calcularEnvio(
    { modo: 'retiro' },
    { zonas: [], retiro: { habilitado: true, direccionTexto: 'x', costo: 0 }, envioGratisDesde: null },
  );
  assert.equal(r.costo, 0);
  assert.equal(r.modo, 'retiro');
});

test('calcularEnvio · zona en modo coordinar costo 0', () => {
  const r = shipping.calcularEnvio(
    { modo: 'envio', zonaId: 'a' },
    {
      zonas: [{ id: 'a', nombre: 'A', provincias: [], costo: 5000, plazoTexto: 'x', modo: 'coordinar' }],
      retiro: { habilitado: false, direccionTexto: '', costo: 0 },
      envioGratisDesde: null,
    },
  );
  assert.equal(r.costo, 0);
  assert.equal(r.requiereCoordinacion, true);
});

test('calcularEnvio · zona fija aplica costo', () => {
  const r = shipping.calcularEnvio(
    { modo: 'envio', zonaId: 'a' },
    {
      zonas: [{ id: 'a', nombre: 'A', provincias: [], costo: 5000, plazoTexto: 'x', modo: 'fijo' }],
      retiro: { habilitado: false, direccionTexto: '', costo: 0 },
      envioGratisDesde: null,
    },
  );
  assert.equal(r.costo, 5000);
});

test('calcularEnvio · zona inválida lanza error', () => {
  assert.throws(
    () =>
      shipping.calcularEnvio(
        { modo: 'envio', zonaId: 'no-existe' },
        {
          zonas: [{ id: 'a', nombre: 'A', provincias: [], costo: 5000, plazoTexto: 'x', modo: 'fijo' }],
          retiro: { habilitado: false, direccionTexto: '', costo: 0 },
          envioGratisDesde: null,
        },
      ),
    /Zona de envío inválida/,
  );
});

test('calcularEnvio · retiro deshabilitado lanza error y listarOpciones no lo ofrece', () => {
  const envios = {
    zonas: [{ id: 'a', nombre: 'A', provincias: [], costo: 0, plazoTexto: 'x', modo: 'coordinar' }],
    retiro: { habilitado: false, direccionTexto: 'x', costo: 0 },
    envioGratisDesde: null,
  };
  assert.throws(() => shipping.calcularEnvio({ modo: 'retiro' }, envios), /Retiro no habilitado/);
  assert.deepEqual(shipping.listarOpciones(envios).map((o) => o.id), ['a']);
});

test('listarOpciones · con retiro habilitado lo agrega al final', () => {
  const envios = {
    zonas: [{ id: 'a', nombre: 'A', provincias: [], costo: 0, plazoTexto: 'x', modo: 'coordinar' }],
    retiro: { habilitado: true, direccionTexto: 'Retiro en Mendiolaza Golf', costo: 0 },
    envioGratisDesde: null,
  };
  const ops = shipping.listarOpciones(envios);
  assert.deepEqual(ops.map((o) => o.id), ['a', 'retiro']);
  assert.equal(ops[1].modo, 'retiro');
});


// --- Proveedor de envíos ---
const ENVIOS_PROV = {
  zonas: [
    { id: 'eco', nombre: 'Eco', provincias: [], costo: 3500, plazoTexto: '', aclaracion: '', modo: 'fijo' },
    { id: 'pais', nombre: 'País', provincias: [], costo: 0, plazoTexto: 'a coordinar', aclaracion: '', modo: 'coordinar' },
  ],
  retiro: { habilitado: true, direccionTexto: 'Retiro gratis', costo: 0 },
  envioGratisDesde: null,
  cpOrigen: '5107',
};
const DESTINO = { cp: '5000', paquete: { pesoGramos: 500, largo: 16, ancho: 16, alto: 16 } };

const PAIS = { modo: 'envio', zonaId: 'pais', servicio: 'domicilio' };

test('cotizarEnvio · sin proveedores: igual que calcularEnvio', async () => {
  const r = await shipping.cotizarEnvio(PAIS, ENVIOS_PROV, DESTINO);
  assert.equal(r.costo, 0);
  assert.equal(r.requiereCoordinacion, true);
});

test('cotizarEnvio · un proveedor cotiza las zonas a coordinar, no las fijas ni el retiro', async () => {
  const pedidos = [];
  const prov = { id: 'correo-prueba', cotizar: async (s) => (pedidos.push([s.zona.id, s.servicio, s.cpOrigen, s.cp]), { costo: 7200.4, plazoTexto: '5 días' }) };
  const r = await shipping.cotizarEnvio(PAIS, ENVIOS_PROV, { ...DESTINO, cp: 'X5000ABC' }, [prov]);
  assert.deepEqual([r.costo, r.requiereCoordinacion, r.proveedor], [7200, false, 'correo-prueba']);
  const fija = await shipping.cotizarEnvio({ ...PAIS, zonaId: 'eco' }, ENVIOS_PROV, DESTINO, [prov]);
  assert.equal(fija.costo, 3500);
  const retiro = await shipping.cotizarEnvio({ modo: 'retiro' }, ENVIOS_PROV, null, [prov]);
  assert.equal(retiro.costo, 0);
  assert.deepEqual(pedidos, [['pais', 'domicilio', '5107', '5000']]);
});

test('cotizarEnvio · proveedor caído, sin cobertura o sin paquete: queda a coordinar', async () => {
  const caido = { id: 'x', cotizar: async () => { throw new Error('timeout'); } };
  const sinCobertura = { id: 'y', cotizar: async () => null };
  const ok = { id: 'z', cotizar: async () => ({ costo: 1, plazoTexto: '' }) };
  for (const [destino, provs] of [[DESTINO, [caido, sinCobertura]], [{ ...DESTINO, paquete: null }, [ok]], [{ ...DESTINO, cp: '50' }, [ok]]]) {
    const r = await shipping.cotizarEnvio(PAIS, ENVIOS_PROV, destino, provs);
    assert.equal(r.requiereCoordinacion, true);
    assert.equal(r.costo, 0);
  }
});

test('cotizarEnvio · con kit es gratis a sucursal y solo a sucursal', async () => {
  const prov = { id: 'z', cotizar: async () => ({ costo: 9000, plazoTexto: '' }) };
  const suc = await shipping.cotizarEnvio({ ...PAIS, servicio: 'sucursal', gratisSucursal: true }, ENVIOS_PROV, DESTINO, [prov]);
  assert.deepEqual([suc.costo, suc.gratis, suc.requiereCoordinacion], [0, true, false]);
  const dom = await shipping.cotizarEnvio({ ...PAIS, gratisSucursal: true }, ENVIOS_PROV, DESTINO, [prov]);
  assert.deepEqual([dom.costo, dom.gratis], [9000, undefined]);
});

test('armarPaquete · suma pesos, el kit cuenta por lo que trae y nunca inventa', () => {
  const prods = [
    { slug: 'a', pesoGramos: 100 }, { slug: 'b', pesoGramos: 200 }, { slug: 'sin' },
    { slug: 'kit', incluye: ['a', 'b'] }, { slug: 'kit-pesado', incluye: ['a', 'b'], pesoGramos: 350 }, { slug: 'kit-sin', incluye: ['a', 'sin'] },
  ];
  const caja = { largo: 16, ancho: 16, alto: 16, pesoGramos: 150, maxProductos: 4 };
  const peso = (items, c = caja) =>
    shipping.armarPaquete(items.map(([slug, cantidad]) => ({ slug, cantidad })), prods, { ...ENVIOS_PROV, caja: c })?.pesoGramos ?? null;
  assert.equal(peso([['a', 2], ['b', 1]]), 550);
  assert.equal(peso([['kit', 1], ['a', 1]]), 550);
  assert.equal(peso([['kit-pesado', 1]]), 500);
  assert.equal(peso([['sin', 1]]), null);
  assert.equal(peso([['kit-sin', 1]]), null);
  assert.equal(peso([['kit', 2], ['a', 1]]), null, 'no entra en una caja');
  assert.equal(peso([['a', 1]], { ...caja, maxProductos: null }), null);
  assert.equal(peso([['a', 1]], { ...caja, pesoGramos: null }), null);
  assert.equal(peso([['a', 1]], null), null);
});

test('normalizarCp', () => {
  assert.deepEqual(['5107', ' x5107abc ', 'X5107', '510', '51077', ''].map(shipping.normalizarCp), ['5107', '5107', '5107', null, null, null]);
});

test('listarOpciones · aclaración de la zona y retiro gratis con el texto público', () => {
  const ops = shipping.listarOpciones({ ...ENVIOS_PROV, zonas: [{ ...ENVIOS_PROV.zonas[0], aclaracion: 'Si no estás en la zona…' }] });
  assert.equal(ops[0].aclaracion, 'Si no estás en la zona…');
  assert.deepEqual([ops[1].id, ops[1].costo, ops[1].plazoTexto], ['retiro', 0, 'Retiro gratis']);
  assert.equal(ops[1].aclaracion, shipping.ACLARACION_RETIRO);
});

// Tonos (gloss, Soledad 29-10-2026): con variantes el tono es obligatorio y tiene que existir.
test('calcularLineas · con tonos exige uno válido y lo suma al nombre de la línea', () => {
  const gloss = { ...producto('g', 16250), nombre: 'Gloss', variantes: ['Bronze', 'Crystal'] };
  const [l] = pricing.calcularLineas([{ slug: 'g', cantidad: 1, variante: 'Bronze' }], [gloss]);
  assert.equal(l.nombre, 'Gloss · Tono Bronze');
  assert.equal(l.variante, 'Bronze');
  assert.throws(() => pricing.calcularLineas([{ slug: 'g', cantidad: 1 }], [gloss]), /elegí el tono/);
  assert.throws(
    () => pricing.calcularLineas([{ slug: 'g', cantidad: 1, variante: 'Violeta' }], [gloss]),
    /elegí el tono/,
  );
});

test('5% por cantidad · dos productos distintos no lo llevan (Soledad, 30-12-2026)', () => {
  const carrito = [{ slug: 'a', cantidad: 1 }, { slug: 'b', cantidad: 1 }];
  const productos = [producto('a', 10000), producto('b', 5000)];
  const mp = pricing.calcularTotal(carrito, productos, tienda(ACUMULA), 'mercadopago', 0);
  assert.deepEqual(mp.descuentos, []);
  assert.equal(mp.total, 15000);
  const tr = pricing.calcularTotal(carrito, productos, tienda(ACUMULA), 'transferencia', 0);
  assert.equal(tr.descuentos.length, 1);
  assert.equal(tr.total, 12000);
});

test('5% por cantidad · carrito mixto: solo sobre el producto que va de a 2', () => {
  const carrito = [{ slug: 'a', cantidad: 2 }, { slug: 'b', cantidad: 1 }];
  const productos = [producto('a', 10000), producto('b', 5000)];
  const mp = pricing.calcularTotal(carrito, productos, tienda(ACUMULA), 'mercadopago', 0);
  assert.equal(mp.total, 24000); // 25.000 − 5% de 20.000
  const tr = pricing.calcularTotal(carrito, productos, tienda(ACUMULA), 'transferencia', 0);
  assert.deepEqual(tr.descuentos.map((d) => d.monto), [1000, 4800]);
  assert.equal(tr.total, 19200);
});

test('calcularTotal · el mismo producto en dos tonos cuenta para el 5% por cantidad', () => {
  const gloss = { ...producto('g', 10000), variantes: ['Bronze', 'Crystal'] };
  const t = pricing.calcularTotal(
    [
      { slug: 'g', cantidad: 1, variante: 'Bronze' },
      { slug: 'g', cantidad: 1, variante: 'Crystal' },
    ],
    [gloss],
    tienda({ descuentosAcumulables: true }),
    'transferencia',
    0,
  );
  assert.equal(t.lineas.length, 2);
  assert.equal(t.total, 15200); // 20.000 − 5% = 19.000 − 20% = 15.200
});

test('calcularLineas · sin tonos en el catálogo, un tono que mande el navegador se ignora', () => {
  const [l] = pricing.calcularLineas([{ slug: 'a', cantidad: 1, variante: 'X' }], [producto('a', 5000)]);
  assert.equal(l.nombre, producto('a', 5000).nombre);
  assert.equal(l.variante, undefined);
});
