export type OrderLine = {
  productId: string;
  name: string;
  unitCents: number;
  quantity: number;
};

export type QuantityUpdate = (quantity: number) => number;
