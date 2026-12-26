import { useEffect, useState } from 'react';
import { type HealthSample, sampleHealth } from '../api/health';

const INTERVAL_MS = 2000;
export const SAMPLE_LIMIT = 30;

/** The most recent health samples, oldest first. */
export function useHealthSamples(): HealthSample[] {
  const [samples, setSamples] = useState<HealthSample[]>([]);

  useEffect(() => {
    let timer: number;
    let active = true;

    async function run() {
      const sample = await sampleHealth();
      if (!active) {
        return;
      }
      setSamples((current) => [...current, sample].slice(-SAMPLE_LIMIT));
      timer = window.setTimeout(run, INTERVAL_MS);
    }

    void run();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  return samples;
}
