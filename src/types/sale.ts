export const paymentMethods = ['Cash', 'ATM'] as const;
export type PaymentMethod = typeof paymentMethods[number];

export const paymentLabels: Record<PaymentMethod, string> = {
  Cash: 'Numerário',
  ATM: 'Multibanco',
};
