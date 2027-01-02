import { test, expect } from '@playwright/test';
import { join } from 'node:path';
import { leerContenido } from '../../lib/contenido.mjs';
import { calcularTotal } from '../../lib/pricing';
import { formatARS } from '../../lib/format';
// Mismo harness que los unit tests: bundlea las functions reales con Blobs en memoria y el snapshot
// inyectado; fetch falso para el aviso a la planilla.
import { bundle, ctx, DIRECCION_PRUEBA, fakeFetch, ORDER_URL, resetBlobs, setSnapshot } from '../unit/_harness.mjs';

// Checkout con transferencia en un build con ORDER_WEBHOOK_URL de prueba (out-webhook/, servido local):
// la interfaz real del carrito y de /pedido/ contra crear-pedido y estado-pedido corriendo en este
// proceso (el servidor estático no tiene functions). Cubre lo mismo que el e2e remoto de compra cuando
// el preview no tiene ORDER_WEBHOOK_URL.
const SLUG = 'serum-multi-active';
const CONTENIDO = join(process.cwd(), 'content');

type Handler = (req: Request, c: unknown) => Promise<Response>;
let crear: Handler;
let estado: Handler;
let cotizar: Handler;
let avisos: { avisosOk: { entrega: { direccionRetiro?: string; zona?: string; direccion?: string } }[] };

test.beforeAll(async () => {
  process.env.ORDER_WEBHOOK_URL = ORDER_URL;
  crear = (await bundle('netlify/functions/crear-pedido.ts', { snapshot: true })).default;
  cotizar = (await bundle('netlify/functions/cotizar-envio.ts', { snapshot: true })).default;
  estado = (await bundle('netlify/functions/estado-pedido.ts', { snapshot: true })).default;
});

test.beforeEach(async ({ page, baseURL }) => {
  test.skip(process.env.E2E_MODO !== 'checkout', 'el build está en modo pedido por WhatsApp');
  test.skip(!baseURL?.startsWith('http://127.0.0.1'), 'solo local (en el preview corre compra.spec.ts)');
  resetBlobs();
  avisos = fakeFetch();
  const c = leerContenido(CONTENIDO);
  setSnapshot({ buildId: 'e2e', ...c, mpHabilitado: false, webhookAviso: true, direccionRetiro: DIRECCION_PRUEBA });
  await page.route('**/.netlify/functions/crear-pedido', async (route) => {
    const res = await crear(new Request('https://nudecosmetica.com/.netlify/functions/crear-pedido', {
      method: 'POST',
      body: route.request().postData() ?? '',
    }), ctx());
    await route.fulfill({ status: res.status, contentType: 'application/json', body: await res.text() });
  });
  await page.route('**/.netlify/functions/cotizar-envio', async (route) => {
    const res = await cotizar(new Request('https://nudecosmetica.com/.netlify/functions/cotizar-envio', {
      method: 'POST',
      body: route.request().postData() ?? '',
    }), ctx());
    await route.fulfill({ status: res.status, contentType: 'application/json', body: await res.text() });
  });
  await page.route('**/.netlify/functions/estado-pedido?*', async (route) => {
    const id = new URL(route.request().url()).searchParams.get('id') ?? '';
    const res = await estado(new Request(`https://nudecosmetica.com/.netlify/functions/estado-pedido?id=${id}`), ctx());
    await route.fulfill({ status: res.status, contentType: 'application/json', body: await res.text() });
  });
});

async function comprar(page: import('@playwright/test').Page, entrega: string) {
  await page.goto(`/productos/${SLUG}/`);
  await page.locator('#cantidad').fill('2');
  await page.getByRole('button', { name: /agregá al carrito/i }).first().click();
  await page.goto('/carrito/');
  await page.locator(`input[name="envio"][value="${entrega}"]`).check();
  await expect(page.locator('input[name="medio"]')).toHaveCount(1);
  await page.getByRole('button', { name: /siguiente: tus datos/i }).click();
  await expect(page.getByText('DNI (opcional, a veces lo pide el correo)')).toBeVisible();
  await page.getByLabel('Nombre y apellido').fill('E2E Nude');
  await page.getByLabel('Email').fill('e2e@example.com');
  await page.getByLabel('Teléfono (WhatsApp)').fill('351 000 0000');
  if (entrega !== 'retiro') {
    await page.getByLabel('Dirección (calle y número)').fill('Calle Falsa 123');
    await page.getByLabel('Localidad').fill('Unquillo');
    await page.getByLabel('Provincia').fill('Córdoba');
    await page.getByLabel('Código postal').fill('5109');
  }
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Confirmar pedido' }).click();
  await page.waitForURL(/\/pedido\/\?id=NUDE-/);
  await expect(page.getByText(/falta la transferencia/i)).toBeVisible();
}

test('retiro · 2 unidades: /pedido/ con alias, total 5% + 20% y WhatsApp para el retiro, sin la dirección', async ({ page }) => {
  const { productos, tienda } = leerContenido(CONTENIDO);
  const esperado = calcularTotal([{ slug: SLUG, cantidad: 2 }], productos, tienda, 'transferencia', 0);
  expect(esperado.total).toBe(35416); // ejemplo de Soledad, con el precio actual del serum

  await comprar(page, 'retiro');
  await expect(page.getByTestId('alias')).toHaveText('NUDE.CLEAN.CARE');
  await expect(page.getByText('María Soledad Tarantelli')).toBeVisible();
  await expect(page.getByTestId('cbu')).toHaveCount(0);
  await expect(page.getByTestId('monto')).toHaveText(formatARS(35416));
  await expect(page.getByTestId('total')).toHaveText(formatARS(35416));
  await expect(page.locator('body')).not.toContainText(DIRECCION_PRUEBA);
  const wa = page.getByRole('link', { name: 'Ya transferí · coordinar el retiro por WhatsApp' });
  expect(new URL((await wa.getAttribute('href')) ?? '').searchParams.get('text')).toMatch(/pedido NUDE-\S+, con retiro en Mendiolaza Golf/);
  expect(avisos.avisosOk).toHaveLength(1);
  expect(avisos.avisosOk[0].entrega.direccionRetiro).toBe(DIRECCION_PRUEBA);
});

test('envío económico · 2 unidades: total 5% + 20% + $3.500 y sin dirección del retiro', async ({ page }) => {
  await comprar(page, 'envio-economico');
  await expect(page.getByTestId('alias')).toHaveText('NUDE.CLEAN.CARE');
  await expect(page.getByTestId('monto')).toHaveText(formatARS(35416 + 3500));
  await expect(page.getByRole('link', { name: 'Ya transferí · avisar por WhatsApp' })).toBeVisible();
  await expect(page.getByText(/coordinar el retiro/i)).toHaveCount(0);
});

// Correo Argentino de mentira: agrega /token y /rates al fetch falso y completa pesos y caja.
function conCorreo(precios: { S: number; D: number }) {
  process.env.MICORREO_USUARIO = 'u';
  process.env.MICORREO_CLAVE = 'c';
  process.env.MICORREO_CLIENTE = '1';
  const anterior = globalThis.fetch;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    const u = String(url);
    if (u.endsWith('/micorreo/v1/token')) return Response.json({ token: 't' });
    if (u.endsWith('/micorreo/v1/rates')) {
      return Response.json({
        rates: (['S', 'D'] as const).map((t) => ({ deliveredType: t, price: precios[t], deliveryTimeMin: '2', deliveryTimeMax: '5' })),
      });
    }
    return anterior(url, init);
  }) as typeof fetch;
  const c = leerContenido(CONTENIDO);
  setSnapshot({
    buildId: 'e2e', mpHabilitado: false, webhookAviso: true, direccionRetiro: null, tienda: c.tienda,
    productos: c.productos.map((p) => ({ ...p, pesoGramos: p.incluye?.length ? null : 100 })),
    envios: { ...c.envios, caja: { largo: 16, ancho: 16, alto: 16, pesoGramos: 150, maxProductos: 6 } },
  });
}

async function agregarYElegirCorreo(page: import('@playwright/test').Page, slug: string) {
  await page.goto(`/productos/${slug}/`);
  await page.getByRole('button', { name: /agregá al carrito/i }).first().click();
  await page.goto('/carrito/');
  await page.locator('input[name="envio"][value="resto-pais"]').check();
  await expect(page.getByRole('button', { name: /siguiente: tus datos/i })).toBeDisabled();
  await page.getByLabel('Tu código postal').fill('1425');
}

async function completarDatos(page: import('@playwright/test').Page) {
  await page.getByRole('button', { name: /siguiente: tus datos/i }).click();
  await page.getByLabel('Nombre y apellido').fill('E2E Nude');
  await page.getByLabel('Email').fill('e2e@example.com');
  await page.getByLabel('Teléfono (WhatsApp)').fill('351 000 0000');
  await page.getByLabel('Localidad').fill('CABA');
  await page.getByLabel('Provincia').fill('CABA');
  await page.getByRole('checkbox').check();
}

test.describe('envío por correo', () => {
  test.afterEach(() => {
    for (const k of ['MICORREO_USUARIO', 'MICORREO_CLAVE', 'MICORREO_CLIENTE']) delete process.env[k];
  });

  test('sin credenciales de Correo: el kit va gratis a sucursal y a domicilio queda a coordinar', async ({ page }) => {
    await agregarYElegirCorreo(page, 'kit-facial-new-skin');
    await expect(page.getByTestId('costo-sucursal')).toHaveText('Gratis');
    await expect(page.getByTestId('costo-domicilio')).toHaveText('a coordinar');
    await page.locator('input[name="servicio"][value="sucursal"]').check();
    await completarDatos(page);
    await expect(page.getByLabel('Dirección (calle y número)')).toHaveCount(0);
    await page.getByLabel('Sucursal que te queda cómoda (opcional)').fill('Palermo');
    await page.getByRole('button', { name: 'Confirmar pedido' }).click();
    await page.waitForURL(/\/pedido\/\?id=NUDE-/);
    await expect(page.getByText('Gratis', { exact: true })).toBeVisible();
    expect(avisos.avisosOk[0].entrega.zona).toBe('Resto del país · a sucursal de correo (envío gratis)');
    expect(avisos.avisosOk[0].entrega.direccion).toBe('Sucursal de correo: Palermo');
  });

  test('con Correo: suma el costo cotizado y, si cambia antes de confirmar, muestra el nuevo', async ({ page }) => {
    const precios = { S: 6000, D: 9000 };
    conCorreo(precios);
    await agregarYElegirCorreo(page, SLUG);
    await expect(page.getByTestId('costo-sucursal')).toHaveText(formatARS(6000));
    await expect(page.getByTestId('costo-domicilio')).toHaveText(formatARS(9000));
    await page.locator('input[name="servicio"][value="domicilio"]').check();
    await expect(page.getByTestId('total-carrito')).toHaveText(formatARS(18640 + 9000));
    await completarDatos(page);
    await page.getByLabel('Dirección (calle y número)').fill('Calle Falsa 123');
    precios.D = 9500;
    await page.getByRole('button', { name: 'Confirmar pedido' }).click();
    await expect(page.getByText('El costo del envío cambió')).toBeVisible();
    await expect(page.getByTestId('total-carrito')).toHaveText(formatARS(18640 + 9500));
    expect(avisos.avisosOk).toHaveLength(0);
    await page.getByRole('button', { name: 'Confirmar pedido' }).click();
    await page.waitForURL(/\/pedido\/\?id=NUDE-/);
    await expect(page.getByTestId('monto')).toHaveText(formatARS(18640 + 9500));
  });
});
