// The clinic works on its own local time, whatever time zone the visitor is in.
const CLINIC_TIME_ZONE = 'Asia/Ho_Chi_Minh';
const CLINIC_OFFSET = '+07:00';
const DAY_MS = 24 * 60 * 60 * 1000;
const OPENS = '08:00';
const CLOSES = '17:30';

export const MORNING = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30'];
export const AFTERNOON = ['13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];
const ALL_TIMES = [...MORNING, ...AFTERNOON];

export interface Slot {
  date: string;
  time: string;
}

const isoDate = new Intl.DateTimeFormat('en-CA', { timeZone: CLINIC_TIME_ZONE });
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: CLINIC_TIME_ZONE, hour: '2-digit', minute: '2-digit' });
const shortWeekday = new Intl.DateTimeFormat('en-GB', { timeZone: CLINIC_TIME_ZONE, weekday: 'short' });

/** The instant of a clinic date (2027-01-05) and time (09:30). */
export function toInstant(date: string, time: string): Date {
  return new Date(`${date}T${time}:00${CLINIC_OFFSET}`);
}

export function endOfDay(date: string): Date {
  return new Date(toInstant(date, '00:00').getTime() + DAY_MS);
}

/** The next open days as clinic dates. The clinic is closed on Sundays. */
export function openDays(count: number, now = new Date()): string[] {
  const days: string[] = [];
  for (let offset = 0; days.length < count; offset += 1) {
    const day = new Date(now.getTime() + offset * DAY_MS);
    const isSunday = shortWeekday.format(day) === 'Sun';
    const isOver = offset === 0 && toInstant(isoDate.format(day), AFTERNOON.at(-1)!) <= now;
    if (!isSunday && !isOver) {
      days.push(isoDate.format(day));
    }
  }
  return days;
}

/** Times of a day that are neither taken nor in the past. */
export function freeTimes(date: string, bookedTimes: Set<number>, now = Date.now()): string[] {
  return ALL_TIMES.filter((time) => {
    const instant = toInstant(date, time).getTime();
    return instant > now && !bookedTimes.has(instant);
  });
}

export function nextFreeSlot(days: string[], bookedTimes: Set<number>): Slot | null {
  for (const date of days) {
    const time = freeTimes(date, bookedTimes)[0];
    if (time) {
      return { date, time };
    }
  }
  return null;
}

export function clinicClock(now: Date) {
  const time = clock.format(now);
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  const isOpen = shortWeekday.format(now) !== 'Sun' && time >= OPENS && time < CLOSES;
  return { hours, minutes, isOpen };
}

export function dayLabel(date: string, language: 'vi' | 'en') {
  const instant = toInstant(date, '12:00');
  const locale = language === 'vi' ? 'vi-VN' : 'en-GB';
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: CLINIC_TIME_ZONE, ...options }).format(instant);
  return {
    weekday: format({ weekday: 'short' }),
    day: format({ day: 'numeric' }),
    month: format({ month: 'short' }),
    full: format({ weekday: 'long', day: 'numeric', month: 'long' }),
  };
}
