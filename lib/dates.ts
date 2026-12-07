// Day keys are "YYYY-MM-DD" in Kampala time (East Africa Time, UTC+3, no DST).

const EAT_OFFSET_MS = 3 * 60 * 60 * 1000;

export function kampalaDate(nowMs: number = Date.now()): string {
  return new Date(nowMs + EAT_OFFSET_MS).toISOString().slice(0, 10);
}

function parseDayKey(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function shiftDate(day: string, days: number): string {
  const date = parseDayKey(day);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function formatLongDate(day: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(parseDayKey(day))
    .replace(/^(\w+) /, "$1, ");
}

export function formatTime(ms: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Kampala",
  }).format(ms);
}

/** "Mon, 7 Dec 2026" */
export function formatShortDate(day: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(parseDayKey(day))
    .replace(/^(\w+) /, "$1, ");
}

/** Time-of-day greeting in Kampala time. */
export function greeting(nowMs: number = Date.now()): string {
  const hour = new Date(nowMs + EAT_OFFSET_MS).getUTCHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
