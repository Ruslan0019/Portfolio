import { test, expect } from '@playwright/test';
import { API_BASE, findAllWishes, resetDb, seedWish } from './db';

test.beforeEach(async () => {
  await resetDb();
});

test('пустое название блокируется клиентской валидацией', async ({ page }) => {
  await page.goto('/wishes');

  await page.getByTestId('wish-form-submit').click();

  await expect(page.getByText('Введите название')).toBeVisible();
  // Запись в БД не должна появиться
  expect(await findAllWishes()).toHaveLength(0);
});

test('название длиннее 120 символов блокируется клиентской валидацией', async ({ page }) => {
  await page.goto('/wishes');

  await page.getByTestId('wish-form-title').fill('a'.repeat(121));
  await page.getByTestId('wish-form-submit').click();

  await expect(page.getByText('Максимум 120 символов')).toBeVisible();
  expect(await findAllWishes()).toHaveLength(0);
});

test('некорректная ссылка блокируется клиентской валидацией', async ({ page }) => {
  await page.goto('/wishes');

  await page.getByTestId('wish-form-title').fill('Товар');
  await page.getByTestId('wish-form-url').fill('not a url');
  await page.getByTestId('wish-form-submit').click();

  await expect(page.getByText('Некорректная ссылка')).toBeVisible();
  expect(await findAllWishes()).toHaveLength(0);
});

test('отрицательная цена блокируется клиентской валидацией', async ({ page }) => {
  await page.goto('/wishes');

  await page.getByTestId('wish-form-title').fill('Товар');
  await page.getByTestId('wish-form-price').fill('-5');
  await page.getByTestId('wish-form-submit').click();

  await expect(page.getByText('Введите корректную цену')).toBeVisible();
  expect(await findAllWishes()).toHaveLength(0);
});

// --- Серверная валидация (проверяем API напрямую, минуя UI) ---

test('сервер отклоняет пустой payload при создании (400)', async ({ request }) => {
  const res = await request.post(`${API_BASE}/wishes`, { data: {} });
  expect(res.status()).toBe(400);
});

test('сервер отклоняет title длиннее 120 символов (400)', async ({ request }) => {
  const res = await request.post(`${API_BASE}/wishes`, { data: { title: 'a'.repeat(121) } });
  expect(res.status()).toBe(400);
});

test('сервер отклоняет отрицательную цену (400)', async ({ request }) => {
  const res = await request.post(`${API_BASE}/wishes`, { data: { title: 'X', priceCents: -1 } });
  expect(res.status()).toBe(400);
});

test('сервер отклоняет недопустимый статус при PATCH (400)', async ({ request }) => {
  const wish = await seedWish({ title: 'Item' });
  const res = await request.patch(`${API_BASE}/wishes/${wish.id}`, {
    data: { status: 'unknown' },
  });
  expect(res.status()).toBe(400);
});
