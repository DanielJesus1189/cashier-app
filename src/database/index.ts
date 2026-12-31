import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { initializeSchema } from './schema';

let opening: Promise<SQLiteDatabase> | undefined;
let pendingWrite = Promise.resolve();

async function openCatalogDatabase() {
  const db = await openDatabaseAsync('cashier.db');
  try {
    await initializeSchema(db);
    return db;
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
}

export function getDatabase() {
  opening ??= openCatalogDatabase().catch((error: unknown) => {
    opening = undefined;
    throw error;
  });
  return opening;
}

export function writeToDatabase<T>(write: (db: SQLiteDatabase) => Promise<T>) {
  const result = pendingWrite.then(async () => write(await getDatabase()));
  pendingWrite = result.then(() => undefined, () => undefined);
  return result;
}
