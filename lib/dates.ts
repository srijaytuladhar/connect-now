const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const pad = (value: number) => String(value).padStart(2, '0');

/** Uses the local calendar day, so the date never shifts with the time zone. */
export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && toIsoDate(parseIsoDate(value)) === value;
}

export function formatDate(iso: string): string {
  const date = parseIsoDate(iso);
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function formatMonthYear(iso: string): string {
  const date = parseIsoDate(iso);
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDateRange(startDate: string, endDate: string | null, current: boolean): string {
  const end = current || !endDate ? 'Present' : formatMonthYear(endDate);
  return `${formatMonthYear(startDate)} – ${end}`;
}

interface Dated {
  startDate: string;
  endDate: string | null;
  current: boolean;
}

/** Current entries first, then by latest end date, then latest start date. */
export function sortNewestFirst<T extends Dated>(entries: readonly T[]): T[] {
  const endKey = (entry: Dated) => (entry.current || !entry.endDate ? '9999-99-99' : entry.endDate);
  return [...entries].sort(
    (a, b) => endKey(b).localeCompare(endKey(a)) || b.startDate.localeCompare(a.startDate),
  );
}
