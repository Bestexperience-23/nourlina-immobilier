import { createHash } from 'node:crypto';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 25;
const MAX_VOICE_REQUESTS_PER_WINDOW = 8;
const GLOBAL_BURST_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_GLOBAL_REQUESTS_PER_MINUTE = 120;
const MAX_TRACKED_KEYS = 5000;
const REDIS_TIMEOUT_MS = 1500;

interface RateEntry {
  timestamps: number[];
}

const chatStore = new Map<string, RateEntry>();
const voiceStore = new Map<string, RateEntry>();
let globalTimestamps: number[] = [];

interface DistributedLimiters {
  chat: Ratelimit;
  voice: Ratelimit;
  global: Ratelimit;
}

let cachedLimiters: DistributedLimiters | null | undefined;
let cachedEnvSignature = '';

function resolveRedisCredentials(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ''
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ''
  ).trim();

  if (!url || !token) return null;
  return { url, token };
}

/**
 * Lazy initialization prevents Next.js build-time failures before Upstash env vars exist.
 */
function getDistributedLimiters(): DistributedLimiters | null {
  const creds = resolveRedisCredentials();
  if (!creds) {
    cachedLimiters = null;
    cachedEnvSignature = '';
    return null;
  }

  const signature = `${creds.url}:${creds.token.length}`;
  if (cachedLimiters && cachedEnvSignature === signature) {
    return cachedLimiters;
  }

  const redis = new Redis({
    url: creds.url,
    token: creds.token,
  });

  const ephemeralCache = new Map<string, number>();

  cachedLimiters = {
    chat: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(MAX_REQUESTS_PER_WINDOW, '10 m'),
      prefix: 'nourlina:rl:chat',
      ephemeralCache,
      timeout: REDIS_TIMEOUT_MS,
      analytics: false,
    }),
    voice: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(MAX_VOICE_REQUESTS_PER_WINDOW, '10 m'),
      prefix: 'nourlina:rl:voice',
      ephemeralCache: new Map<string, number>(),
      timeout: REDIS_TIMEOUT_MS,
      analytics: false,
    }),
    global: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(MAX_GLOBAL_REQUESTS_PER_MINUTE, '1 m'),
      prefix: 'nourlina:rl:global',
      ephemeralCache: false,
      timeout: REDIS_TIMEOUT_MS,
      analytics: false,
    }),
  };
  cachedEnvSignature = signature;

  return cachedLimiters;
}

export function isDistributedRateLimitConfigured(): boolean {
  return resolveRedisCredentials() !== null;
}

function hashClientIp(ip: string): string {
  const salt = (process.env.RATE_LIMIT_SALT || 'nourlina-marrakech-rl').trim();
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 24);
}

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

function checkLocalFallbackLimits(clientIp: string, hasAudio: boolean): RateLimitCheck {
  const globalCheck = checkGlobalBurstLimit();
  if (!globalCheck.allowed) return globalCheck;

  const chatCheck = checkChatRateLimit(clientIp);
  if (!chatCheck.allowed) return chatCheck;

  if (hasAudio) {
    const voiceCheck = checkVoiceRateLimit(clientIp);
    if (!voiceCheck.allowed) return voiceCheck;
  }

  return chatCheck;
}

/**
 * Multi-instance distributed rate limiter backed by Upstash Redis when configured
 * (storing strictly one-way SHA-256 hashed keys with auto-expiring TTL), with
 * seamless in-memory fallback when Redis env vars are absent or unreachable.
 */
export async function checkDistributedRateLimits({
  clientIp,
  hasAudio,
}: {
  clientIp: string;
  hasAudio: boolean;
}): Promise<RateLimitCheck> {
  const limiters = getDistributedLimiters();
  if (!limiters) {
    return checkLocalFallbackLimits(clientIp, hasAudio);
  }

  const ipHash = hashClientIp(clientIp);

  try {
    const [globalRes, chatRes, voiceRes] = await Promise.all([
      limiters.global.limit('all-instances'),
      limiters.chat.limit(ipHash),
      hasAudio ? limiters.voice.limit(ipHash) : Promise.resolve(null),
    ]);

    if (
      globalRes.reason === 'timeout' ||
      chatRes.reason === 'timeout' ||
      voiceRes?.reason === 'timeout'
    ) {
      return checkLocalFallbackLimits(clientIp, hasAudio);
    }

    const failed = !globalRes.success
      ? globalRes
      : !chatRes.success
        ? chatRes
        : voiceRes && !voiceRes.success
          ? voiceRes
          : null;

    if (failed) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((failed.reset - Date.now()) / 1000)
      );
      return { allowed: false, retryAfterSeconds };
    }

    return {
      allowed: true,
      remaining: Math.min(globalRes.remaining, chatRes.remaining),
    };
  } catch {
    // Graceful availability fallback to per-instance sliding window if Redis fails
    return checkLocalFallbackLimits(clientIp, hasAudio);
  }
}
