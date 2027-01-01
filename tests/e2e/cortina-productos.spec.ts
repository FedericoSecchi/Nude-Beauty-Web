import { expect, test } from '@playwright/test';

// Productos tiene que entrar con la misma cortina que Rutinas, Ingredientes y FAQs.
const enCompu = (nombre: string) => nombre === 'desktop';

test('home → Productos: la cortina tapa, sigue al llegar y se va', async ({ page }, info) => {
  await page.goto('/');
  if (enCompu(info.project.name)) await page.locator('header nav a', { hasText: 'Productos' }).click();
  else {
    await page.locator('#burger').click();
    await page.locator('#menu a', { hasText: 'Todos los productos' }).click();
  }
  await expect(page.locator('#jump')).toHaveClass(/\bon\b/);
  await page.waitForURL('**/productos/', { waitUntil: 'commit' });
  await expect(page.locator('html')).toHaveClass(/jumping/);
  await expect(page.locator('#jump')).toBeVisible();
  await expect(page.locator('#jump')).toBeHidden();
  await expect(page.locator('html')).not.toHaveClass(/jumping/);
  await page.goBack();
  await expect(page.locator('#jump')).toBeHidden();
});

test('categoría: llega a su grupo con cortina', async ({ page }) => {
  await page.goto('/');
  await page.locator('#cats a[data-c="2"]').evaluate((a: HTMLElement) => a.click());
  await page.waitForURL('**/productos/#sets', { waitUntil: 'commit' });
  await expect(page.locator('html')).toHaveClass(/jumping/);
  await expect(page.locator('#jump')).toBeHidden();
  await expect(page.locator('#sets h2')).toBeInViewport();
});

test('entrada directa y movimiento reducido: sin cortina', async ({ page }) => {
  await page.goto('/productos/', { waitUntil: 'commit' });
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('#jump')).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('#seeAll').evaluate((a: HTMLElement) => a.click());
  await page.waitForURL('**/productos/');
  await expect(page.locator('#jump')).toBeHidden();
});

test('desde una ficha: cortina al llegar', async ({ page }) => {
  await page.goto('/productos/serum-multi-active/');
  await page.locator('a[href="/productos/"]').first().evaluate((a: HTMLElement) => a.click());
  await page.waitForURL('**/productos/', { waitUntil: 'commit' });
  await expect(page.locator('html')).toHaveClass(/jumping/);
  await expect(page.locator('#jump')).toBeHidden();
});
