import { useEffect, useState } from 'react';
import { listCategories, saveCategory } from '../../database/categories';
import { listProducts, saveProduct } from '../../database/products';
import type { Category } from '../../types/category';
import type { Product } from '../../types/product';

type Catalog = { categories: Category[]; products: Product[] };

function replaceRecord<T extends { id: string }>(records: T[], record: T) {
  return records.some((item) => item.id === record.id)
    ? records.map((item) => item.id === record.id ? record : item)
    : [...records, record];
}

export default function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([listCategories(), listProducts()]).then(
      ([categories, products]) => { if (active) setCatalog({ categories, products }); },
      () => { if (active) setLoadFailed(true); },
    );
    return () => { active = false; };
  }, [attempt]);

  async function updateCategory(name: string, id?: string) {
    const category = await saveCategory(name, id);
    setCatalog((current) => current && {
      ...current,
      categories: replaceRecord(current.categories, category),
    });
  }

  async function updateProduct(product: Omit<Product, 'id'>, id?: string) {
    const saved = await saveProduct(product, id);
    setCatalog((current) => current && {
      ...current,
      products: replaceRecord(current.products, saved).sort((a, b) =>
        Number(a.categoryId) - Number(b.categoryId) || Number(a.id) - Number(b.id)),
    });
  }

  function retry() {
    setLoadFailed(false);
    setAttempt((current) => current + 1);
  }

  return { catalog, loadFailed, retry, updateCategory, updateProduct };
}
