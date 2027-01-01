import type { Product } from '../types/product';
import { getDatabase, runDatabaseOperation } from './index';

export async function listProducts() {
  const db = await getDatabase();
  return db.getAllAsync<Product>(`
    SELECT CAST(id AS TEXT) AS id, CAST(category_id AS TEXT) AS categoryId, name, unit_cents AS unitCents
    FROM products ORDER BY category_id, products.id
  `);
}

export async function saveProduct(product: Omit<Product, 'id'>, id?: string): Promise<Product> {
  const name = product.name.trim();
  const { unitCents, categoryId } = product;
  if (!name) throw new Error('Introduza o nome do produto.');
  if (!Number.isSafeInteger(unitCents) || unitCents < 0) throw new Error('Introduza um preço válido.');

  return runDatabaseOperation(async (db) => {
    if (id === undefined) {
      const result = await db.runAsync(
        'INSERT INTO products (name, unit_cents, category_id) VALUES (?, ?, ?)',
        name, unitCents, categoryId,
      );
      return { id: String(result.lastInsertRowId), name, unitCents, categoryId };
    }

    const result = await db.runAsync(
      'UPDATE products SET name = ?, unit_cents = ?, category_id = ? WHERE id = ?',
      name, unitCents, categoryId, id,
    );
    if (result.changes !== 1) throw new Error('Produto não encontrado.');
    return { id, name, unitCents, categoryId };
  });
}
