import { dayLabel, SESSIONS, toInstant } from '../lib/schedule';
import './TimePicker.css';

interface TimePickerProps {
  date: string;
  bookedTimes: Set<number> | null;
  failed: boolean;
  selected: string | null;
  onSelect: (time: string) => void;
}

export function TimePicker({ date, bookedTimes, failed, selected, onSelect }: TimePickerProps) {
  const now = Date.now();

  return (
    <div className="time-picker" aria-busy={bookedTimes === null}>
      <h2>{dayLabel(date).full}</h2>
      {failed && (
        <p className="time-picker__problem" role="status">
          Times cannot be refreshed right now. Trying again automatically.
        </p>
      )}
      {SESSIONS.map((session) => (
        <div key={session.name} role="group" aria-label={session.name}>
          <h3>{session.name}</h3>
          <div className="time-picker__times">
            {session.times.map((time) => {
              const instant = toInstant(date, time).getTime();
              const taken = bookedTimes?.has(instant) ?? false;
              return (
                <button
                  key={time}
                  type="button"
                  className="time-picker__time"
                  aria-pressed={time === selected}
                  aria-label={taken ? `${time}, booked` : time}
                  disabled={bookedTimes === null || taken || instant <= now}
                  onClick={() => onSelect(time)}
                >
                  {time}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
