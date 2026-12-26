import { dayLabel } from '../lib/schedule';

interface BookingConfirmationProps {
  id: number;
  name: string;
  date: string;
  time: string;
  onDone: () => void;
}

export function BookingConfirmation({ id, name, date, time, onDone }: BookingConfirmationProps) {
  return (
    <aside className="booking-form" role="status">
      <p className="booking-form__time">{time}</p>
      <p className="booking-form__day">
        Booked for {name.trim()}, {dayLabel(date).full}. Your booking number is {id}.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onDone();
        }}
      >
        <button type="submit">Book another visit</button>
      </form>
    </aside>
  );
}
