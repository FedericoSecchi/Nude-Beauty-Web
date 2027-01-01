import { test, expect } from '@playwright/test';

// Hero de la home (HTML de Coti tal cual, coti/): "nude" calado sobre la foto y la invitación a deslizar,
// visibles sin scroll en 390×844 (mobile) y 1366×850 (desktop). Al bajar, el calado se abre y aparece la
// frase (el H1); el carrito se alcanza siempre desde el header.

// En los deploy previews Netlify inyecta el "Netlify Drawer" (iframe fijo abajo que tapa la barra de
// compra). No existe en producción: se bloquea su script para probar el sitio real.
test.beforeEach(async ({ page }) => {
  await page.route('**/.netlify/scripts/cdp*', (route) => route.abort());
});

for (const vp of [
  { nombre: 'mobile 390×844', width: 390, height: 844 },
  { nombre: 'desktop 1366×850', width: 1366, height: 850 },
]) {
  test(`home hero · todo visible sin scroll en ${vp.nombre}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    const hero = page.locator('#heroTrack section').first();
    for (const el of [
      hero.locator('#heroMask'),
      hero.getByRole('link', { name: /descubrí nude/i }),
      page.getByRole('link', { name: /^Carrito,/ }),
      page.locator('#bar'),
    ]) {
      await expect(el).toBeInViewport({ ratio: 1 });
    }

    const img = hero.locator('#heroPhoto img');
    expect(await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);

    // Al deslizar, el calado se abre y queda la frase sobre la foto.
    // (En desktop la rueda va con inercia, como el diseño: se baja con scrollTo para no depender de eso.)
    await page.evaluate((y) => window.scrollTo(0, y), vp.height * 2.2);
    await expect(page.locator('#heroFinal')).toHaveClass(/on/, { timeout: 5000 });
    // Como en el diseño de Coti, el H1 es la frase que aparece al abrirse el calado.
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText(/la evolución\s*en el cuidado personal/);
    await expect(h1).toBeInViewport();
  });
}

test('home · el "+" de una tarjeta agrega al carrito', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.removeItem('nude.carrito.v1'));
  await page.locator('#tienda').scrollIntoViewIfNeeded();
  await page.locator('#rail [data-add="serum-multi-active"]').click();
  await expect(page.locator('#toast')).toHaveClass(/on/);
  const carrito = await page.evaluate(() => JSON.parse(localStorage.getItem('nude.carrito.v1') || '[]'));
  expect(carrito).toEqual([
    expect.objectContaining({ slug: 'serum-multi-active', cantidad: 1, precio: 23300 }),
  ]);
  await expect(page.locator('#count')).toHaveText('1');
});

test('barra de avisos · una sola línea, en loop', async ({ page }) => {
  await page.goto('/');
  const bar = page.locator('#bar');
  await expect(bar).toContainText('20% off pagando con transferencia');
  expect((await bar.boundingBox())!.height).toBeLessThan(45);
  const x = () => page.locator('.loop-t').evaluate((e) => e.getBoundingClientRect().x);
  const antes = await x();
  await expect.poll(x).toBeLessThan(antes - 10);
});

test('home · el contador del carrito no aparece con el carrito vacío', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#count')).toBeHidden();
});

test('menú mobile · abre a pantalla completa y navega (home y resto del sitio)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.locator('#menu');
  await expect(menu).toBeHidden();
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  await menu.getByRole('link', { name: 'ingredientes' }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator('#activos')).toBeInViewport({ timeout: 8000 });

  // Categorías: las mismas de la home, y cada una lleva a su grupo del catálogo.
  const categorias = [['facial', 'face'], ['corporal', 'body'], ['kits y regalos', 'sets'], ['accesorios', 'accesorios']];
  const titulo = (id: string) => page.locator(`#${id} h2`);
  for (const [nombre, id] of categorias) {
    await page.goto('/');
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    await menu.getByRole('link', { name: nombre, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/productos/?#${id}$`));
    await expect(titulo(id)).toBeInViewport();
  }

  await page.goto('/productos/');
  await page.locator('.menu-movil summary').click();
  const panel = page.locator('.menu-panel');
  await expect(panel).toBeVisible();
  await panel.getByRole('link', { name: 'corporal', exact: true }).click();
  await expect(panel).toBeHidden();
  // El título queda debajo del header fijo, no tapado.
  await expect.poll(async () => {
    const h = await page.locator('#hdr').boundingBox();
    const t = await titulo('body').boundingBox();
    return !!h && !!t && t.y >= h.y + h.height && t.y < 400;
  }).toBe(true);
  await page.locator('.menu-movil summary').click();
  await panel.getByRole('link', { name: 'rutinas' }).click();
  await expect(page).toHaveURL(/\/#rutina$/);
});

test('home · el paso del protector solar abre su consejo', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-consejo]').click();
  await expect(page.locator('#consejo')).toBeVisible();
  await page.getByRole('button', { name: 'Cerrar consejo' }).click();
  await expect(page.locator('#consejo')).toBeHidden();
});
