function formatEuroAmount(cents: number | bigint, groupThousands: boolean) {
  const amount = BigInt(cents);
  const absoluteCents = amount < 0n ? -amount : amount;
  const remainder = absoluteCents % 100n;
  const wholeEuros = (absoluteCents / 100n).toString();
  const sign = amount < 0n ? '-' : '';

  // Group the exact digits because Android Hermes cannot format BigInt with Intl.
  const whole = groupThousands && wholeEuros.length > 4
    ? wholeEuros.replace(/\B(?=(\d{3})+$)/g, '\u00a0')
    : wholeEuros;
  return `${sign}${whole},${String(remainder).padStart(2, '0')}`;
}

export function formatEuros(cents: number | bigint) {
  return `${formatEuroAmount(cents, true)}\u00a0€`;
}

export function formatEuroInput(cents: number) {
  return formatEuroAmount(cents, false);
}

export function parseEuroCents(text: string): number | null {
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(text.trim());
  if (!match) return null;

  const cents = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : null;
}
