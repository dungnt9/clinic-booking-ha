export interface HealthSample {
  id: number;
  /** Application server that answered, or null when none did. */
  server: string | null;
  latencyMs: number;
}

const TIMEOUT_MS = 4000;
let nextId = 0;

/** Asks the load balancer for a response and notes which server sent it. */
export async function sampleHealth(): Promise<HealthSample> {
  const started = performance.now();
  let server: string | null = null;
  try {
    const response = await fetch('/readyz', { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (response.ok) {
      // Added by HAProxy; missing when the API is opened directly
      server = response.headers.get('X-Served-By') ?? 'direct';
    }
  } catch {
    // An unreachable service is a valid sample, not an error
  }
  nextId += 1;
  return { id: nextId, server, latencyMs: Math.round(performance.now() - started) };
}
