export function formatEuros(cents: number | bigint) {
  const amount = BigInt(cents);
  const absoluteCents = amount < 0n ? -amount : amount;
  const remainder = absoluteCents % 100n;
  const wholeEuros = absoluteCents / 100n;
  const sign = amount < 0n ? '-' : '';

  return `${sign}€${wholeEuros}.${String(remainder).padStart(2, '0')}`;
}

export function parseEuroCents(text: string): number | null {
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(text.trim());
  if (!match) return null;

  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : null;
}
