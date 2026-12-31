import type { OrderLine } from '../types/order';
import type { PaymentMethod } from '../types/sale';
import { getOrderTotals } from '../utils/orderTotals';
import { writeToDatabase } from './index';

export async function recordSale(method: PaymentMethod, timestampMs: number, lines: OrderLine[]) {
  if (lines.length === 0) throw new Error('Cannot save an empty order.');
  const { totalCents } = getOrderTotals(lines);
  if (!Number.isSafeInteger(totalCents) || totalCents < 0) throw new Error('Invalid sale total.');

  await writeToDatabase(async (db) => {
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
