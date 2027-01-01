import { test, expect } from '@playwright/test';

// Buscadores e IA que no ejecutan JavaScript: la home tiene que traer escritas las listas que antes
// armaba el script de Coti en el navegador (lib/home-estatica.ts).
test.use({ javaScriptEnabled: false });

test('home · sin JavaScript trae productos, rutina, ingredientes y preguntas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#rail .card')).toHaveCount(4);
  await expect(page.locator('#rail a.nm').first()).toHaveAttribute('href', /^\/productos\/[a-z0-9-]+\/$/);
  await expect(page.locator('#steps .step')).toHaveCount(5);
  await expect(page.locator('#acts li')).toHaveCount(6);
  await expect(page.locator('#faq details')).toHaveCount(5);
});
