export const paymentMethods = ['Cash', 'ATM'] as const;
export type PaymentMethod = typeof paymentMethods[number];

export type SaleSummary = {
  id: string;
  timestampMs: number;
  method: PaymentMethod;
  totalCents: number;
  deletedAt: number | null;
};

export const paymentLabels: Record<PaymentMethod, string> = {
  Cash: 'Numerário',
  ATM: 'Multibanco',
};
