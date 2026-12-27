import { useLanguage } from '../hooks/useLanguage';
import { FailureExplorer } from './FailureExplorer';
import { ServiceStatus } from './ServiceStatus';
import './Resilience.css';

const SOURCE = 'https://www.pinnacle.co.nz/news/nightmare-server-crash-has-a-silver-lining';

/** Why the project exists, and what it does when a machine dies. */
export function Resilience() {
  const { content } = useLanguage();
  const text = content.resilience;

  return (
    <section className="band resilience" id="resilience" aria-labelledby="resilience-title">
      <div className="band__content">
        <div className="resilience__story">
          <h2 id="resilience-title">{text.title}</h2>
          <div>
            {text.story.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <a href={SOURCE}>{text.source}</a>
          </div>
        </div>
        <FailureExplorer />
        <ServiceStatus />
      </div>
    </section>
  );
}
