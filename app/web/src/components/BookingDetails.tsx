import { type FormEvent, useState } from 'react';
import { bookAppointment, type BookedSlot, SlotTakenError } from '../api/appointments';
import { useLanguage } from '../hooks/useLanguage';
import { dayLabel, toInstant } from '../lib/schedule';
import { Icon } from './Icon';
import './BookingDetails.css';

interface BookingDetailsProps {
  date: string;
  time: string;
  name: string;
  onName: (name: string) => void;
  onBack: () => void;
  onBooked: (slot: BookedSlot) => void;
  onTaken: () => void;
}

export function BookingDetails({ date, time, name, onName, onBack, onBooked, onTaken }: BookingDetailsProps) {
  const { language, content } = useLanguage();
  const text = content.booking;
  const [sending, setSending] = useState(false);
  const [unknown, setUnknown] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setUnknown(false);
    try {
      onBooked(await bookAppointment(name.trim(), toInstant(date, time)));
    } catch (error) {
      setSending(false);
      if (error instanceof SlotTakenError) {
        onTaken();
      } else {
        setUnknown(true);
      }
    }
  }

  return (
    <div className="booking__panes">
      <form className="booking__main booking-details" onSubmit={submit}>
        <h2>{text.detailsTitle}</h2>
        <div className="booking-details__field">
          <label htmlFor="patient-name">{text.name}</label>
          <input
            id="patient-name"
            value={name}
            onChange={(event) => onName(event.target.value)}
            autoComplete="name"
            maxLength={100}
            pattern=".*\S.*"
            title={text.nameMissing}
            aria-describedby="patient-name-hint"
            required
          />
          <p id="patient-name-hint" className="soft">
            {text.nameHint}
          </p>
        </div>
        {unknown && (
          <p className="notice" role="alert">
            {text.unknown}
          </p>
        )}
        <div className="booking-details__actions">
          <button type="submit" className="button" disabled={sending}>
            {sending ? text.sending : text.submit}
          </button>
          <button type="button" className="button button--quiet" disabled={sending} onClick={onBack}>
            {text.back}
          </button>
        </div>
      </form>
      <aside className="booking__side">
        <h3>{text.check}</h3>
        <ul className="booking-details__summary">
          <li>
            <Icon name="calendar" />
            {dayLabel(date, language).full}
          </li>
          <li>
            <Icon name="clock" />
            {time}
          </li>
          <li>
            <Icon name="person" />
            {name.trim() || text.nobody}
          </li>
        </ul>
      </aside>
    </div>
  );
}
