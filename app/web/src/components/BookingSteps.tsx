import { useLanguage } from '../hooks/useLanguage';
import { Icon } from './Icon';
import './BookingSteps.css';

export function BookingSteps({ current }: { current: number }) {
  const { steps } = useLanguage().content.booking;

  return (
    <ol className="booking-steps">
      {steps.map((name, index) => {
        const number = index + 1;
        const isDone = number < current || current === steps.length;
        return (
          <li key={name} data-done={isDone} aria-current={number === current ? 'step' : undefined}>
            <span className="booking-steps__mark">{isDone ? <Icon name="check" /> : number}</span>
            {name}
          </li>
        );
      })}
    </ol>
  );
}
