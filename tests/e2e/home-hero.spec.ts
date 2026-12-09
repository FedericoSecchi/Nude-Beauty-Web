import { test, expect } from '@playwright/test';

// Hero de la home (diseño 2026-12): "nude" calado sobre la foto, el H1 debajo y la invitación a
// deslizar, todo visible sin scroll en 390×844 (mobile) y 1366×850 (desktop). La foto es el LCP:
// prioridad alta y sin lazy-load. Al bajar, el calado se abre y aparece la frase; el carrito se
// alcanza desde el header en todo momento.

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
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText('Cosmética natural y clean, hecha a mano');
    for (const el of [
      hero.locator('#heroMask'),
      h1,
      hero.getByRole('link', { name: /descubrí nude/i }),
      page.getByRole('link', { name: 'Ver carrito' }),
      page.getByText(/20% off pagando con transferencia/).first(),
    ]) {
      await expect(el).toBeInViewport({ ratio: 1 });
    }
    await expect(h1).toHaveCSS('opacity', '1', { timeout: 3000 });

    const img = hero.locator('picture img');
    await expect(img).toHaveAttribute('fetchpriority', 'high');
    await expect(img).toHaveAttribute('loading', 'eager');
    expect(await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);

    // Al deslizar, el calado se abre y queda la frase sobre la foto.
    await page.mouse.wheel(0, vp.height * 2.2);
    await expect(page.locator('#heroFinal')).toHaveClass(/on/, { timeout: 5000 });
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
