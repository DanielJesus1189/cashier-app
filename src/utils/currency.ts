export function formatEuros(cents: number) {
  const absoluteCents = Math.abs(cents);
  const remainder = absoluteCents % 100;
  const wholeEuros = (absoluteCents - remainder) / 100;
  const sign = cents < 0 ? '-' : '';

  return `${sign}€${wholeEuros}.${String(remainder).padStart(2, '0')}`;
}
