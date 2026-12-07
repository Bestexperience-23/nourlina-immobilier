export type ConciergeAvailabilityReason = 'active' | 'disabled' | 'expired';

export interface ConciergeServiceStatus {
  /** Whether the Concierge widget & endpoint are allowed by schedule/manual toggle. */
  isEnabledBySchedule: boolean;
  /** Whether schedule allows it AND GEMINI_API_KEY is configured on this runtime. */
  isOperational: boolean;
  reason: ConciergeAvailabilityReason;
  enabledFlag: boolean;
  activeUntil: string | null;
  daysRemaining: number | null;
  hasGeminiKey: boolean;
  resendConfigured: boolean;
}

function getTodayCasablancaIso(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Casablanca',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function parseIsoDateUtcMs(isoDate: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const parsed = Date.parse(`${isoDate}T00:00:00Z`);
  if (!Number.isFinite(parsed)) return null;
  const normalized = new Date(parsed).toISOString().slice(0, 10);
  return normalized === isoDate ? parsed : null;
}

function parseEnabledFlag(raw: string | undefined): boolean {
  if (!raw) return true;
  const clean = raw.trim().toLowerCase();
  return !['false', '0', 'off', 'no', 'paused', 'disabled'].includes(clean);
}

/**
 * Evaluates Concierge IA availability and optional validity deadline (server-only env vars).
 * - CONCIERGE_ENABLED: set to 'false' to pause immediately while keeping WhatsApp live.
 * - CONCIERGE_ACTIVE_UNTIL: optional 'YYYY-MM-DD' validity date (inclusive, Africa/Casablanca).
 */
export function getConciergeServiceStatus(): ConciergeServiceStatus {
  const enabledFlag = parseEnabledFlag(process.env.CONCIERGE_ENABLED);
  const rawActiveUntil = process.env.CONCIERGE_ACTIVE_UNTIL?.trim() || '';
  const activeUntilMs = rawActiveUntil ? parseIsoDateUtcMs(rawActiveUntil) : null;
  const activeUntil = activeUntilMs !== null ? rawActiveUntil : null;

  let daysRemaining: number | null = null;
  let isExpired = false;

  if (activeUntilMs !== null) {
    const todayIso = getTodayCasablancaIso();
    const todayMs = parseIsoDateUtcMs(todayIso) ?? Date.now();
    daysRemaining = Math.round((activeUntilMs - todayMs) / 86_400_000);
    isExpired = daysRemaining < 0;
  }

  let reason: ConciergeAvailabilityReason = 'active';
  if (!enabledFlag) {
    reason = 'disabled';
  } else if (isExpired) {
    reason = 'expired';
  }

  const isEnabledBySchedule = enabledFlag && !isExpired;
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim());

  return {
    isEnabledBySchedule,
    isOperational: isEnabledBySchedule && hasGeminiKey,
    reason,
    enabledFlag,
    activeUntil,
    daysRemaining,
    hasGeminiKey,
    resendConfigured,
  };
}
