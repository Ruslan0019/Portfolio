import { test, expect } from '@playwright/test';
import { findAllWishes, findWishById, resetDb, seedWish } from './db';

test.beforeEach(async () => {
  await resetDb();
});

test('пустая база показывает пустой штурм', async ({ page }) => {
  await page.goto('/wishes');
  await expect(page.getByTestId('wish-empty')).toBeVisible();
  await expect(page.getByText('Пока желаний нет')).toBeVisible();
});

test('создание хотелки через форму и проверка в БД', async ({ page }) => {
  await page.goto('/wishes');

  await page.getByTestId('wish-form-title').fill('PlayStation 5');
  await page.getByTestId('wish-form-url').fill('playstation.com');
  await page.getByTestId('wish-form-price').fill('1999');
  await page.getByTestId('wish-form-priority').selectOption('5');
  await page.getByTestId('wish-form-note').fill('Best console');
  await page.getByTestId('wish-form-submit').click();

  // Тост об успехе
  await expect(page.getByText('Добавлено в вишлист')).toBeVisible();

  // Новая карточка появилась в списке
  const item = page
    .locator('[data-testid^="wish-item-"]')
    .filter({ hasText: 'PlayStation 5' });
  await expect(item).toBeVisible();

  // Проверяем, что запись реально создана в базе
  const rows = await findAllWishes();
  expect(rows).toHaveLength(1);
  expect(rows[0].title).toBe('PlayStation 5');
  expect(rows[0].url).toBe('https://playstation.com');
  expect(rows[0].priceCents).toBe(1999 * 100);
  expect(rows[0].priority).toBe(5);
  expect(rows[0].status).toBe('wanted');
  expect(rows[0].note).toBe('Best console');
});

test('переключение статуса хотелки через кнопку', async ({ page }) => {
  const wish = await seedWish({ title: 'Item A', status: 'wanted' });

  await page.goto('/wishes');

  const item = page.locator(`[data-testid="wish-item-${wish.id}"]`);
  await expect(item).toBeVisible();

  // Кнопка для wanted: "Куплено"
  await item.getByTestId(`wish-item-${wish.id}-status`).click();

  await expect(page.getByText('Отмечено как купленное')).toBeVisible();

  // Бейдж стал "Куплено"
  await expect(item.getByText('Куплено')).toBeVisible();

  // В БД статус изменился
  const row = await findWishById(wish.id);
  expect(row?.status).toBe('bought');
});

test('редактирование заметки через инлайн-форму', async ({ page }) => {
  const wish = await seedWish({ title: 'Edit me', note: 'old note' });

  await page.goto('/wishes');

  const item = page.locator(`[data-testid="wish-item-${wish.id}"]`);
  await expect(item).toBeVisible();

  await item.getByTestId(`wish-item-${wish.id}-edit`).click();

  // В режиме редактирования карточка перестаёт иметь data-testid,
  // поэтому компактную форму ищем по кнопке "Сохранить".
  const editForm = page
    .locator('form')
    .filter({ has: page.getByRole('button', { name: 'Сохранить' }) });
  await editForm.getByTestId('wish-form-note').fill('new note');
  await editForm.getByTestId('wish-form-submit').click();

  await expect(page.getByText('Хотелка обновлена')).toBeVisible();

  // Карточка снова появилась с обновлённой заметкой
  const updatedItem = page.locator(`[data-testid="wish-item-${wish.id}"]`);
  await expect(updatedItem.getByText('new note')).toBeVisible();

  // В БД заметка обновлена
  const row = await findWishById(wish.id);
  expect(row?.note).toBe('new note');
});

test('удаление хотелки с подтверждением', async ({ page }) => {
  const wish = await seedWish({ title: 'Doomed' });

  await page.goto('/wishes');

  const item = page.locator(`[data-testid="wish-item-${wish.id}"]`);
  await expect(item).toBeVisible();

  await item.getByTestId(`wish-item-${wish.id}-delete`).click();
  await item.getByTestId(`wish-item-${wish.id}-delete-confirm`).click();

  await expect(page.getByText('Хотелка удалена')).toBeVisible();
  await expect(item).toHaveCount(0);

  // В БД запись удалена
  const rows = await findAllWishes();
  expect(rows.find((r) => r.id === wish.id)).toBeUndefined();
});
