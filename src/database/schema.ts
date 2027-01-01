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
      CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY,
        timestamp_ms INTEGER NOT NULL CHECK (typeof(timestamp_ms) = 'integer' AND timestamp_ms >= 0),
        method TEXT NOT NULL CHECK (method IN ('Cash', 'ATM')),
        total_cents INTEGER NOT NULL CHECK (
          typeof(total_cents) = 'integer' AND total_cents BETWEEN 0 AND 9007199254740991
        )
      );
      CREATE TABLE IF NOT EXISTS sale_lines (
        sale_id INTEGER NOT NULL REFERENCES sales(id),
        product_id TEXT NOT NULL,
        name TEXT NOT NULL CHECK (length(trim(name)) > 0),
        unit_cents INTEGER NOT NULL CHECK (
          typeof(unit_cents) = 'integer' AND unit_cents BETWEEN 0 AND 9007199254740991
        ),
        quantity INTEGER NOT NULL CHECK (
          typeof(quantity) = 'integer' AND quantity BETWEEN 1 AND 9007199254740991
        ),
        PRIMARY KEY (sale_id, product_id)
      );
      CREATE INDEX IF NOT EXISTS sales_by_timestamp ON sales(timestamp_ms);
    `);
    const saleColumns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(sales)');
    if (!saleColumns.some(({ name }) => name === 'deleted_at')) {
      await db.execAsync('ALTER TABLE sales ADD COLUMN deleted_at INTEGER');
    }
  });
}
