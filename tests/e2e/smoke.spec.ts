import { expect, test } from '@playwright/test';

test('la aplicación carga sin errores y responde en /api/health', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).toBeVisible();

  const health = await page.request.get('/api/health');
  expect(health.ok()).toBeTruthy();
});