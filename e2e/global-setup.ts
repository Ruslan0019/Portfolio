import { backupDatabase } from './db-backup';

export default async function globalSetup() {
  await backupDatabase();
}
