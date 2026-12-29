import "server-only";

const WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, number[]>();

/**
 * Basic sliding window, held in memory per server instance. Enough for a demo.
 * Use a shared store such as Redis in production, where instances come and go.
 */
export function isRateLimited(key: string, limit: number, now = Date.now()): boolean {
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times.every((t) => now - t > WINDOW_MS)) hits.delete(k);
  }
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return true;
  }
  hits.set(key, [...recent, now]);
  return false;
}
