import { dayLabel } from '../lib/schedule';
import './DayPicker.css';

interface DayPickerProps {
  days: string[];
  selected: string;
  onSelect: (date: string) => void;
}

export function DayPicker({ days, selected, onSelect }: DayPickerProps) {
  return (
    <div className="day-picker" role="group" aria-label="Day">
      {days.map((date) => {
        const label = dayLabel(date);
        return (
          <button
            key={date}
            type="button"
            className="day-picker__day"
            aria-pressed={date === selected}
            aria-label={label.full}
            onClick={() => onSelect(date)}
          >
            <span>{label.weekday}</span>
            <strong>{label.day}</strong>
            <span>{label.month}</span>
          </button>
        );
      })}
    </div>
  );
}
