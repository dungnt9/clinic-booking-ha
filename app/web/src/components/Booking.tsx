import { useEffect, useRef, useState } from 'react';
import type { BookedSlot } from '../api/appointments';
import { useBookedTimes } from '../hooks/useBookedTimes';
import { useLanguage } from '../hooks/useLanguage';
import { openDays } from '../lib/schedule';
import { BookingDetails } from './BookingDetails';
import { BookingSteps } from './BookingSteps';
import { BookingTicket } from './BookingTicket';
import { TimeStep } from './TimeStep';
import './Booking.css';

const DAYS_SHOWN = 6;

/** The three steps of a booking: choose a time, give a name, keep the number. */
export function Booking() {
  const text = useLanguage().content.booking;
  const [days] = useState(() => openDays(DAYS_SHOWN));
  const [date, setDate] = useState(days[0]!);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [booking, setBooking] = useState<BookedSlot | null>(null);
  const [justTaken, setJustTaken] = useState(false);
  const { bookedTimes, failed, reload } = useBookedTimes(days[0]!, days.at(-1)!);
  const card = useRef<HTMLElement>(null);
  const shownStep = useRef(step);

  // A new step starts at its top, for the eye and for a screen reader
  useEffect(() => {
    if (shownStep.current !== step) {
      shownStep.current = step;
      card.current?.focus({ preventScroll: true });
      card.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [step]);

  function choose(nextDate: string, nextTime: string | null) {
    setDate(nextDate);
    setTime(nextTime);
    setJustTaken(false);
  }

  function restart() {
    choose(date, null);
    setName('');
    setBooking(null);
    setStep(1);
  }

  return (
    <section className="booking" id="book" aria-label={text.title} ref={card} tabIndex={-1}>
      <BookingSteps current={step} />
      {step === 1 && (
        <TimeStep
          days={days}
          date={date}
          time={time}
          bookedTimes={bookedTimes}
          failed={failed}
          justTaken={justTaken}
          onChoose={choose}
          onContinue={() => setStep(2)}
        />
      )}
      {step === 2 && time && (
        <BookingDetails
          date={date}
          time={time}
          name={name}
          onName={setName}
          onBack={() => setStep(1)}
          onBooked={(slot) => {
            setBooking(slot);
            setStep(3);
            reload();
          }}
          onTaken={() => {
            choose(date, null);
            setJustTaken(true);
            setStep(1);
            reload();
          }}
        />
      )}
      {step === 3 && time && booking && (
        <BookingTicket id={booking.id} name={name.trim()} date={date} time={time} onDone={restart} />
      )}
    </section>
  );
}
