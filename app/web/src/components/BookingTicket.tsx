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

  return (
    <div className="ticket">
      <div className="ticket__stub" role="status">
        <h2>{text.title}</h2>
        <p className="ticket__label">{text.number}</p>
        <p className="ticket__number">{id}</p>
        <p>
          <strong>
            {time}, {dayLabel(date, language).full}
          </strong>
        </p>
        <p>{name}</p>
      </div>
      <div className="ticket__next">
        <h3>{text.next}</h3>
        <ol>
          {text.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <div className="ticket__actions">
          <a className="button" href={calendarFile(id, text.event(id), toInstant(date, time))} download="clinic-visit.ics">
            {text.calendar}
          </a>
          <button type="button" className="button button--quiet" onClick={onDone}>
            {text.again}
          </button>
        </div>
      </div>
    </div>
  );
}
