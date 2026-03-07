export interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

interface RateLimitRecord {
  count: number;
  expiresAt: number;
}

const MAX_CACHE_SIZE = 10_000;
const CLEANUP_INTERVAL_MS = 60 * 1000;

class InMemoryRateLimiter {
  private cache: Map<string, RateLimitRecord>;
  private lastCleanup: number;

  constructor() {
    this.cache = new Map();
    this.lastCleanup = Date.now();
  }

  /**
   * Checks if an identifier (like an IP address) has exceeded its rate limit.
   * Returns true if request is allowed, false if limit exceeded.
   */
  limit(identifier: string, options: RateLimitOptions): boolean {
    const now = Date.now();

    if (
      now - this.lastCleanup > CLEANUP_INTERVAL_MS ||
      this.cache.size > MAX_CACHE_SIZE
    ) {
      this.cleanup(now);
    }

    const record = this.cache.get(identifier);

    if (!record || now > record.expiresAt) {
      this.cache.set(identifier, {
        count: 1,
        expiresAt: now + options.windowMs,
      });
      return true;
    }

    if (record.count >= options.limit) {
      return false;
    }

    record.count++;
    return true;
  }

  private cleanup(now: number) {
    for (const [key, record] of this.cache) {
      if (now > record.expiresAt) {
        this.cache.delete(key);
      }
    }
    this.lastCleanup = now;
  }
}

const globalForRateLimiter = global as unknown as {
  limiter: InMemoryRateLimiter | undefined;
};

export const rateLimiter =
  globalForRateLimiter.limiter ?? new InMemoryRateLimiter();

if (process.env.NODE_ENV !== "production") {
  globalForRateLimiter.limiter = rateLimiter;
}
