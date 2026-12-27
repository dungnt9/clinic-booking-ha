import { useLanguage } from '../hooks/useLanguage';
import { Icon } from './Icon';
import { SiteHeader } from './SiteHeader';
import './Hero.css';

export function Hero() {
  const text = useLanguage().content.hero;

  return (
    <div className="hero">
      <SiteHeader />
      <div className="hero__intro">
        <h1>{text.title}</h1>
        <ul className="hero__facts">
          {text.facts.map((fact) => (
            <li key={fact}>
              <Icon name="check" />
              {fact}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
