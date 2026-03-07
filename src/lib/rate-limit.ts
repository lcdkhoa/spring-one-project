export interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

interface RateLimitRecord {
  count: number;
  expiresAt: number;
}

class InMemoryRateLimiter {
  private cache: Map<string, RateLimitRecord>;

  constructor() {
    this.cache = new Map();
  }

  /**
   * Checks if an identifier (like an IP address) has exceeded its rate limit.
   * Returns true if request is allowed, false if limit exceeded.
   */
  limit(identifier: string, options: RateLimitOptions): boolean {
    const now = Date.now();
    const record = this.cache.get(identifier);

    if (!record || now > record.expiresAt) {
      // First request or expired window -> set new window
      this.cache.set(identifier, {
        count: 1,
        expiresAt: now + options.windowMs,
      });
      return true;
    }

    if (record.count >= options.limit) {
      // Limit exceeded
      return false;
    }

    // Increment count
    record.count++;
    this.cache.set(identifier, record);
    return true;
  }
}

// Global instance to persist across API requests in development/serverless
const globalForRateLimiter = global as unknown as {
  limiter: InMemoryRateLimiter | undefined;
};

export const rateLimiter =
  globalForRateLimiter.limiter ?? new InMemoryRateLimiter();

if (process.env.NODE_ENV !== "production") {
  globalForRateLimiter.limiter = rateLimiter;
}
