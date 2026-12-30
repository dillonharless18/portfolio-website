// Sliding-window rate limiter kept in memory.
// On serverless hosting each running instance has its own memory, so this slows abuse down
// rather than guaranteeing a hard cap. A hard cap needs a shared store or a firewall rule.

type Options = {
  limit: number
  windowMs: number
  now?: () => number
}

export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number }

// Forget idle callers once the table grows past this, so memory stays bounded.
const MAX_TRACKED_KEYS = 5000

export const createRateLimiter = ({ limit, windowMs, now = Date.now }: Options) => {
  const hitsByKey = new Map<string, number[]>()

  const dropExpired = (currentTime: number) => {
    for (const [key, hits] of hitsByKey) {
      if (hits.every((hit) => currentTime - hit >= windowMs)) hitsByKey.delete(key)
    }
  }

  return (key: string): RateLimitResult => {
    const currentTime = now()
    const recentHits = (hitsByKey.get(key) ?? []).filter((hit) => currentTime - hit < windowMs)

    if (recentHits.length >= limit) {
      hitsByKey.set(key, recentHits)
      const oldestHit = recentHits[0]
      return { allowed: false, retryAfterSeconds: Math.ceil((oldestHit + windowMs - currentTime) / 1000) }
    }

    recentHits.push(currentTime)
    hitsByKey.set(key, recentHits)
    if (hitsByKey.size > MAX_TRACKED_KEYS) dropExpired(currentTime)
    return { allowed: true }
  }
}
