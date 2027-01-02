// Project PRJX | v0.4.1 | Change CHG-PRJX-20261231-001 | 31 Dec 2026
// A small "at most N times per window" counter, kept in this server instance's memory.
// Why: public endpoints need a brake on repeats. A serverless host runs several instances and restarts them, so this slows
// a flood down but is not an exact global limit.

const MAX_KEYS = 5000;
const hits = new Map<string, { count: number; resetAt: number }>();

/** True while `key` is still within `limit` calls per `windowMs`; false once it is over. */
export function allowRequest(key: string, limit: number, windowMs: number, now: number = Date.now()): boolean {
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    // Keep memory bounded when an attacker sends many different keys.
    if (hits.size >= MAX_KEYS) hits.delete(hits.keys().next().value as string);
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

/** The visitor's address as the hosting platform reports it; "unknown" when there is none. */
export function clientAddress(headers: Headers): string {
  return headers.get("x-real-ip")?.trim() || headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export function resetRateLimits(): void {
  hits.clear();
}
