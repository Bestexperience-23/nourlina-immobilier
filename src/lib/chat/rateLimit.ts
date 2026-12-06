const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 25;
const MAX_VOICE_REQUESTS_PER_WINDOW = 8;
const GLOBAL_BURST_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_GLOBAL_REQUESTS_PER_MINUTE = 120;
const MAX_TRACKED_KEYS = 5000;

interface RateEntry {
  timestamps: number[];
}

const chatStore = new Map<string, RateEntry>();
const voiceStore = new Map<string, RateEntry>();
let globalTimestamps: number[] = [];

function pruneExpired(targetStore: Map<string, RateEntry>, now: number): void {
  if (targetStore.size < MAX_TRACKED_KEYS) return;
  for (const [key, entry] of targetStore.entries()) {
    const active = entry.timestamps.filter((ts) => now - ts < WINDOW_MS);
    if (active.length === 0) {
      targetStore.delete(key);
    } else {
      entry.timestamps = active;
    }
  }
}

function checkWindowStore(
  targetStore: Map<string, RateEntry>,
  key: string,
  limit: number,
  windowMs: number,
  now: number
): RateLimitCheck {
  pruneExpired(targetStore, now);

  const existing = targetStore.get(key);
  const recent = existing
    ? existing.timestamps.filter((ts) => now - ts < windowMs)
    : [];

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    targetStore.set(key, { timestamps: recent });
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  targetStore.set(key, { timestamps: recent });

  return {
    allowed: true,
    remaining: Math.max(0, limit - recent.length),
  };
}

function parseFirstIp(headerValue: string | null): string | null {
  if (!headerValue) return null;
  const first = headerValue.split(',')[0]?.trim();
  return first ? first.slice(0, 80) : null;
}

/**
 * Extracts client IP preferring tamper-resistant edge headers set by Vercel / Cloudflare
 * before falling back to X-Forwarded-For. Zero PII is persisted or logged.
 */
export function extractClientIp(request: Request): string {
  return (
    parseFirstIp(request.headers.get('x-vercel-forwarded-for')) ||
    parseFirstIp(request.headers.get('cf-connecting-ip')) ||
    parseFirstIp(request.headers.get('x-real-ip')) ||
    parseFirstIp(request.headers.get('x-forwarded-for')) ||
    'local-client'
  );
}

export type RateLimitCheck =
  | { allowed: true; remaining: number }
  | { allowed: false; retryAfterSeconds: number };

/**
 * Sliding-window in-memory rate limiter keyed solely by client IP (zero PII stored).
 */
export function checkChatRateLimit(ip: string, now = Date.now()): RateLimitCheck {
  return checkWindowStore(chatStore, ip, MAX_REQUESTS_PER_WINDOW, WINDOW_MS, now);
}

/**
 * Stricter per-IP sliding limit for multimodal voice transcription requests.
 */
export function checkVoiceRateLimit(ip: string, now = Date.now()): RateLimitCheck {
  return checkWindowStore(voiceStore, ip, MAX_VOICE_REQUESTS_PER_WINDOW, WINDOW_MS, now);
}

/**
 * Global per-instance circuit breaker protecting Gemini API quota against distributed bursts.
 */
export function checkGlobalBurstLimit(now = Date.now()): RateLimitCheck {
  globalTimestamps = globalTimestamps.filter((ts) => now - ts < GLOBAL_BURST_WINDOW_MS);

  if (globalTimestamps.length >= MAX_GLOBAL_REQUESTS_PER_MINUTE) {
    const oldest = globalTimestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + GLOBAL_BURST_WINDOW_MS - now) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  globalTimestamps.push(now);
  return {
    allowed: true,
    remaining: Math.max(0, MAX_GLOBAL_REQUESTS_PER_MINUTE - globalTimestamps.length),
  };
}
