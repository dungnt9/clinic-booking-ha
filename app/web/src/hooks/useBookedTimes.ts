import { useCallback, useEffect, useState } from 'react';
import { getBookedSlots } from '../api/appointments';
import { endOfDay, toInstant } from '../lib/schedule';

const REFRESH_MS = 10_000;

/** Taken times of one day, as epoch milliseconds. Null until the first answer arrives. */
export function useBookedTimes(date: string) {
  const [loaded, setLoaded] = useState<{ date: string; times: Set<number> } | null>(null);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const slots = await getBookedSlots(toInstant(date, '00:00'), endOfDay(date), controller.signal);
        setLoaded({ date, times: new Set(slots.map((slot) => Date.parse(slot.scheduledAt))) });
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) {
          setFailed(true);
        }
      }
    }

    void load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [date, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  return { bookedTimes: loaded?.date === date ? loaded.times : null, failed, reload };
}
