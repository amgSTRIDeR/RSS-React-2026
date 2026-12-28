import { expect, test } from '@playwright/test';
import catalog from '../src/data/opendota-items.json' with { type: 'json' };

test.beforeEach(async ({ page }) => {
  await page.route('https://api.opendota.com/api/constants/items', (route) =>
    route.fulfill({ json: catalog }),
  );
  await page.goto('/');
});

test('add, change quantity, navigate and reload', async ({ page }) => {
  const boots = page
    .getByRole('article')
    .filter({ has: page.getByRole('button', { name: 'Характеристики: Boots of Speed' }) });
  await boots.getByRole('button', { name: /В корзину/u }).click();
  await page.getByRole('button', { name: 'Увеличить Boots of Speed' }).click();
  await expect(
    page.getByRole('button', { name: 'Уменьшить Boots of Speed' }).locator('..'),
  ).toHaveText(/2/u);
  await page.getByRole('link', { name: 'Сборки', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Доступные сборки' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Удалить Boots of Speed' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Удалить Boots of Speed' })).toBeVisible();
  await page.getByRole('button', { name: 'Удалить Boots of Speed' }).click();
  await expect(page.getByText(/Пока пусто/u)).toBeVisible();
});

test('theme changes across navigation and reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Переключить тему' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('link', { name: 'Сборки', exact: true }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Переключить тему' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('recipe highlights components in the cart', async ({ page }) => {
  for (const name of ['Boots of Speed', 'Gloves of Haste']) {
    const plaque = page
      .getByRole('article')
      .filter({ has: page.getByRole('button', { name: `Характеристики: ${name}` }) });
    await plaque.getByRole('button', { name: /В корзину/u }).click();
  }
  await page.getByRole('button', { name: 'Характеристики: Power Treads' }).click();
  const detail = page
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: 'Power Treads' }) });
  await expect(detail.getByText('✓ В корзине')).toHaveCount(2);
  await expect(detail.getByText('Не хватает')).toBeVisible();
});
