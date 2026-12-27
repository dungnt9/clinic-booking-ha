import { useState } from 'react';
import { useLanguage } from '../hooks/useLanguage';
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
          <p>{text.lead}</p>
          <div className="preparation__visits" role="group" aria-label={text.group}>
            {text.visits.map(({ name }, index) => (
              <button key={name} type="button" aria-pressed={index === chosen} onClick={() => setChosen(index)}>
                {name}
              </button>
            ))}
          </div>
        </div>
        <ul className="preparation__list" aria-live="polite" aria-label={visit.name}>
          {visit.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="preparation__emergency">{text.emergency}</p>
      </div>
    </section>
  );
}
