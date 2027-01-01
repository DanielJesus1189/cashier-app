import type { OrderLine } from '../types/order';
import type { PaymentMethod, SaleSummary } from '../types/sale';
import { getOrderTotals } from '../utils/orderTotals';
import type { LocalDay } from '../utils/date';
import { runDatabaseOperation } from './index';

export async function recordSale(method: PaymentMethod, timestampMs: number, lines: OrderLine[]) {
  if (lines.length === 0) throw new Error('Não é possível registar um pedido sem artigos.');
  const { totalCents } = getOrderTotals(lines);
  if (!Number.isSafeInteger(totalCents) || totalCents < 0) throw new Error('Total da venda inválido.');

  await runDatabaseOperation(async (db) => {
    await db.withTransactionAsync(async () => {
      const sale = await db.runAsync(
        'INSERT INTO sales (timestamp_ms, method, total_cents) VALUES (?, ?, ?)',
        timestampMs, method, totalCents,
      );
      for (const line of lines) {
        await db.runAsync(
          'INSERT INTO sale_lines (sale_id, product_id, name, unit_cents, quantity) VALUES (?, ?, ?, ?, ?)',
          sale.lastInsertRowId, line.productId, line.name, line.unitCents, line.quantity,
        );
      }
    });
  });
}

export function readSalesHistory() {
  return runDatabaseOperation((db) => db.getAllAsync<SaleSummary>(`
    SELECT CAST(id AS TEXT) AS id, timestamp_ms AS timestampMs, method,
      total_cents AS totalCents, deleted_at AS deletedAt
    FROM sales
    ORDER BY timestamp_ms DESC, sales.id DESC
  `));
}

export function readSaleLines(saleId: string) {
  return runDatabaseOperation((db) => db.getAllAsync<OrderLine>(`
    SELECT product_id AS productId, name, unit_cents AS unitCents, quantity
    FROM sale_lines
    WHERE sale_id = ?
    ORDER BY rowid
  `, saleId));
}

export async function softDeleteSale(saleId: string) {
  return runDatabaseOperation(async (db) => {
    const deletedAt = Date.now();
    const result = await db.runAsync(
      'UPDATE sales SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL',
      deletedAt, saleId,
    );
    if (result.changes !== 1) throw new Error('O pedido já não está ativo.');
    return deletedAt;
  });
}

type SaleRow = {
  saleId: string;
  method: PaymentMethod;
  totalCents: number;
} & (
  | { productId: null; name: null; quantity: null; unitCents: null }
  | { productId: string; name: string; quantity: number; unitCents: number }
);

type ProductStatistics = { productId: string; name: string; units: bigint; revenueCents: bigint };

export async function readDailyStatistics(day: LocalDay) {
  const rows = await runDatabaseOperation((db) => db.getAllAsync<SaleRow>(`
    SELECT CAST(sales.id AS TEXT) AS saleId, sales.method, sales.total_cents AS totalCents,
      sale_lines.product_id AS productId, sale_lines.name, sale_lines.quantity,
      sale_lines.unit_cents AS unitCents
    FROM sales
    LEFT JOIN sale_lines ON sale_lines.sale_id = sales.id
    WHERE sales.timestamp_ms >= ? AND sales.timestamp_ms < ? AND sales.deleted_at IS NULL
    ORDER BY sales.timestamp_ms, sales.id
  `, day.startMs, day.endMs));

  const payments: Record<PaymentMethod, bigint> = { Cash: 0n, ATM: 0n };
  const byProduct = new Map<string, ProductStatistics>();
  let previousSaleId: string | undefined;

  for (const row of rows) {
    if (row.saleId !== previousSaleId) {
      payments[row.method] += BigInt(row.totalCents);
      previousSaleId = row.saleId;
    }

    if (row.productId !== null) {
      const previous = byProduct.get(row.productId);
      const units = BigInt(row.quantity);
      byProduct.set(row.productId, {
        productId: row.productId,
        name: row.name,
        units: (previous?.units ?? 0n) + units,
        revenueCents: (previous?.revenueCents ?? 0n) + units * BigInt(row.unitCents),
      });
    }
  }

  return {
    payments,
    totalCents: payments.Cash + payments.ATM,
    products: [...byProduct.values()].sort((a, b) => a.name.localeCompare(b.name, 'pt-PT')),
  };
}
