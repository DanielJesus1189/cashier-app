export type LocalDay = { startMs: number; endMs: number };

export function getLocalDay(now = new Date()): LocalDay {
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();

  return {
    startMs: new Date(year, month, date).getTime(),
    endMs: new Date(year, month, date + 1).getTime(),
  };
}
