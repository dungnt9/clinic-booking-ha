import { useLanguage } from '../hooks/useLanguage';
import type { Slot } from '../lib/schedule';
import { BookingForm } from './BookingForm';
import { DayPicker } from './DayPicker';
import { TimePicker } from './TimePicker';
import './Booking.css';

interface BookingProps {
  days: string[];
  date: string;
  time: string | null;
  bookedTimes: Set<number> | null;
  failed: boolean;
  onChoose: (slot: Slot | { date: string; time: null }) => void;
  onBooked: () => void;
}

export function Booking({ days, date, time, bookedTimes, failed, onChoose, onBooked }: BookingProps) {
  const { content } = useLanguage();

  return (
    <section className="band booking" id="book" aria-labelledby="book-title">
      <div className="band__content">
        <h2 id="book-title">{content.booking.title}</h2>
        <div className="booking__columns">
          <div className="booking__schedule">
            <DayPicker
              days={days}
              bookedTimes={bookedTimes}
              selected={date}
              onSelect={(next) => onChoose({ date: next, time: null })}
            />
            <TimePicker
              date={date}
              bookedTimes={bookedTimes}
              failed={failed}
              selected={time}
              onSelect={(next) => onChoose({ date, time: next })}
            />
          </div>
          <BookingForm
            key={`${date} ${time}`}
            date={date}
            time={time}
            onBooked={onBooked}
            onReset={() => onChoose({ date, time: null })}
          />
        </div>
      </div>
    </section>
  );
}
