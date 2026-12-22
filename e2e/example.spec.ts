import { expect, test } from '@playwright/test';
import { mockApi } from '../src/test-fixtures/characters';

test.beforeEach(async ({ page }) => {
  await page.route('https://rickandmortyapi.com/api/character**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.includes('/avatar/')) {
      await route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#274a47"/></svg>',
      });
      return;
    }
    const { status, data } = mockApi(url);
    await route.fulfill({ status, json: data });
  });
});

test('pagination and Back/Forward stay synchronized with the address', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Inspect Rick Sanchez' })).toBeVisible();
  await expect(page).toHaveURL(/\/page\/1$/u);
  await expect(page.getByRole('complementary', { name: 'Passenger file' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.getByRole('button', { name: 'Inspect Abradolf Lincler' })).toBeVisible();
  await expect(page).toHaveURL(/\/page\/2$/u);
  await expect(page.getByRole('button', { name: 'Page 2' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.goBack();
  await expect(page.getByRole('button', { name: 'Inspect Rick Sanchez' })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('button', { name: 'Inspect Abradolf Lincler' })).toBeVisible();
});

test('opening and closing the nested dossier preserves the catalog', async ({ page }) => {
  await page.goto('/page/2');
  await page.getByRole('button', { name: 'Inspect Abradolf Lincler' }).click();
  const file = page.getByRole('complementary', { name: 'Passenger file' });
  await expect(file.getByRole('heading', { name: 'Abradolf Lincler' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Inspect Pickle Rick' })).toBeVisible();
  await expect(page).toHaveURL(/\/page\/2\/character\/21$/u);
  await file.getByRole('button', { name: 'Close passenger file' }).click();
  await expect(file).toHaveCount(0);
  await expect(page).toHaveURL(/\/page\/2$/u);
});

test('deep linked detail survives reload and closes with search intact', async ({ page }) => {
  await page.goto('/page/1/character/1?search=rick');
  const file = page.getByRole('complementary', { name: 'Passenger file' });
  await expect(file.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await page.reload();
  await expect(file.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByRole('searchbox')).toHaveValue('rick');
  await file.getByRole('button', { name: 'Close passenger file' }).click();
  await expect(page).toHaveURL(/\/page\/1\?search=rick$/u);
});

test('search changes the URL, resets pagination, and can be cleared', async ({ page }) => {
  await page.goto('/page/2');
  await expect(page.getByRole('button', { name: 'Inspect Abradolf Lincler' })).toBeVisible();
  await page.getByRole('searchbox').fill('Rick');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page).toHaveURL(/\/page\/1\?search=Rick$/u);
  await expect(page.getByRole('button', { name: 'Inspect Pickle Rick' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Inspect Morty Smith' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page.getByRole('button', { name: 'Inspect Morty Smith' })).toBeVisible();
  await expect(page).toHaveURL(/\/page\/1$/u);
});

test('unknown routes show 404 and the About link works', async ({ page }) => {
  await page.goto('/unknown-dimension');
  await expect(
    page.getByRole('heading', { name: 'This dimension no longer exists.' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Return to Galactic Customs' }).click();
  await expect(page.getByRole('button', { name: 'Inspect Rick Sanchez' })).toBeVisible();
  await page.getByRole('link', { name: 'About' }).click();
  await expect(page.getByRole('heading', { name: 'Behind the checkpoint' })).toBeVisible();
  await expect(page).toHaveURL(/\/about$/u);
});

test('narrow viewport allows opening and closing the dossier', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/page/1');
  await page.getByRole('button', { name: 'Inspect Rick Sanchez' }).click();
  const file = page.getByRole('complementary', { name: 'Passenger file' });
  await expect(file.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
  await file.getByRole('button', { name: 'Close passenger file' }).click();
  await expect(file).toHaveCount(0);
});

test('filtered pagination preserves search and changes both list and address', async ({ page }) => {
  await page.goto('/page/1?search=Rick');
  await expect(page.getByRole('button', { name: 'Inspect Rick Sanchez' })).toBeVisible();
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.getByRole('button', { name: 'Inspect Space Rick' })).toBeVisible();
  await expect(page).toHaveURL(/\/page\/2\?search=Rick$/u);
  await expect(page.getByRole('button', { name: 'Page 2' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.getByRole('searchbox').fill('Morty');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Inspect Morty Smith' })).toBeVisible();
  await expect(page).toHaveURL(/\/page\/1\?search=Morty$/u);
});

test('a nested unknown path and its reload show the same 404 page', async ({ page }) => {
  await page.goto('/page/1/not-a-route');
  await expect(
    page.getByRole('heading', { name: 'This dimension no longer exists.' }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'This dimension no longer exists.' }),
  ).toBeVisible();
});
