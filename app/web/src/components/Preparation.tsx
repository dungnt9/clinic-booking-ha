import { useState } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { Icon } from './Icon';
import './Preparation.css';

export function Preparation() {
  const { content } = useLanguage();
  const text = content.prepare;
  const [chosen, setChosen] = useState(0);
  const visit = text.visits[chosen]!;

  return (
    <section className="band preparation" id="prepare" aria-labelledby="prepare-title">
      <div className="band__content preparation__columns">
        <div>
          <h2 id="prepare-title">{text.title}</h2>
          <p className="soft">{text.lead}</p>
          <p className="preparation__emergency">
            <Icon name="phone" />
            {text.emergency}
          </p>
        </div>
        <div>
          <div className="preparation__visits" role="group" aria-label={text.group}>
            {text.visits.map(({ name }, index) => (
              <button key={name} type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)}>
                {name}
              </button>
            ))}
          </div>
          <ul key={visit.name} className="preparation__list" aria-label={visit.name}>
            {visit.items.map((item) => (
              <li key={item}>
                <label>
                  <input type="checkbox" />
                  <span>{item}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
