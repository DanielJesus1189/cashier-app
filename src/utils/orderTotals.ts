import type { OrderLine } from '../types/order';

export function getOrderTotals(lines: OrderLine[]) {
  let itemCount = 0;
  let totalCents = 0;

  for (const line of lines) {
    itemCount += line.quantity;
    totalCents += line.unitCents * line.quantity;
  }

  return { itemCount, totalCents };
}
