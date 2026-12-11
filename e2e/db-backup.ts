import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { connectDb } from './db';

/**
 * Дампит все таблицы публичной схемы (projects, skills, users, wishes)
 * в JSON-файл. Используется как globalSetup для Playwright: бэкап
 * создаётся до начала тестов, чтобы можно было восстановить БД.
 */
export async function backupDatabase(): Promise<void> {
  const client = await connectDb();

  const tablesResult = await client.query(
    `SELECT table_name
     FROM information_schema.tables
     WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`,
  );

  const backup: Record<string, unknown[]> = {};

  for (const row of tablesResult.rows) {
    const result = await client.query(
      `SELECT * FROM "${row.table_name}"`,
    );
    backup[row.table_name] = result.rows;
  }

  await client.end();

  const outDir = join(process.cwd(), 'e2e', 'backups');
  mkdirSync(outDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outFile = join(outDir, `db-backup-${timestamp}.json`);
  writeFileSync(outFile, JSON.stringify(backup, null, 2), 'utf8');

  console.log(`DB backup written to ${outFile}`);
}
