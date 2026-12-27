import { useLanguage } from '../hooks/useLanguage';
import { dayLabel, nextFreeSlot } from '../lib/schedule';
import { DayPicker } from './DayPicker';
import { TimePicker } from './TimePicker';
import './TimeStep.css';

interface TimeStepProps {
  days: string[];
  date: string;
  time: string | null;
  bookedTimes: Set<number> | null;
  failed: boolean;
  justTaken: boolean;
  onChoose: (date: string, time: string | null) => void;
  onContinue: () => void;
}

export function TimeStep({ days, date, time, bookedTimes, failed, justTaken, onChoose, onContinue }: TimeStepProps) {
  const { language, content } = useLanguage();
  const text = content.booking;
  const next = bookedTimes && nextFreeSlot(days, bookedTimes);

  return (
    <div className="booking__panes">
      <div className="booking__main time-step">
        {justTaken && (
          <p className="notice" role="alert">
            {text.justTaken}
          </p>
        )}
        {failed && (
          <p className="notice" role="status">
            {text.refreshFailed}
          </p>
        )}
        <DayPicker days={days} bookedTimes={bookedTimes} selected={date} onSelect={(day) => onChoose(day, null)} />
        <TimePicker date={date} bookedTimes={bookedTimes} selected={time} onSelect={(value) => onChoose(date, value)} />
      </div>
      <aside className="booking__side time-step__choice" data-chosen={time !== null}>
        {time ? (
          <>
            <div aria-live="polite">
              <p className="soft">{text.chosen}</p>
              <p className="time-step__time">{time}</p>
              <p>{dayLabel(date, language).full}</p>
            </div>
            <button type="button" className="button" onClick={onContinue}>
              {text.continue}
            </button>
          </>
        ) : (
          <div className="time-step__next">
            <p className="soft">{text.nextFree}</p>
            {next ? (
              <>
                <p className="time-step__time">{next.time}</p>
                <p>{dayLabel(next.date, language).full}</p>
                <button type="button" className="button" onClick={() => onChoose(next.date, next.time)}>
                  {text.takeNext}
                </button>
              </>
            ) : (
              <p>{bookedTimes ? text.full : text.checking}</p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
