import { useLanguage } from '../hooks/useLanguage';
import { AFTERNOON, dayLabel, MORNING, toInstant } from '../lib/schedule';
import './TimePicker.css';

interface TimePickerProps {
  date: string;
  bookedTimes: Set<number> | null;
  selected: string | null;
  onSelect: (time: string) => void;
}

export function TimePicker({ date, bookedTimes, selected, onSelect }: TimePickerProps) {
  const { language, content } = useLanguage();
  const now = Date.now();
  const sessions = [
    { name: content.booking.morning, times: MORNING },
    { name: content.booking.afternoon, times: AFTERNOON },
  ];

  return (
    <div className="time-picker" aria-busy={bookedTimes === null}>
      <h2>{dayLabel(date, language).full}</h2>
      {sessions.map((session) => (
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
                  aria-label={taken ? `${time}, ${content.booking.taken}` : time}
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
