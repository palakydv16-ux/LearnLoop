/**
 * Returns YYYY-MM-DD formatted in the given IANA timezone.
 * Falls back cleanly to UTC if an invalid timezone is passed.
 */
export function getDateKey(date = new Date(), timezone = 'Asia/Kolkata') {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/**
 * Difference in whole calendar days between two YYYY-MM-DD strings (a - b).
 */
export function diffDays(dateKeyA, dateKeyB) {
  if (!dateKeyA || !dateKeyB) return null;
  const [y1, m1, d1] = dateKeyA.split('-').map(Number);
  const [y2, m2, d2] = dateKeyB.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((t1 - t2) / 86400000);
}

/**
 * Generates an array of the last N YYYY-MM-DD date keys ending today (inclusive).
 */
export function getRecentDateKeys(days = 7, timezone = 'Asia/Kolkata') {
  const keys = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * 86400000);
    keys.push(getDateKey(d, timezone));
  }
  return keys;
}

/**
 * Short weekday label (Mon, Tue, ...) for a YYYY-MM-DD key.
 */
export function getWeekdayLabel(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}
