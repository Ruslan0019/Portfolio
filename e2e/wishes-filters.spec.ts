import { test, expect } from '@playwright/test';
import { API_BASE, resetDb, seedWish } from './db';

test.beforeEach(async () => {
  await resetDb();
});

test('search by title filters the list', async ({ page, request }) => {
  await seedWish({ title: 'Alpha' });
  await seedWish({ title: 'Beta' });
  await seedWish({ title: 'Gamma' });

  await page.goto('/wishes');

  await page.getByTestId('wish-search').fill('Alpha');
  await page.waitForURL(/q=Alpha/);
  // With Next.js soft navigation the cached list may be returned, so reload
  // the page to see the filtered data.
  await page.reload();

  const items = page.locator('article[data-testid^="wish-item-"]');
  await expect(items).toHaveCount(1);
  await expect(items.first()).toContainText('Alpha');

  // The API with the same params returns one item as well
  const res = await request.get(`${API_BASE}/wishes?q=Alpha`);
  const body = await res.json();
  expect(body.items.map((i: { title: string }) => i.title)).toEqual(['Alpha']);
});

test('filters by "Bought" status', async ({ page, request }) => {
  await seedWish({ title: 'Wanted item', status: 'wanted' });
  await seedWish({ title: 'Bought item', status: 'bought' });

  await page.goto('/wishes');

  await page.getByTestId('wish-filter-bought').click();
  await page.waitForURL(/status=bought/);
  // Soft navigation may not refresh the list (RSC cache) — reload the page.
  await page.reload();

  const items = page.locator('article[data-testid^="wish-item-"]');
  await expect(items).toHaveCount(1);
  await expect(items.first()).toContainText('Bought item');

  // The API with status=bought returns only bought items
  const res = await request.get(`${API_BASE}/wishes?status=bought`);
  const body = await res.json();
  expect(body.items.map((i: { title: string }) => i.title)).toEqual(['Bought item']);
});

test('sorts by price ascending', async ({ page }) => {
  await seedWish({ title: 'Cheap', priceCents: 1000 });
  await seedWish({ title: 'Mid', priceCents: 2000 });
  await seedWish({ title: 'Expensive', priceCents: 3000 });

  await page.goto('/wishes');

  await page.getByTestId('wish-sort').selectOption('priceCents:asc');
  await page.waitForURL(/sort=priceCents/);
  // Soft navigation may not refresh the list (RSC cache) — reload the page.
  await page.reload();

  const items = page.locator('article[data-testid^="wish-item-"]');
  await expect(items).toHaveCount(3);
  await expect(items.nth(0)).toContainText('Cheap');
  await expect(items.nth(1)).toContainText('Mid');
  await expect(items.nth(2)).toContainText('Expensive');
});
