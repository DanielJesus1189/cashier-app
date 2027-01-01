import type { Category } from '../types/category';
import { getDatabase, runDatabaseOperation } from './index';

export async function listCategories() {
  const db = await getDatabase();
  return db.getAllAsync<Category>('SELECT CAST(id AS TEXT) AS id, name FROM categories ORDER BY categories.id');
}

export async function saveCategory(name: string, id?: string): Promise<Category> {
  const cleanName = name.trim();
  if (!cleanName) throw new Error('Introduza o nome da categoria.');

  return runDatabaseOperation(async (db) => {
    if (id === undefined) {
      const result = await db.runAsync('INSERT INTO categories (name) VALUES (?)', cleanName);
      return { id: String(result.lastInsertRowId), name: cleanName };
    }

    const result = await db.runAsync('UPDATE categories SET name = ? WHERE id = ?', cleanName, id);
    if (result.changes !== 1) throw new Error('Categoria não encontrada.');
    return { id, name: cleanName };
  });
}
