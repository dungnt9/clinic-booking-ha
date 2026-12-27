import { useLanguage } from '../hooks/useLanguage';
import { SAMPLE_LIMIT, useHealthSamples } from '../hooks/useHealthSamples';
import './ServiceStatus.css';

function toneOf(server: string | null): string {
  if (server === null) {
    return 'down';
  }
  return server.endsWith('2') ? 'second' : 'first';
}

/** Shows which server answers, so a failover can be watched from the page itself. */
export function ServiceStatus() {
  const text = useLanguage().content.status;
  const samples = useHealthSamples();
  const latest = samples.at(-1);
  const servers = [...new Set(samples.flatMap((sample) => sample.server ?? []))].sort();
  const missed = samples.filter((sample) => sample.server === null).length;

  let summary = text.checking;
  if (latest) {
    summary = latest.server ? text.online(latest.server, latest.latencyMs) : text.offline;
  }

  return (
    <section className="service-status" aria-label={text.label}>
      <h3>{text.title}</h3>
      <p>{summary}</p>
      <div className="service-status__samples" aria-hidden="true">
        {Array.from({ length: SAMPLE_LIMIT }, (_, index) => {
          const sample = samples[index - (SAMPLE_LIMIT - samples.length)];
          return <span key={sample?.id ?? `empty-${index}`} data-tone={sample ? toneOf(sample.server) : 'empty'} />;
        })}
      </div>
      <ul className="service-status__legend">
        {servers.map((server) => (
          <li key={server} data-tone={toneOf(server)}>
            {server}
          </li>
        ))}
        {missed > 0 && <li data-tone="down">{text.missed(missed)}</li>}
      </ul>
    </section>
  );
}
