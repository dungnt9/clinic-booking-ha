import { type FormEvent, useEffect, useRef, useState } from 'react';
import { bookAppointment, type BookedSlot, SlotTakenError } from '../api/appointments';
import { dayLabel, toInstant } from '../lib/schedule';
import { BookingConfirmation } from './BookingConfirmation';
import './BookingForm.css';

interface BookingFormProps {
  date: string;
  time: string | null;
  onBooked: () => void;
  onReset: () => void;
}

export function BookingForm({ date, time, onBooked, onReset }: BookingFormProps) {
  const [name, setName] = useState('');
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [booking, setBooking] = useState<BookedSlot | null>(null);
  const panel = useRef<HTMLElement>(null);

  // On a phone the form is below the times, so bring it into view once a time is chosen
  useEffect(() => {
    panel.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, []);

  if (time === null) {
    return (
      <aside className="booking-form booking-form--empty">
        <p>Choose a free time to continue.</p>
      </aside>
    );
  }

  if (booking) {
    return <BookingConfirmation id={booking.id} name={name} date={date} time={time} onDone={onReset} />;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setProblem(null);
    try {
      setBooking(await bookAppointment(name.trim(), toInstant(date, time!)));
      onBooked();
    } catch (error) {
      setProblem(
        error instanceof SlotTakenError
          ? 'Someone just booked this time. Please choose another one.'
          : 'No confirmation came back. If this time now shows as booked, call the clinic to check.',
      );
      onBooked();
    } finally {
      setSending(false);
    }
  }

  return (
    <aside className="booking-form" ref={panel}>
      <p className="booking-form__time">{time}</p>
      <p className="booking-form__day">{dayLabel(date).full}</p>
      <form onSubmit={submit}>
        <label htmlFor="patient-name">Patient name</label>
        <input
          id="patient-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          maxLength={100}
          pattern=".*\S.*"
          title="Enter the patient's name"
          required
        />
        {problem && (
          <p className="booking-form__problem" role="alert">
            {problem}
          </p>
        )}
        <button type="submit" disabled={sending}>
          {sending ? 'Booking…' : 'Book this time'}
        </button>
      </form>
    </aside>
  );
}
