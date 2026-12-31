import type { SQLiteDatabase } from 'expo-sqlite';

export async function initializeSchema(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA foreign_keys = ON');
  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL CHECK (length(trim(name)) > 0)
      );
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY,
        category_id INTEGER NOT NULL REFERENCES categories(id),
        name TEXT NOT NULL CHECK (length(trim(name)) > 0),
        unit_cents INTEGER NOT NULL CHECK (
          typeof(unit_cents) = 'integer' AND unit_cents BETWEEN 0 AND 9007199254740991
        )
      );
      CREATE INDEX IF NOT EXISTS products_by_category ON products(category_id);
    `);
  });
}
