const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/**
 * Format any Date object into YYYY-MM-DD strictly in Asia/Kolkata (+05:30).
 */
export function getISTDateKey(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * Format readable Asia/Kolkata date-time string for receipts & dashboards.
 */
export function formatISTDateTime(date = new Date()) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

/**
 * Validate YYYY-MM-DD string.
 */
export function isValidDateKey(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

/**
 * Convert an inclusive [startDateKey, endDateKey] range in Asia/Kolkata to UTC Date bounds.
 */
export function istRangeToUTC(startDateKey, endDateKey = startDateKey) {
  const startUtc = new Date(`${startDateKey}T00:00:00.000+05:30`);
  const endUtc = new Date(`${endDateKey}T23:59:59.999+05:30`);
  return { startUtc, endUtc };
}

/**
 * Add deltaDays cleanly on an Asia/Kolkata YYYY-MM-DD date key.
 */
export function addDaysIST(dateKey, deltaDays) {
  const base = new Date(`${dateKey}T12:00:00.000+05:30`);
  base.setUTCDate(base.getUTCDate() + deltaDays);
  return getISTDateKey(base);
}

/**
 * Enumerate every calendar day inclusive between startDateKey and endDateKey.
 * Guarantees days with zero orders or expenses still appear in accounts reports.
 */
export function listCalendarDays(startDateKey, endDateKey) {
  const days = [];
  let cursor = startDateKey;
  let guard = 0;
  while (cursor <= endDateKey && guard < 400) {
    days.push(cursor);
    cursor = addDaysIST(cursor, 1);
    guard += 1;
  }
  return days;
}

/**
 * Return Monday..Sunday (or last 7 days anchored around dateKey) week range in IST.
 */
export function getISTWeekRange(dateKey = getISTDateKey()) {
  const anchor = new Date(`${dateKey}T12:00:00.000+05:30`);
  const istShifted = new Date(anchor.getTime() + IST_OFFSET_MS);
  const dayOfWeek = istShifted.getUTCDay(); // 0=Sun..6=Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const startDateKey = addDaysIST(dateKey, diffToMonday);
  const endDateKey = addDaysIST(startDateKey, 6);
  return { startDateKey, endDateKey };
}

/**
 * Return 1st..last day of month in IST for a given YYYY-MM-DD (or YYYY-MM).
 */
export function getISTMonthRange(dateOrMonthKey = getISTDateKey()) {
  const [yearStr, monthStr] = dateOrMonthKey.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const paddedMonth = String(month).padStart(2, "0");
  const startDateKey = `${year}-${paddedMonth}-01`;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const endDateKey = `${year}-${paddedMonth}-${String(lastDay).padStart(2, "0")}`;
  return { startDateKey, endDateKey };
}
