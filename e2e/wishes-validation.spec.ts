import { test, expect } from '@playwright/test';
import { API_BASE, findAllWishes, resetDb, seedWish } from './db';

test.beforeEach(async () => {
  await resetDb();
});

test('empty title is blocked by client validation', async ({ page }) => {
  await page.goto('/wishes');

  await page.getByTestId('wish-form-submit').click();

  await expect(page.getByText('Enter a title')).toBeVisible();
  // No database row should be created
  expect(await findAllWishes()).toHaveLength(0);
});

test('title longer than 120 characters is blocked by client validation', async ({ page }) => {
  await page.goto('/wishes');

  await page.getByTestId('wish-form-title').fill('a'.repeat(121));
  await page.getByTestId('wish-form-submit').click();

  await expect(page.getByText('Maximum 120 characters')).toBeVisible();
  expect(await findAllWishes()).toHaveLength(0);
});

test('invalid link is blocked by client validation', async ({ page }) => {
  await page.goto('/wishes');

  await page.getByTestId('wish-form-title').fill('Item');
  await page.getByTestId('wish-form-url').fill('not a url');
  await page.getByTestId('wish-form-submit').click();

  await expect(page.getByText('Invalid link')).toBeVisible();
  expect(await findAllWishes()).toHaveLength(0);
});

test('negative price is blocked by client validation', async ({ page }) => {
  await page.goto('/wishes');

  await page.getByTestId('wish-form-title').fill('Item');
  await page.getByTestId('wish-form-price').fill('-5');
  await page.getByTestId('wish-form-submit').click();

  await expect(page.getByText('Enter a valid price')).toBeVisible();
  expect(await findAllWishes()).toHaveLength(0);
});

// --- Server validation (tested against the API directly, bypassing the UI) ---

test('server rejects an empty payload on create (400)', async ({ request }) => {
  const res = await request.post(`${API_BASE}/wishes`, { data: {} });
  expect(res.status()).toBe(400);
});

test('server rejects a title longer than 120 characters (400)', async ({ request }) => {
  const res = await request.post(`${API_BASE}/wishes`, { data: { title: 'a'.repeat(121) } });
  expect(res.status()).toBe(400);
});

test('server rejects a negative price (400)', async ({ request }) => {
  const res = await request.post(`${API_BASE}/wishes`, { data: { title: 'X', priceCents: -1 } });
  expect(res.status()).toBe(400);
});

test('server rejects an invalid status on PATCH (400)', async ({ request }) => {
  const wish = await seedWish({ title: 'Item' });
  const res = await request.patch(`${API_BASE}/wishes/${wish.id}`, {
    data: { status: 'unknown' },
  });
  expect(res.status()).toBe(400);
});
