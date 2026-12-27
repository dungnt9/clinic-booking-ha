import { useLanguage } from '../hooks/useLanguage';
import { useNow } from '../hooks/useNow';
import { ClinicFront } from '../illustrations/ClinicFront';
import { clinicClock, dayLabel, type Slot } from '../lib/schedule';
import { SiteHeader } from './SiteHeader';
import './Hero.css';

interface HeroProps {
  /** Undefined while the free times are loading, null when every day is full. */
  nextFree: Slot | null | undefined;
  onTake: (slot: Slot) => void;
}

export function Hero({ nextFree, onTake }: HeroProps) {
  const { language, content } = useLanguage();
  const { hours, minutes, isOpen } = clinicClock(useNow());

  return (
    <div className="hero" data-open={isOpen}>
      <SiteHeader />
      <div className="hero__scene">
        <div className="hero__text">
          <h1>{content.hero.title}</h1>
          <p className="hero__lead">{content.hero.lead}</p>
          <div className="hero__next" aria-live="polite">
            <p>{content.hero.nextFree}</p>
            {nextFree ? (
              <>
                <p className="hero__time">
                  <strong>{nextFree.time}</strong> {dayLabel(nextFree.date, language).full}
                </p>
                <div className="hero__actions">
                  <button type="button" className="button" onClick={() => onTake(nextFree)}>
                    {content.hero.take}
                  </button>
                  <a href="#book">{content.hero.others}</a>
                </div>
              </>
            ) : (
              <p className="hero__time">{nextFree === null ? content.hero.full : content.hero.checking}</p>
            )}
          </div>
        </div>
        <div className="hero__picture">
          <ClinicFront
            sign={content.clinic.sign}
            label={content.clinic.picture}
            hours={hours}
            minutes={minutes}
            isOpen={isOpen}
          />
        </div>
      </div>
      <div className="hero__ground">
        <p>
          <strong>{isOpen ? content.clinic.open : content.clinic.closed}</strong>
          <span>{content.clinic.hours}</span>
        </p>
      </div>
    </div>
  );
}
