import { useLanguage } from '../hooks/useLanguage';
import { dayLabel, freeTimes } from '../lib/schedule';
import './DayPicker.css';

interface DayPickerProps {
  days: string[];
  bookedTimes: Set<number> | null;
  selected: string;
  onSelect: (date: string) => void;
}

export function DayPicker({ days, bookedTimes, selected, onSelect }: DayPickerProps) {
  const { language, content } = useLanguage();

  return (
    <div className="day-picker" role="group" aria-label={content.booking.day}>
      {days.map((date) => {
        const label = dayLabel(date, language);
        const free = bookedTimes && content.booking.free(freeTimes(date, bookedTimes).length);
        return (
          <button
            key={date}
            type="button"
            className="day-picker__day"
            aria-pressed={date === selected}
            aria-label={free ? `${label.full}, ${free}` : label.full}
            onClick={() => onSelect(date)}
          >
            <span>{label.weekday}</span>
            <strong>{label.day}</strong>
            <span>{label.month}</span>
            <span className="day-picker__free">{free ?? '…'}</span>
          </button>
        );
      })}
    </div>
  );
}
