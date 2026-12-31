export function formatEuros(cents: number) {
  const absoluteCents = Math.abs(cents);
  const remainder = absoluteCents % 100;
  const wholeEuros = (absoluteCents - remainder) / 100;
  const sign = cents < 0 ? '-' : '';

  return `${sign}€${wholeEuros}.${String(remainder).padStart(2, '0')}`;
}

export function parseEuroCents(text: string): number | null {
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(text.trim());
  if (!match) return null;

  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : null;
}
