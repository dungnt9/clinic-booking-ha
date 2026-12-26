// The clinic works on its own local time, whatever time zone the visitor is in.
const CLINIC_TIME_ZONE = 'Asia/Ho_Chi_Minh';
const CLINIC_OFFSET = '+07:00';
const DAY_MS = 24 * 60 * 60 * 1000;

const MORNING = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30'];
const AFTERNOON = ['13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];

export const SESSIONS = [
  { name: 'Morning', times: MORNING },
  { name: 'Afternoon', times: AFTERNOON },
] as const;

const isoDate = new Intl.DateTimeFormat('en-CA', { timeZone: CLINIC_TIME_ZONE });

function format(instant: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: CLINIC_TIME_ZONE, ...options }).format(instant);
}

/** The instant of a clinic date (2027-01-05) and time (09:30). */
export function toInstant(date: string, time: string): Date {
  return new Date(`${date}T${time}:00${CLINIC_OFFSET}`);
}

/** The next open days as clinic dates. The clinic is closed on Sundays. */
export function openDays(count: number, now = new Date()): string[] {
  const days: string[] = [];
  for (let offset = 0; days.length < count; offset += 1) {
    const day = new Date(now.getTime() + offset * DAY_MS);
    const isSunday = format(day, { weekday: 'short' }) === 'Sun';
    const isOver = offset === 0 && toInstant(isoDate.format(day), AFTERNOON.at(-1)!) <= now;
    if (!isSunday && !isOver) {
      days.push(isoDate.format(day));
    }
  }
  return days;
}

export function endOfDay(date: string): Date {
  return new Date(toInstant(date, '00:00').getTime() + DAY_MS);
}

export function dayLabel(date: string) {
  const instant = toInstant(date, '12:00');
  return {
    weekday: format(instant, { weekday: 'short' }),
    day: format(instant, { day: 'numeric' }),
    month: format(instant, { month: 'short' }),
    full: format(instant, { weekday: 'long', day: 'numeric', month: 'long' }),
  };
}
