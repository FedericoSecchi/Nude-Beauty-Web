import { test, expect } from '@playwright/test';

// Hero de la home (diseño de Coti): "nude" calado sobre la foto y la invitación a deslizar, visibles
// sin scroll en 390×844 (mobile) y 1366×850 (desktop). La foto va sin lazy-load y sin fetchpriority=high: no es el LCP
// (Chrome no cuenta imágenes a pantalla completa) y así no le saca ancho de banda al CSS y la fuente.
// Al bajar, el calado se abre y aparece la frase (el H1); el carrito se alcanza siempre desde el header.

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
      page.getByRole('link', { name: 'Ver carrito' }),
      page.getByText(/20% off pagando con transferencia/).first(),
    ]) {
      await expect(el).toBeInViewport({ ratio: 1 });
    }

    const img = hero.locator('#heroPhoto img');
    await expect(img).toHaveAttribute('loading', 'eager');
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
  await expect(page.locator('header a[aria-label="Ver carrito"] span')).toHaveText('1');
});
