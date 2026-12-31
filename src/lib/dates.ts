export interface CalendarDayCell {
  day: number;
  dateStr: string; // YYYY-MM-DD
  weekdayIndex: number; // 0 = Sunday .. 6 = Saturday
  weekdayName: string;
  isSunday: boolean;
  isLastSundayOfYear: boolean;
  isFinalDayOfYear: boolean;
}

export interface CalendarMonthData {
  year: number;
  monthIndex: number; // 0-11
  monthName: string;
  shortName: string;
  daysInMonth: number;
  firstWeekday: number; // 0 = Sunday .. 6 = Saturday
  days: CalendarDayCell[];
}

const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * Dynamically calculates the last Sunday of a given year and month (0-indexed).
 * For December 2026 (monthIndex = 11), dynamically evaluates to 27 (Sunday, Dec 27, 2026).
 */
export function getLastSundayOfMonth(year: number, monthIndex: number): number {
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  for (let day = daysInMonth; day >= 1; day -= 1) {
    const weekday = new Date(Date.UTC(year, monthIndex, day)).getUTCDay();
    if (weekday === 0) {
      return day;
    }
  }
  return daysInMonth;
}

export function buildCalendarMonth(year: number, monthIndex: number): CalendarMonthData {
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const firstWeekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const lastSundayDec = year === 2026 && monthIndex === 11 ? getLastSundayOfMonth(2026, 11) : -1;

  const days: CalendarDayCell[] = [];
  for (let day = 1; day <= daysInMonth; day += 1) {
    const weekdayIndex = new Date(Date.UTC(year, monthIndex, day)).getUTCDay();
    const mm = String(monthIndex + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    days.push({
      day,
      dateStr: `${year}-${mm}-${dd}`,
      weekdayIndex,
      weekdayName: WEEKDAY_NAMES[weekdayIndex],
      isSunday: weekdayIndex === 0,
      isLastSundayOfYear: monthIndex === 11 && day === lastSundayDec,
      isFinalDayOfYear: monthIndex === 11 && day === daysInMonth,
    });
  }

  return {
    year,
    monthIndex,
    monthName: MONTH_NAMES[monthIndex],
    shortName: SHORT_MONTH_NAMES[monthIndex],
    daysInMonth,
    firstWeekday,
    days,
  };
}

export function buildYearCalendar(year = 2026): CalendarMonthData[] {
  return Array.from({ length: 12 }, (_, idx) => buildCalendarMonth(year, idx));
}

export function formatDynamicDate(dateStr: string): string {
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return dateStr;
  }
  const [y, m, d] = parts;
  const utcDate = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(utcDate);
}

/**
 * Converts a wall-clock ISO-like string ("2027-01-01T00:00:00") in an IANA timezone
 * (default "Asia/Kolkata") into an exact UTC epoch timestamp in milliseconds.
 */
export function zonedWallTimeToUtcMs(wallIso: string, timeZone = "Asia/Kolkata"): number {
  const match = wallIso.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?/
  );
  if (!match) {
    // Fallback to native Date parsing if already includes offset or Z
    const parsed = Date.parse(wallIso);
    return Number.isNaN(parsed) ? Date.UTC(2027, 0, 1, 0, 0, 0) - 5.5 * 3600 * 1000 : parsed;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4] ?? "0");
  const minute = Number(match[5] ?? "0");
  const second = Number(match[6] ?? "0");

  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, second);

  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  const getOffsetAt = (utcMs: number): number => {
    const parts = formatter.formatToParts(new Date(utcMs));
    const map: Record<string, number> = {};
    for (const part of parts) {
      if (part.type !== "literal") {
        map[part.type] = Number(part.value);
      }
    }
    const localAsUtc = Date.UTC(
      map.year,
      map.month - 1,
      map.day,
      map.hour === 24 ? 0 : map.hour,
      map.minute,
      map.second
    );
    return localAsUtc - utcMs;
  };

  let estimate = targetAsUtc - getOffsetAt(targetAsUtc);
  estimate = targetAsUtc - getOffsetAt(estimate);
  return estimate;
}

export interface CountdownBreakdown {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  reached: boolean;
}

export function getCountdownBreakdown(
  targetIso: string,
  timezone: string,
  nowMs: number = Date.now()
): CountdownBreakdown {
  const targetUtcMs = zonedWallTimeToUtcMs(targetIso, timezone);
  const diff = targetUtcMs - nowMs;

  if (diff <= 0) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      reached: true,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    days,
    hours,
    minutes,
    seconds,
    reached: false,
  };
}

export function formatZonedClock(nowMs: number, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(new Date(nowMs));
  } catch {
    return new Date(nowMs).toUTCString();
  }
}
