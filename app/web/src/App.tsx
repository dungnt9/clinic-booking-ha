import { useState } from 'react';
import { Booking } from './components/Booking';
import { Hero } from './components/Hero';
import { Preparation } from './components/Preparation';
import { Resilience } from './components/Resilience';
import { SiteFooter } from './components/SiteFooter';
import { useBookedTimes } from './hooks/useBookedTimes';
import { nextFreeSlot, openDays, type Slot } from './lib/schedule';

const DAYS_SHOWN = 6;

export function App() {
  const [days] = useState(() => openDays(DAYS_SHOWN));
  const [choice, setChoice] = useState<{ date: string; time: string | null }>({ date: days[0]!, time: null });
  const { bookedTimes, failed, reload } = useBookedTimes(days[0]!, days.at(-1)!);

  function takeNextFree(slot: Slot) {
    setChoice(slot);
    document.getElementById('book')?.scrollIntoView();
  }

  return (
    <>
      <Hero nextFree={bookedTimes ? nextFreeSlot(days, bookedTimes) : undefined} onTake={takeNextFree} />
      <main>
        <Booking
          days={days}
          date={choice.date}
          time={choice.time}
          bookedTimes={bookedTimes}
          failed={failed}
          onChoose={setChoice}
          onBooked={reload}
        />
        <Preparation />
        <Resilience />
      </main>
      <SiteFooter />
    </>
  );
}
