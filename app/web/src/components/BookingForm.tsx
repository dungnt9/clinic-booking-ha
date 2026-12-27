import { type FormEvent, useEffect, useRef, useState } from 'react';
import { bookAppointment, type BookedSlot, SlotTakenError } from '../api/appointments';
import { useLanguage } from '../hooks/useLanguage';
import { dayLabel, toInstant } from '../lib/schedule';
import { BookingTicket } from './BookingTicket';
import './BookingForm.css';

interface BookingFormProps {
  date: string;
  time: string | null;
  onBooked: () => void;
  onReset: () => void;
}

export function BookingForm({ date, time, onBooked, onReset }: BookingFormProps) {
  const { language, content } = useLanguage();
  const text = content.booking;
  const [name, setName] = useState('');
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<'justTaken' | 'unknown' | null>(null);
  const [booking, setBooking] = useState<BookedSlot | null>(null);
  const panel = useRef<HTMLElement>(null);

  // On a phone the form is below the times, so bring it into view once a time is chosen
  useEffect(() => {
    panel.current?.scrollIntoView({ block: 'nearest' });
  }, []);

  if (time === null) {
    return (
      <aside className="booking-form booking-form--empty">
        <h3>{text.empty}</h3>
        <p>{content.ticket.next}</p>
        <ol>
          {content.ticket.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </aside>
    );
  }

  if (booking) {
    return <BookingTicket id={booking.id} name={name.trim()} date={date} time={time} onDone={onReset} />;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setProblem(null);
    try {
      setBooking(await bookAppointment(name.trim(), toInstant(date, time!)));
    } catch (error) {
      setProblem(error instanceof SlotTakenError ? 'justTaken' : 'unknown');
    } finally {
      onBooked();
      setSending(false);
    }
  }

  return (
    <aside className="booking-form" ref={panel}>
      <p className="booking-form__time">{time}</p>
      <p className="booking-form__day">{dayLabel(date, language).full}</p>
      <form onSubmit={submit}>
        <label htmlFor="patient-name">{text.name}</label>
        <input
          id="patient-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          maxLength={100}
          pattern=".*\S.*"
          title={text.nameMissing}
          aria-describedby="patient-name-hint"
          required
        />
        <p id="patient-name-hint" className="booking-form__hint">
          {text.nameHint}
        </p>
        {problem && (
          <p className="booking-form__problem" role="alert">
            {text[problem]}
          </p>
        )}
        <button type="submit" className="button" disabled={sending}>
          {sending ? text.sending : text.submit}
        </button>
      </form>
    </aside>
  );
}
