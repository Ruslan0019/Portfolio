import { Client } from 'pg';

/** База тестовых данных (та же, что использует NestJS бэкенд). */
export const API_BASE =
  process.env.E2E_API_BASE_URL ?? 'http://localhost:3002/api';

export interface WishRecord {
  id: number;
  title: string;
  url: string | null;
  priceCents: number | null;
  currency: string;
  priority: number | null;
  status: string;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SeedWishInput {
  title: string;
  url?: string | null;
  priceCents?: number | null;
  priority?: number | null;
  status?: 'wanted' | 'bought';
  note?: string | null;
}

let client: Client | null = null;

export async function connectDb(): Promise<Client> {
  if (!client) {
    client = new Client({
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      user: process.env.DB_USER ?? 'portfolio_db',
      password: process.env.DB_PASSWORD ?? '123456789',
      database: process.env.DB_NAME ?? 'portfolio_db',
    });
    await client.connect();
  }
  return client;
}

/** Очищает таблицу wishes — каждый тест начинается с чистой БД. */
export async function resetDb(): Promise<void> {
  const c = await connectDb();
  await c.query('DELETE FROM wishes');
}

export async function seedWish(input: SeedWishInput): Promise<WishRecord> {
  const c = await connectDb();
  const result = await c.query(
    `INSERT INTO wishes (title, url, "priceCents", priority, status, note)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, title, url, "priceCents", currency, priority, status, note, "createdAt", "updatedAt"`,
    [
      input.title,
      input.url ?? null,
      input.priceCents ?? null,
      input.priority ?? null,
      input.status ?? 'wanted',
      input.note ?? null,
    ],
  );
  return result.rows[0] as WishRecord;
}

export async function findWishById(id: number): Promise<WishRecord | undefined> {
  const c = await connectDb();
  const result = await c.query(
    `SELECT id, title, url, "priceCents", currency, priority, status, note, "createdAt", "updatedAt"
     FROM wishes WHERE id = $1`,
    [id],
  );
  return result.rows[0] as WishRecord | undefined;
}

export async function findAllWishes(): Promise<WishRecord[]> {
  const c = await connectDb();
  const result = await c.query(
    `SELECT id, title, url, "priceCents", currency, priority, status, note, "createdAt", "updatedAt"
     FROM wishes`,
  );
  return result.rows as WishRecord[];
}
