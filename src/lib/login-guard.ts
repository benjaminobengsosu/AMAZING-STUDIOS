/**
 * Failed-login tracking with a lockout window.
 *
 * Four consecutive wrong passwords lock the account for fifteen minutes. That
 * lockout is what gives the "request a reset code" prompt a reason to exist:
 * without it an attacker could keep guessing, and with it there is a defined
 * path back in.
 *
 * Failures accumulate inside a 15-minute window and reset once that window
 * elapses, so an old typo does not count against a later attempt. In-memory
 * and per-instance, matching the rate limiter — correct for the single server
 * this app runs on, and needing a shared store if you scale out.
 */

const MAX_FAILURES = 4;
const LOCKOUT_MS = 15 * 60 * 1000;
const FAILURE_WINDOW_MS = 15 * 60 * 1000;
const MAX_TRACKED = 5_000;

type Entry = {
  failures: number;
  lastFailureAt: number;
  lockedUntil: number;
};

const entries = new Map<string, Entry>();

export type LockState = {
  locked: boolean;
  retryAfterSeconds: number;
  failures: number;
  attemptsLeft: number;
};

function state(entry: Entry | undefined, now: number): LockState {
  if (!entry) {
    return {
      locked: false,
      retryAfterSeconds: 0,
      failures: 0,
      attemptsLeft: MAX_FAILURES,
    };
  }

  if (entry.lockedUntil > now) {
    return {
      locked: true,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((entry.lockedUntil - now) / 1000),
      ),
      failures: entry.failures,
      attemptsLeft: 0,
    };
  }

  return {
    locked: false,
    retryAfterSeconds: 0,
    failures: entry.failures,
    attemptsLeft: Math.max(0, MAX_FAILURES - entry.failures),
  };
}

/** Reports the current state without changing it. */
export function checkLockout(key: string): LockState {
  const now = Date.now();

  if (entries.size > MAX_TRACKED) {
    for (const [k, v] of entries) {
      if (now - v.lastFailureAt > FAILURE_WINDOW_MS && v.lockedUntil <= now) {
        entries.delete(k);
      }
    }
  }

  const entry = entries.get(key);
  if (!entry) return state(undefined, now);

  // Stale failures from an earlier window no longer count.
  if (
    entry.lockedUntil <= now &&
    now - entry.lastFailureAt > FAILURE_WINDOW_MS
  ) {
    entries.delete(key);
    return state(undefined, now);
  }

  return state(entry, now);
}

/** Records a failure and returns the resulting state. */
export function recordFailure(key: string): LockState {
  const now = Date.now();
  const existing = entries.get(key);

  const entry: Entry =
    existing && now - existing.lastFailureAt <= FAILURE_WINDOW_MS
      ? existing
      : { failures: 0, lastFailureAt: 0, lockedUntil: 0 };

  entry.failures += 1;
  entry.lastFailureAt = now;
  if (entry.failures >= MAX_FAILURES) {
    entry.lockedUntil = now + LOCKOUT_MS;
  }

  entries.set(key, entry);
  return state(entry, now);
}

/** Clears failures after a successful authentication. */
export function clearFailures(key: string): void {
  entries.delete(key);
}

export const LOGIN_MAX_FAILURES = MAX_FAILURES;
export const LOGIN_LOCKOUT_SECONDS = Math.round(LOCKOUT_MS / 1000);
