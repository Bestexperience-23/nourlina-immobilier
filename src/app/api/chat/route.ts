import { NextResponse } from 'next/server';
import {
  FunctionCallingConfigMode,
  GoogleGenAI,
  ThinkingLevel,
  type Content,
  type Part,
} from '@google/genai';
import { getMadToEurRate, getPropertyDetails } from '@/lib/chat/catalog';
import { getConciergeServiceStatus } from '@/lib/conciergeStatus';
import {
  buildConciergeSystemPrompt,
  cleanDarijaReply,
  detectMessageLanguage,
  detectUserTextLanguage,
} from '@/lib/chat/prompt';
import { checkDistributedRateLimits, extractClientIp } from '@/lib/chat/rateLimit';
import {
  CHAT_FUNCTION_DECLARATIONS,
  executeChatTool,
  type ToolExecutionContext,
} from '@/lib/chat/tools';
import type {
  AudioInputPayload,
  ChatApiResponse,
  ChatErrorCode,
  ChatHistoryItem,
  ChatRequestPayload,
} from '@/lib/chat/types';
import { buildFallbackWhatsappUrl } from '@/lib/chat/whatsapp';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MAX_RAW_BODY_BYTES = 3_100_000;
const MAX_HISTORY_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 1500;
const MAX_AUDIO_BASE64_LENGTH = 2_800_000;
const MAX_AUDIO_DURATION_SEC = 60;
const ALLOWED_AUDIO_MIME_TYPES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
  'audio/mpeg',
  'audio/aac',
  'audio/x-m4a',
]);
const TRANSCRIPTION_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
] as const;
const MAX_TOOL_ROUNDS = 5;
const GEMINI_CALL_TIMEOUT_MS = 9_500;
const TRANSCRIPTION_TIMEOUT_MS = 10_000;
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-4-hydrogen',
] as const;
const DARIJA_PRIORITY_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
] as const;

function buildModelCandidates(
  configuredModel: string | undefined,
  inferredLanguage: string | null
): string[] {
  const candidates: string[] = [];

  if (inferredLanguage === 'darija') {
    for (const model of DARIJA_PRIORITY_MODELS) {
      if (!candidates.includes(model)) {
        candidates.push(model);
      }
    }
    const trimmed = configuredModel?.trim();
    if (trimmed && !candidates.includes(trimmed)) {
      candidates.push(trimmed);
    }
    return candidates;
  }

  const trimmed = configuredModel?.trim();
  if (trimmed) {
    candidates.push(trimmed);
  } else {
    candidates.push(DEFAULT_GEMINI_MODEL);
  }
  for (const fallback of FALLBACK_GEMINI_MODELS) {
    if (!candidates.includes(fallback)) {
      candidates.push(fallback);
    }
  }
  return candidates;
}

function getThinkingConfigForModel(
  modelName: string
): { thinkingLevel: ThinkingLevel } | undefined {
  if (
    modelName.startsWith('gemini-3.1') ||
    modelName.startsWith('gemini-3.5') ||
    modelName.startsWith('gemini-3.6')
  ) {
    return { thinkingLevel: ThinkingLevel.MINIMAL };
  }
  if (modelName.startsWith('gemini-3') || modelName.startsWith('gemini-4')) {
    return { thinkingLevel: ThinkingLevel.LOW };
  }
  return undefined;
}

function isRetryableModelError(err: unknown): boolean {
  if (err instanceof Error) {
    const errName = err.name.toLowerCase();
    if (errName === 'aborterror' || errName === 'timeouterror') {
      return true;
    }
  }
  if (!isRecord(err)) return false;
  const status = typeof err.status === 'number' ? err.status : 0;
  const message = typeof err.message === 'string' ? err.message.toLowerCase() : '';
  return (
    status === 404 ||
    status === 429 ||
    status === 503 ||
    message.includes('not_found') ||
    message.includes('no longer available') ||
    message.includes('unavailable') ||
    message.includes('high demand') ||
    message.includes('thinking level') ||
    message.includes('resource_exhausted') ||
    message.includes('aborted') ||
    message.includes('timeout')
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

type ParseResult =
  | { ok: true; data: ChatRequestPayload }
  | { ok: false; error: string; uiLanguage: 'fr' | 'en' };

function parseAudioInput(
  rawAudio: unknown,
  uiLanguage: 'fr' | 'en'
): { ok: true; data: AudioInputPayload | undefined } | { ok: false; error: string } {
  if (rawAudio === undefined || rawAudio === null) {
    return { ok: true, data: undefined };
  }
  if (!isRecord(rawAudio)) {
    return {
      ok: false,
      error: uiLanguage === 'en' ? 'Invalid voice payload.' : 'Format audio invalide.',
    };
  }

  const rawBase64 = typeof rawAudio.base64 === 'string' ? rawAudio.base64.replace(/\s+/g, '') : '';
  const rawMime = typeof rawAudio.mimeType === 'string' ? rawAudio.mimeType : '';
  const baseMime = rawMime.split(';')[0]?.trim().toLowerCase() || '';

  if (!rawBase64 || rawBase64.length > MAX_AUDIO_BASE64_LENGTH || !/^[A-Za-z0-9+/=]+$/.test(rawBase64)) {
    return {
      ok: false,
      error:
        uiLanguage === 'en'
          ? 'The voice message is too long or invalid (max 45 seconds).'
          : 'Le message vocal est invalide ou trop long (45 secondes max).',
    };
  }

  if (!ALLOWED_AUDIO_MIME_TYPES.has(baseMime)) {
    return {
      ok: false,
      error:
        uiLanguage === 'en'
          ? 'Unsupported browser audio format. Please type your message or use WhatsApp.'
          : 'Format audio non pris en charge par votre navigateur. Vous pouvez écrire votre message ou contacter Meriem sur WhatsApp.',
    };
  }

  const durationSec =
    typeof rawAudio.durationSec === 'number' && Number.isFinite(rawAudio.durationSec)
      ? rawAudio.durationSec
      : undefined;
  if (durationSec !== undefined && (durationSec <= 0 || durationSec > MAX_AUDIO_DURATION_SEC)) {
    return {
      ok: false,
      error:
        uiLanguage === 'en'
          ? 'Voice message duration must be under 60 seconds.'
          : 'La durée du message vocal doit être inférieure à 60 secondes.',
    };
  }

  return {
    ok: true,
    data: {
      base64: rawBase64,
      mimeType: baseMime,
      durationSec,
    },
  };
}

function parseChatRequestPayload(raw: unknown): ParseResult {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Requête invalide.', uiLanguage: 'fr' };
  }

  const uiLanguage: 'fr' | 'en' = raw.uiLanguage === 'en' ? 'en' : 'fr';

  const audioParsed = parseAudioInput(raw.audioInput, uiLanguage);
  if (!audioParsed.ok) {
    return { ok: false, error: audioParsed.error, uiLanguage };
  }
  const audioInput = audioParsed.data;

  if (!Array.isArray(raw.messages)) {
    return {
      ok: false,
      error:
        uiLanguage === 'en'
          ? 'Please enter a message to begin.'
          : 'Veuillez saisir un message pour démarrer la conversation.',
      uiLanguage,
    };
  }

  const totalCount = raw.messages.length + (audioInput ? 1 : 0);
  if (totalCount === 0) {
    return {
      ok: false,
      error:
        uiLanguage === 'en'
          ? 'Please enter a message to begin.'
          : 'Veuillez saisir un message pour démarrer la conversation.',
      uiLanguage,
    };
  }

  if (totalCount > MAX_HISTORY_MESSAGES) {
    return {
      ok: false,
      error:
        uiLanguage === 'en'
          ? 'This session has reached its history limit. Please open a fresh session or continue on WhatsApp with Meriem.'
          : 'La conversation a atteint la limite de session. Vous pouvez réinitialiser le chat ou poursuivre directement sur WhatsApp avec Meriem.',
      uiLanguage,
    };
  }

  const normalizedMessages: ChatHistoryItem[] = [];
  for (const item of raw.messages) {
    if (!isRecord(item)) {
      return { ok: false, error: 'Format de message invalide.', uiLanguage };
    }
    const role = item.role;
    const content = typeof item.content === 'string' ? item.content.trim() : '';

    if (role !== 'user' && role !== 'assistant') {
      return { ok: false, error: 'Rôle de message invalide.', uiLanguage };
    }

    if (content.length === 0 || content.length > MAX_MESSAGE_LENGTH) {
      return {
        ok: false,
        error:
          uiLanguage === 'en'
            ? `Each message must be between 1 and ${MAX_MESSAGE_LENGTH} characters.`
            : `Chaque message doit contenir entre 1 et ${MAX_MESSAGE_LENGTH} caractères.`,
        uiLanguage,
      };
    }

    normalizedMessages.push({ role, content });
  }

  if (!audioInput) {
    const lastMessage = normalizedMessages[normalizedMessages.length - 1];
    if (!lastMessage || lastMessage.role !== 'user') {
      return {
        ok: false,
        error:
          uiLanguage === 'en'
            ? 'The last message must come from the visitor.'
            : 'Le dernier message doit provenir du visiteur.',
        uiLanguage,
      };
    }
  }

  const rawSlug =
    typeof raw.currentPropertySlug === 'string'
      ? raw.currentPropertySlug.trim().slice(0, 180)
      : undefined;
  const currentPropertySlug =
    rawSlug && /^[a-zA-Z0-9_-]+$/.test(rawSlug) ? rawSlug : undefined;

  const currentPath =
    typeof raw.currentPath === 'string' && raw.currentPath.startsWith('/')
      ? raw.currentPath.trim().slice(0, 200)
      : undefined;

  return {
    ok: true,
    data: {
      messages: normalizedMessages,
      audioInput,
      currentPropertySlug,
      currentPath,
      uiLanguage,
    },
  };
}

function buildErrorMessages(
  code: ChatErrorCode,
  uiLanguage: 'fr' | 'en'
): string {
  if (uiLanguage === 'en') {
    switch (code) {
      case 'RATE_LIMITED':
        return 'Too many requests in a short time. Please wait a moment or continue directly with Meriem on WhatsApp.';
      case 'SERVICE_PAUSED':
      case 'MISSING_API_KEY':
      case 'INVALID_API_KEY':
      case 'MODEL_UNAVAILABLE':
        return 'Our digital concierge is temporarily unavailable. You can reach Meriem directly on WhatsApp for immediate assistance.';
      case 'BAD_REQUEST':
      default:
        return 'Unable to process your request. You can continue directly with Meriem on WhatsApp.';
    }
  }

  switch (code) {
    case 'RATE_LIMITED':
      return 'Vous avez envoyé plusieurs messages rapidement. Patientez quelques instants ou poursuivez directement avec Meriem sur WhatsApp.';
    case 'SERVICE_PAUSED':
    case 'MISSING_API_KEY':
    case 'INVALID_API_KEY':
    case 'MODEL_UNAVAILABLE':
      return 'Le concierge digital est momentanément indisponible. Vous pouvez échanger directement avec Meriem sur WhatsApp.';
    case 'BAD_REQUEST':
    default:
      return 'Impossible de traiter votre demande. Vous pouvez contacter Meriem directement sur WhatsApp.';
  }
}

function classifyGeminiError(err: unknown): ChatErrorCode {
  if (!isRecord(err)) return 'MODEL_UNAVAILABLE';
  const status = typeof err.status === 'number' ? err.status : 0;
  const message = typeof err.message === 'string' ? err.message.toLowerCase() : '';

  if (
    status === 401 ||
    status === 403 ||
    message.includes('api_key_invalid') ||
    message.includes('api key not valid') ||
    message.includes('permission_denied') ||
    message.includes('unauthenticated')
  ) {
    return 'INVALID_API_KEY';
  }
  if (status === 429 || message.includes('resource_exhausted') || message.includes('quota')) {
    return 'RATE_LIMITED';
  }
  return 'MODEL_UNAVAILABLE';
}

function toGeminiContents(messages: ChatHistoryItem[]): Content[] {
  // Drop any leading assistant greetings so Gemini contents start with a user turn
  const firstUserIdx = messages.findIndex((m) => m.role === 'user');
  const sliced = firstUserIdx >= 0 ? messages.slice(firstUserIdx) : messages;

  return sliced.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));
}

async function transcribeVoiceInput(
  ai: GoogleGenAI,
  audioInput: AudioInputPayload
): Promise<string> {
  const prompt =
    'Listen carefully to this visitor voice message for a Marrakech real estate agency. It may be in French, English, Spanish, Arabic, or Moroccan Darija. Transcribe verbatim what the speaker said in the exact language spoken (if Moroccan Darija or Arabic, transcribe cleanly in Arabic script). Output ONLY the plain transcript text with no quotes, labels, or commentary. If there is only silence or noise with no intelligible speech, output exactly: EMPTY_AUDIO';

  let lastErr: unknown = null;
  for (let idx = 0; idx < TRANSCRIPTION_MODELS.length; idx++) {
    const modelName = TRANSCRIPTION_MODELS[idx];
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              {
                inlineData: {
                  data: audioInput.base64,
                  mimeType: audioInput.mimeType,
                },
              },
            ],
          },
        ],
        config: {
          thinkingConfig: getThinkingConfigForModel(modelName),
          abortSignal: AbortSignal.timeout(TRANSCRIPTION_TIMEOUT_MS),
          temperature: 0,
          maxOutputTokens: 300,
        },
      });
      return (response.text || '').trim().slice(0, MAX_MESSAGE_LENGTH);
    } catch (err) {
      lastErr = err;
      if (idx < TRANSCRIPTION_MODELS.length - 1 && isRetryableModelError(err)) {
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

function buildSecurityHeaders(extra?: HeadersInit): Headers {
  const headers = new Headers(extra);
  headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  headers.set('Pragma', 'no-cache');
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return headers;
}

function chatJson(
  body: ChatApiResponse,
  status: number,
  extraHeaders?: HeadersInit
): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: buildSecurityHeaders(extraHeaders),
  });
}

function isAllowedRequestOrigin(request: Request): boolean {
  const secFetchSite = request.headers.get('sec-fetch-site')?.toLowerCase();
  if (secFetchSite === 'cross-site') {
    return false;
  }

  const originHeader = request.headers.get('origin')?.trim();
  if (!originHeader) {
    return true;
  }

  let originHost = '';
  try {
    originHost = new URL(originHeader).host.toLowerCase();
  } catch {
    return false;
  }

  const trustedHosts = new Set<string>([
    'nourlina-immobilier.ma',
    'www.nourlina-immobilier.ma',
  ]);

  const forwardedHost = request.headers
    .get('x-forwarded-host')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  if (forwardedHost) {
    trustedHosts.add(forwardedHost);
  }
  const directHost = request.headers.get('host')?.trim().toLowerCase();
  if (directHost) {
    trustedHosts.add(directHost);
  }

  for (const envHost of [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]) {
    const clean = envHost?.trim().toLowerCase();
    if (clean) trustedHosts.add(clean);
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) {
    try {
      trustedHosts.add(new URL(siteUrl).host.toLowerCase());
    } catch {
      // Ignore malformed optional env URL
    }
  }

  return trustedHosts.has(originHost);
}

export async function POST(request: Request) {
  if (!isAllowedRequestOrigin(request)) {
    const body: ChatApiResponse = {
      ok: false,
      code: 'BAD_REQUEST',
      error: 'Accès non autorisé depuis cette origine.',
      fallbackWhatsappUrl: buildFallbackWhatsappUrl('fr'),
    };
    return chatJson(body, 403);
  }

  const contentType = request.headers.get('content-type')?.toLowerCase() || '';
  if (!contentType.includes('application/json')) {
    const body: ChatApiResponse = {
      ok: false,
      code: 'BAD_REQUEST',
      error: 'Type de contenu invalide.',
      fallbackWhatsappUrl: buildFallbackWhatsappUrl('fr'),
    };
    return chatJson(body, 415);
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const parsedLength = Number(contentLengthHeader);
    if (Number.isFinite(parsedLength) && parsedLength > MAX_RAW_BODY_BYTES) {
      const body: ChatApiResponse = {
        ok: false,
        code: 'BAD_REQUEST',
        error: 'Requête trop volumineuse.',
        fallbackWhatsappUrl: buildFallbackWhatsappUrl('fr'),
      };
      return chatJson(body, 413);
    }
  }

  let rawBody: unknown;
  try {
    const rawText = await request.text();
    if (rawText.length > MAX_RAW_BODY_BYTES) {
      const body: ChatApiResponse = {
        ok: false,
        code: 'BAD_REQUEST',
        error: 'Requête trop volumineuse.',
        fallbackWhatsappUrl: buildFallbackWhatsappUrl('fr'),
      };
      return chatJson(body, 413);
    }
    rawBody = JSON.parse(rawText);
  } catch {
    const body: ChatApiResponse = {
      ok: false,
      code: 'BAD_REQUEST',
      error: 'Requête JSON invalide.',
      fallbackWhatsappUrl: buildFallbackWhatsappUrl('fr'),
    };
    return chatJson(body, 400);
  }

  const parsed = parseChatRequestPayload(rawBody);
  if (!parsed.ok) {
    const body: ChatApiResponse = {
      ok: false,
      code: 'BAD_REQUEST',
      error: parsed.error,
      fallbackWhatsappUrl: buildFallbackWhatsappUrl(parsed.uiLanguage),
    };
    return chatJson(body, 400);
  }

  const {
    messages,
    audioInput,
    currentPropertySlug,
    currentPath,
    uiLanguage = 'fr',
  } = parsed.data;
  const fallbackWhatsappUrl = buildFallbackWhatsappUrl(uiLanguage, currentPropertySlug);

  const conciergeStatus = getConciergeServiceStatus();
  if (!conciergeStatus.isEnabledBySchedule) {
    const body: ChatApiResponse = {
      ok: false,
      code: 'SERVICE_PAUSED',
      error: buildErrorMessages('SERVICE_PAUSED', uiLanguage),
      fallbackWhatsappUrl,
    };
    return chatJson(body, 503);
  }

  // Protect Gemini quota across all instances with distributed Upstash Redis (or in-memory fallback)
  const clientIp = extractClientIp(request);
  const rateCheck = await checkDistributedRateLimits({
    clientIp,
    hasAudio: Boolean(audioInput),
  });

  if (!rateCheck.allowed) {
    const body: ChatApiResponse = {
      ok: false,
      code: 'RATE_LIMITED',
      error: buildErrorMessages('RATE_LIMITED', uiLanguage),
      fallbackWhatsappUrl,
    };
    return chatJson(body, 429, {
      'Retry-After': String(rateCheck.retryAfterSeconds),
    });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const body: ChatApiResponse = {
      ok: false,
      code: 'MISSING_API_KEY',
      error: buildErrorMessages('MISSING_API_KEY', uiLanguage),
      fallbackWhatsappUrl,
    };
    return chatJson(body, 503);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    let userTranscript: string | undefined;
    const effectiveMessages: ChatHistoryItem[] = [...messages];

    if (audioInput) {
      const transcribed = await transcribeVoiceInput(ai, audioInput);
      if (!transcribed || transcribed === 'EMPTY_AUDIO') {
        const body: ChatApiResponse = {
          ok: false,
          code: 'BAD_REQUEST',
          error:
            uiLanguage === 'en'
              ? 'We could not hear a clear voice message. Please try speaking closer to the microphone or type your question.'
              : 'Le message vocal n’était pas assez audible. Réessayez près du micro ou écrivez votre message.',
          fallbackWhatsappUrl,
        };
        return chatJson(body, 400);
      }
      userTranscript = transcribed;
      effectiveMessages.push({ role: 'user', content: transcribed });
    }

    const lastUserContent = effectiveMessages[effectiveMessages.length - 1]?.content || '';
    const inferredUserLanguage = detectUserTextLanguage(lastUserContent);
    const modelCandidates = buildModelCandidates(
      process.env.GEMINI_MODEL,
      inferredUserLanguage
    );

    const currentProperty = currentPropertySlug
      ? await getPropertyDetails(currentPropertySlug)
      : null;

    const systemInstruction = buildConciergeSystemPrompt({
      currentProperty,
      currentPath,
      uiLanguage,
      exchangeRate: getMadToEurRate(),
    });

    let finalReply = '';
    let finalToolCtx: ToolExecutionContext = {
      properties: [],
      handoff: null,
      detectedToolLanguage: null,
      inferredUserLanguage,
    };
    let lastError: unknown = null;

    for (let idx = 0; idx < modelCandidates.length; idx++) {
      const modelName = modelCandidates[idx];
      const contents: Content[] = toGeminiContents(effectiveMessages);
      const toolCtx: ToolExecutionContext = {
        properties: [],
        handoff: null,
        detectedToolLanguage: null,
        inferredUserLanguage,
      };
      let candidateReply = '';

      const modelThinkingConfig = getThinkingConfigForModel(modelName);

      try {
        for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
          const response = await ai.models.generateContent({
            model: modelName,
            contents,
            config: {
              systemInstruction,
              tools: [{ functionDeclarations: CHAT_FUNCTION_DECLARATIONS }],
              toolConfig: {
                functionCallingConfig: {
                  mode: FunctionCallingConfigMode.AUTO,
                },
              },
              thinkingConfig: modelThinkingConfig,
              abortSignal: AbortSignal.timeout(GEMINI_CALL_TIMEOUT_MS),
              temperature: 0.35,
              maxOutputTokens: 900,
            },
          });

          const functionCalls = response.functionCalls;
          if (!functionCalls || functionCalls.length === 0) {
            candidateReply = (response.text || '').trim();
            break;
          }

          const modelContent: Content = response.candidates?.[0]?.content ?? {
            role: 'model',
            parts: functionCalls.map((fc) => ({ functionCall: fc })),
          };
          contents.push(modelContent);

          const responseParts: Part[] = [];
          for (const fc of functionCalls) {
            const fnName = fc.name || '';
            const fnArgs = isRecord(fc.args) ? fc.args : {};
            const toolResult = await executeChatTool(fnName, fnArgs, toolCtx);

            responseParts.push({
              functionResponse: {
                id: fc.id,
                name: fnName,
                response: toolResult,
              },
            });
          }

          contents.push({
            role: 'user',
            parts: responseParts,
          });
        }

        // If the loop exited right after tool calls without a text synthesis, request final text only
        if (!candidateReply) {
          const finalResponse = await ai.models.generateContent({
            model: modelName,
            contents,
            config: {
              systemInstruction,
              tools: [{ functionDeclarations: CHAT_FUNCTION_DECLARATIONS }],
              toolConfig: {
                functionCallingConfig: {
                  mode: FunctionCallingConfigMode.NONE,
                },
              },
              thinkingConfig: modelThinkingConfig,
              abortSignal: AbortSignal.timeout(GEMINI_CALL_TIMEOUT_MS),
              temperature: 0.35,
              maxOutputTokens: 800,
            },
          });
          candidateReply = (finalResponse.text || '').trim();
        }

        finalReply = candidateReply;
        finalToolCtx = toolCtx;
        lastError = null;
        break;
      } catch (candidateErr) {
        lastError = candidateErr;
        const hasMoreCandidates = idx < modelCandidates.length - 1;
        if (hasMoreCandidates && isRetryableModelError(candidateErr)) {
          continue;
        }
        throw candidateErr;
      }
    }

    if (lastError) {
      throw lastError;
    }

    if (!finalReply) {
      const body: ChatApiResponse = {
        ok: false,
        code: 'MODEL_UNAVAILABLE',
        error: buildErrorMessages('MODEL_UNAVAILABLE', uiLanguage),
        fallbackWhatsappUrl,
      };
      return chatJson(body, 502);
    }

    const detectedLanguage = detectMessageLanguage(
      lastUserContent,
      finalReply,
      finalToolCtx.detectedToolLanguage,
      uiLanguage
    );

    const sanitizedReply =
      detectedLanguage === 'darija' ? cleanDarijaReply(finalReply) : finalReply;

    const body: ChatApiResponse = {
      ok: true,
      reply: sanitizedReply,
      userTranscript,
      detectedLanguage,
      properties: finalToolCtx.properties,
      handoff: finalToolCtx.handoff,
    };

    return chatJson(body, 200);
  } catch (err) {
    const code = classifyGeminiError(err);
    // Log strictly the non-PII classification code without user prompt or key details
    console.error('Nourlina Concierge request failed:', code);

    const status = code === 'RATE_LIMITED' ? 429 : 503;
    const body: ChatApiResponse = {
      ok: false,
      code,
      error: buildErrorMessages(code, uiLanguage),
      fallbackWhatsappUrl,
    };
    return chatJson(body, status);
  }
}
