import { useState } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { type FailureId, FAILURES, type MachineId } from '../lib/measurements';
import './FailureExplorer.css';

const TIERS: { id: 'balancer' | 'app' | 'database' | 'backup'; machines: MachineId[] }[] = [
  { id: 'balancer', machines: ['lb1', 'lb2'] },
  { id: 'app', machines: ['app1', 'app2'] },
  { id: 'database', machines: ['db1', 'db2'] },
  { id: 'backup', machines: ['backup'] },
];

/** Breaks one part of the system on paper and shows what takes over, with the time measured for real. */
export function FailureExplorer() {
  const { language, content } = useLanguage();
  const text = content.resilience;
  const [chosen, setChosen] = useState<FailureId>('database');
  const failure = FAILURES[chosen];

  function stateOf(machine: MachineId) {
    if (failure.down.includes(machine)) {
      return chosen === 'deletion' ? 'emptied' : 'down';
    }
    return failure.takesOver === machine ? 'takesOver' : 'healthy';
  }

  return (
    <div className="failures">
      <h3>{text.question}</h3>
      <div className="failures__choices" role="group" aria-label={text.question}>
        {(Object.keys(FAILURES) as FailureId[]).map((id) => (
          <button key={id} type="button" aria-pressed={id === chosen} onClick={() => setChosen(id)}>
            {text.failures[id].name}
          </button>
        ))}
      </div>
      <div className="failures__result">
        <ol className="failures__tiers">
          {TIERS.map((tier) => (
            <li key={tier.id}>
              <h4>{text.tiers[tier.id]}</h4>
              {tier.machines.map((machine) => (
                <p key={machine} className="failures__machine" data-state={stateOf(machine)}>
                  {machine !== 'backup' && <strong>{machine}</strong>}
                  {text[stateOf(machine)]}
                </p>
              ))}
            </li>
          ))}
        </ol>
        <div className="failures__time" aria-live="polite">
          <p className="failures__seconds">{text.seconds(failure.seconds.toLocaleString(language))}</p>
          <div className="failures__bar" aria-hidden="true">
            <span style={{ width: `${(failure.seconds / failure.limitSeconds) * 100}%` }} />
          </div>
          <p className="failures__limit">{text.limit(text.failures[chosen].limit)}</p>
          <p className="failures__effect">{text.failures[chosen].effect}</p>
        </div>
      </div>
      <p className="failures__note">{text.measured}</p>
    </div>
  );
}
