import type { OrderLine, QuantityUpdate } from '../../types/order';
import type { Product } from '../../types/product';

const doubleTapWindow = 300;

type OrderState = {
  lines: OrderLine[];
  quantityProduct: Product | null;
  lastTap: { productId: string; time: number; previousLines: OrderLine[] } | null;
};

type OrderAction =
  | { type: 'tap'; product: Product; time: number }
  | { type: 'openQuantity'; product: Product }
  | { type: 'cancelQuantity' }
  | { type: 'addQuantity'; quantity: number }
  | { type: 'changeQuantity'; productId: string; update: QuantityUpdate }
  | { type: 'endTap' }
  | { type: 'clear' };

export const initialOrder: OrderState = { lines: [], quantityProduct: null, lastTap: null };

export function orderReducer(state: OrderState, action: OrderAction): OrderState {
  const { lines, lastTap, quantityProduct } = state;

  switch (action.type) {
    case 'tap': {
      if (quantityProduct) return state;

      const { product, time } = action;
      if (lastTap?.productId === product.id && time - lastTap.time < doubleTapWindow) {
        return { lines: lastTap.previousLines, quantityProduct: product, lastTap: null };
      }

      return {
        lines: addProduct(lines, product, 1),
        quantityProduct: null,
        lastTap: { productId: product.id, time, previousLines: lines },
      };
    }
    case 'openQuantity':
      return { lines, quantityProduct: action.product, lastTap: null };
    case 'cancelQuantity':
      return { lines, quantityProduct: null, lastTap: null };
    case 'addQuantity':
      if (!quantityProduct) return state;
      return { lines: addProduct(lines, quantityProduct, action.quantity), quantityProduct: null, lastTap: null };
    case 'changeQuantity': {
      const line = lines.find((item) => item.productId === action.productId);
      if (!line) return state;
      return { ...state, lines: updateOrderQuantity(lines, line, action.update(line.quantity)), lastTap: null };
    }
    case 'endTap':
      return lastTap ? { ...state, lastTap: null } : state;
    case 'clear':
      return initialOrder;
  }
}

function addProduct(lines: OrderLine[], product: Product, quantity: number) {
  const line = lines.find((item) => item.productId === product.id) ?? {
    productId: product.id,
    name: product.name,
    unitCents: product.unitCents,
    quantity: 0,
  };
  return updateOrderQuantity(lines, line, line.quantity + quantity);
}

export function parseQuantity(text: string) {
  const value = Number(text);
  return /^\d+$/.test(text.trim()) && Number.isSafeInteger(value) && value > 0 ? value : null;
}

export function getOrderTotals(lines: OrderLine[]) {
  let itemCount = 0;
  let totalCents = 0;

  for (const line of lines) {
    itemCount += line.quantity;
    totalCents += line.unitCents * line.quantity;
  }

  return { itemCount, totalCents };
}

export function updateOrderQuantity(lines: OrderLine[], line: OrderLine, quantity: number) {
  if (quantity === 0) return lines.filter((item) => item.productId !== line.productId);
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity === line.quantity) return lines;

  const updatedLine = { ...line, quantity };
  const updatedLines = line.quantity === 0
    ? [...lines, updatedLine]
    : lines.map((item) => item.productId === line.productId ? updatedLine : item);
  const { itemCount, totalCents } = getOrderTotals(updatedLines);

  if (!Number.isSafeInteger(itemCount) || !Number.isSafeInteger(totalCents)) return lines;
  return updatedLines;
}
