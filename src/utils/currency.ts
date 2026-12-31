export function formatEuros(cents: number) {
  return `€${(cents / 100).toFixed(2)}`;
}
