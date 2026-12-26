import { useState } from 'react';
import { BookingForm } from './components/BookingForm';
import { DayPicker } from './components/DayPicker';
import { ServiceStatus } from './components/ServiceStatus';
import { SiteHeader } from './components/SiteHeader';
import { TimePicker } from './components/TimePicker';
import { useBookedTimes } from './hooks/useBookedTimes';
import { openDays } from './lib/schedule';
import './styles/layout.css';

const DAYS_SHOWN = 6;

export function App() {
  const [days] = useState(() => openDays(DAYS_SHOWN));
  const [date, setDate] = useState(days[0]!);
  const [time, setTime] = useState<string | null>(null);
  const { bookedTimes, failed, reload } = useBookedTimes(date);

  function chooseDay(nextDate: string) {
    setDate(nextDate);
    setTime(null);
  }

  return (
    <>
      <SiteHeader />
      <main className="page">
        <h1>Book a visit</h1>
        <div className="booking">
          <section className="booking__schedule" aria-label="Choose a time">
            <DayPicker days={days} selected={date} onSelect={chooseDay} />
            <TimePicker date={date} bookedTimes={bookedTimes} failed={failed} selected={time} onSelect={setTime} />
          </section>
          <BookingForm
            key={`${date} ${time}`}
            date={date}
            time={time}
            onBooked={reload}
            onReset={() => setTime(null)}
          />
        </div>
        <ServiceStatus />
      </main>
    </>
  );
}
