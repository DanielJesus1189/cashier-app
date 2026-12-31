export const paymentMethods = ['Cash', 'ATM'] as const;
export type PaymentMethod = typeof paymentMethods[number];
