/**
 * Robust local date utilities avoiding UTC offset shifts and timezone bugs.
 */

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr: string): Date {
  const parts = dateStr.split('-');
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  // Midday (12:00:00) prevents any daylight saving boundary jumps
  return new Date(year, month, day, 12, 0, 0);
}

export function getTodayString(): string {
  return formatLocalDate(new Date());
}

export function addDays(dateStr: string, days: number): string {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + days);
  return formatLocalDate(d);
}

export function formatDisplayDate(dateStr: string, options?: Intl.DateTimeFormatOptions): string {
  const d = parseLocalDate(dateStr);
  return d.toLocaleDateString(
    'en-US',
    options || {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }
  );
}

export function isWeekendDay(dateStr: string): boolean {
  const d = parseLocalDate(dateStr);
  const day = d.getDay();
  return day === 0 || day === 6;
}
