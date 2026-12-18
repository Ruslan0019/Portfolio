import { test, expect } from '@playwright/test';
import { findAllWishes, findWishById, resetDb, seedWish } from './db';

test.beforeEach(async () => {
  await resetDb();
});

test('empty database shows the empty state', async ({ page }) => {
  await page.goto('/wishes');
  await expect(page.getByTestId('wish-empty')).toBeVisible();
  await expect(page.getByText('No wishes yet')).toBeVisible();
});

test('creates a wish through the form and stores it in the database', async ({ page }) => {
  await page.goto('/wishes');

  await page.getByTestId('wish-form-title').fill('PlayStation 5');
  await page.getByTestId('wish-form-url').fill('playstation.com');
  await page.getByTestId('wish-form-price').fill('1999');
  await page.getByTestId('wish-form-priority').selectOption('5');
  await page.getByTestId('wish-form-note').fill('Best console');
  await page.getByTestId('wish-form-submit').click();

  // Success toast
  await expect(page.getByText('Added to your wishlist')).toBeVisible();

  // New card appears in the list
  const item = page
    .locator('[data-testid^="wish-item-"]')
    .filter({ hasText: 'PlayStation 5' });
  await expect(item).toBeVisible();

  // Verify the row was actually created in the database
  const rows = await findAllWishes();
  expect(rows).toHaveLength(1);
  expect(rows[0].title).toBe('PlayStation 5');
  expect(rows[0].url).toBe('https://playstation.com');
  expect(rows[0].priceCents).toBe(1999 * 100);
  expect(rows[0].priority).toBe(5);
  expect(rows[0].status).toBe('wanted');
  expect(rows[0].note).toBe('Best console');
});

test('toggles wish status from the card button', async ({ page }) => {
  const wish = await seedWish({ title: 'Item A', status: 'wanted' });

  await page.goto('/wishes');

  const item = page.locator(`[data-testid="wish-item-${wish.id}"]`);
  await expect(item).toBeVisible();

  await item.getByTestId(`wish-item-${wish.id}-status`).click();

  await expect(page.getByText('Marked as bought')).toBeVisible();

  // Badge becomes "Bought"
  await expect(item.getByText('Bought')).toBeVisible();

  // Status changed in the database
  const row = await findWishById(wish.id);
  expect(row?.status).toBe('bought');
});

test('edits a note through the inline form', async ({ page }) => {
  const wish = await seedWish({ title: 'Edit me', note: 'old note' });

  await page.goto('/wishes');

  const item = page.locator(`[data-testid="wish-item-${wish.id}"]`);
  await expect(item).toBeVisible();

  await item.getByTestId(`wish-item-${wish.id}-edit`).click();

  // In edit mode the card no longer has a data-testid, so find the compact
  // form by its "Save" button.
  const editForm = page
    .locator('form')
    .filter({ has: page.getByRole('button', { name: 'Save' }) });
  await editForm.getByTestId('wish-form-note').fill('new note');
  await editForm.getByTestId('wish-form-submit').click();

  await expect(page.getByText('Wish updated')).toBeVisible();

  // Card is back with the updated note
  const updatedItem = page.locator(`[data-testid="wish-item-${wish.id}"]`);
  await expect(updatedItem.getByText('new note')).toBeVisible();

  // Note updated in the database
  const row = await findWishById(wish.id);
  expect(row?.note).toBe('new note');
});

test('deletes a wish with confirmation', async ({ page }) => {
  const wish = await seedWish({ title: 'Doomed' });

  await page.goto('/wishes');

  const item = page.locator(`[data-testid="wish-item-${wish.id}"]`);
  await expect(item).toBeVisible();

  await item.getByTestId(`wish-item-${wish.id}-delete`).click();
  await item.getByTestId(`wish-item-${wish.id}-delete-confirm`).click();

  await expect(page.getByText('Wish deleted')).toBeVisible();
  await expect(item).toHaveCount(0);

  // Row removed from the database
  const rows = await findAllWishes();
  expect(rows.find((r) => r.id === wish.id)).toBeUndefined();
});
