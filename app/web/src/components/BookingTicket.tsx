import { useEffect, useRef } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { calendarFile } from '../lib/calendarFile';
import { dayLabel, toInstant } from '../lib/schedule';
import './BookingTicket.css';

interface BookingTicketProps {
  id: number;
  name: string;
  date: string;
  time: string;
  onDone: () => void;
}

export function BookingTicket({ id, name, date, time, onDone }: BookingTicketProps) {
  const { language, content } = useLanguage();
  const text = content.ticket;
  const heading = useRef<HTMLHeadingElement>(null);

  // Screen readers read the result, and phones scroll to it
  useEffect(() => heading.current?.focus(), []);

  return (
    <aside className="ticket">
      <div className="ticket__stub">
        <h3 ref={heading} tabIndex={-1}>
          {text.title}
        </h3>
        <p className="ticket__number">
          <span>{text.number}</span>
          <strong>{id}</strong>
        </p>
        <p className="ticket__when">
          <strong>{time}</strong> {dayLabel(date, language).full}
        </p>
        <p>
          {text.patient}: {name}
        </p>
      </div>
      <div className="ticket__next">
        <h4>{text.next}</h4>
        <ol>
          {text.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <a className="button" href={calendarFile(id, text.event(id), toInstant(date, time))} download="clinicup.ics">
          {text.calendar}
        </a>
        <button type="button" className="ticket__again" onClick={onDone}>
          {text.again}
        </button>
      </div>
    </aside>
  );
}
