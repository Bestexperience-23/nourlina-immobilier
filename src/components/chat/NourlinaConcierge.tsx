'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowUpRight,
  Check,
  Loader2,
  MapPin,
  MessageCircle,
  MessageSquareText,
  Mic,
  RotateCcw,
  Send,
  ShieldCheck,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { useLanguage } from '@/context/LanguageContext';
import { OPEN_CONCIERGE_EVENT, type OpenConciergeDetail } from '@/lib/chat/events';
import type {
  AudioInputPayload,
  ChatApiResponse,
  ChatHistoryItem,
  ChatLanguage,
  ChatMessage,
  PropertyCardSummary,
  WhatsAppHandoffPayload,
} from '@/lib/chat/types';
import {
  analyzeRouteContext,
  CONCIERGE_STRINGS,
  getContextualPills,
  getFollowUpPills,
  type UiLanguage,
} from './conciergeConfig';

const MAX_CLIENT_HISTORY = 20;
const TEASER_DELAY_MS = 20_000;
const TEASER_SCROLL_THRESHOLD = 360;
const MAX_RECORDING_SECONDS = 45;

const emptySubscribe = () => () => {};

function getAudioRecordingSupported(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return (
    typeof navigator.mediaDevices?.getUserMedia === 'function' &&
    typeof MediaRecorder !== 'undefined'
  );
}

function selectSupportedAudioMime(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return undefined;
}

function formatRecordingTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Invalid audio encoding'));
        return;
      }
      const commaIdx = reader.result.indexOf(',');
      resolve(commaIdx >= 0 ? reader.result.slice(commaIdx + 1) : reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read audio blob'));
    reader.readAsDataURL(blob);
  });
}

function containsArabicScript(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

const LTR_BIDI_TOKEN_REGEX =
  /(?:NOUR-\d+\b|\+\d(?:[\d\u0660-\u0669]|[\s\u00A0\u202F.-](?=\d|[\u0660-\u0669]))+\d|[+-]?(?:\d|[\u0660-\u0669])+(?:(?:[\s\u00A0\u202F.,/\-\u2013\u2014]|%?\s*[-–—/]\s*)(?=\d|[\u0660-\u0669])(?:\d|[\u0660-\u0669])+)*(?:\s*(?:%|m²|€|\$|(?:MAD|EUR|DH|m2)\b))?)/gi;

function isolateLtrNumbersInRtlText(text: string, keyPrefix: string): React.ReactNode {
  const matches = Array.from(text.matchAll(LTR_BIDI_TOKEN_REGEX));
  if (matches.length === 0) {
    return text;
  }

  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  matches.forEach((match, idx) => {
    const start = match.index ?? 0;
    const token = match[0];
    if (start > cursor) {
      nodes.push(text.slice(cursor, start));
    }
    nodes.push(
      <bdi
        key={`${keyPrefix}-bdi-${idx}`}
        dir="ltr"
        className="tabular-nums whitespace-nowrap"
        style={{ unicodeBidi: 'isolate', direction: 'ltr' }}
      >
        {token}
      </bdi>
    );
    cursor = start + token.length;
  });

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return nodes;
}

function renderInlineSegments(text: string, isRtl = false): React.ReactNode {
  const segments = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return segments.map((seg, segIdx) => {
    if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
      const inner = seg.slice(2, -2);
      return (
        <strong key={segIdx} className="font-semibold">
          {isRtl ? isolateLtrNumbersInRtlText(inner, `strong-${segIdx}`) : inner}
        </strong>
      );
    }
    if (seg.startsWith('*') && seg.endsWith('*') && seg.length > 2) {
      const inner = seg.slice(1, -1);
      return (
        <em key={segIdx} className="italic opacity-85">
          {isRtl ? isolateLtrNumbersInRtlText(inner, `em-${segIdx}`) : inner}
        </em>
      );
    }
    return (
      <React.Fragment key={segIdx}>
        {isRtl ? isolateLtrNumbersInRtlText(seg, `txt-${segIdx}`) : seg}
      </React.Fragment>
    );
  });
}

function renderFormattedText(content: string, isRtl = false): React.ReactNode {
  const lines = content.split('\n');
  return (
    <div className="space-y-1">
      {lines.map((rawLine, lineIdx) => {
        const trimmed = rawLine.trim();
        if (!trimmed) {
          return <div key={lineIdx} className="h-1.5" aria-hidden="true" />;
        }

        if (/^#{1,4}\s+/.test(trimmed)) {
          const cleanHeading = trimmed.replace(/^#{1,4}\s+/, '').replace(/\*\*/g, '');
          return (
            <p key={lineIdx} className="font-semibold pt-1">
              {isRtl ? isolateLtrNumbersInRtlText(cleanHeading, `h-${lineIdx}`) : cleanHeading}
            </p>
          );
        }

        if (/^([*\-•])\s+/.test(trimmed)) {
          const cleanBullet = trimmed.replace(/^([*\-•])\s+/, '');
          return (
            <div key={lineIdx} className="flex items-start gap-1.5">
              <span className="text-[#A65E44] shrink-0" aria-hidden="true">
                •
              </span>
              <span>{renderInlineSegments(cleanBullet, isRtl)}</span>
            </div>
          );
        }

        return <p key={lineIdx}>{renderInlineSegments(rawLine, isRtl)}</p>;
      })}
    </div>
  );
}

function PropertyMiniCard({
  property,
  uiLanguage,
  formatPrice,
  viewLabel,
  titledLabel,
  onNavigate,
}: {
  property: PropertyCardSummary;
  uiLanguage: 'fr' | 'en';
  formatPrice: (mad: number) => string;
  viewLabel: string;
  titledLabel: string;
  onNavigate: () => void;
}) {
  const title = uiLanguage === 'en' ? property.titleEn : property.titleFr;

  return (
    <Link
      href={property.url}
      onClick={onNavigate}
      className="group flex items-stretch gap-3 p-2.5 bg-white border border-[#E6E0D6] hover:border-[#A65E44] rounded-[2px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A65E44]"
    >
      <div className="relative w-20 h-16 shrink-0 rounded-[1px] overflow-hidden bg-[#FAF8F5] border border-[#E6E0D6]/70">
        <Image
          src={property.coverImage}
          alt={title}
          fill
          sizes="80px"
          className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
        />
      </div>

      <div className="min-w-0 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="text-[9.5px] uppercase tracking-[0.16em] font-semibold text-[#1A1918]">
              {property.refCode}
            </span>
            {property.hasTitreFoncier && (
              <span className="inline-flex items-center gap-1 text-[9.5px] text-[#A65E44] font-medium">
                <ShieldCheck className="w-3 h-3 shrink-0" />
                <span>{titledLabel}</span>
              </span>
            )}
          </div>
          <p className="text-xs font-medium text-[#1A1918] group-hover:text-[#A65E44] transition-colors line-clamp-1">
            {title}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="inline-flex items-center gap-1 text-[10px] text-[#6E6A63] truncate">
            <MapPin className="w-2.5 h-2.5 text-[#C5A880] shrink-0" />
            <span className="truncate">{property.neighborhood}</span>
          </span>
          <span className="font-serif text-sm font-semibold text-[#1A1918] tabular-nums shrink-0">
            {property.hidePrice || property.priceMad === null
              ? uiLanguage === 'en'
                ? 'On request'
                : 'Sur demande'
              : formatPrice(property.priceMad)}
          </span>
        </div>
      </div>

      <div className="self-center pl-0.5 text-[#6E6A63] group-hover:text-[#A65E44] transition-colors">
        <ArrowUpRight className="w-3.5 h-3.5" aria-label={viewLabel} />
      </div>
    </Link>
  );
}

function WhatsAppHandoffCard({
  handoff,
  qualifiedBriefLabel,
}: {
  handoff: WhatsAppHandoffPayload;
  qualifiedBriefLabel: string;
}) {
  return (
    <div className="bg-white border border-[#C5A880] rounded-[2px] p-3.5 space-y-2.5 shadow-[0_2px_10px_rgba(20,20,20,0.04)]">
      <div className="flex items-center justify-between gap-2 border-b border-[#E6E0D6] pb-2">
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#A65E44] font-semibold">
          {handoff.isOffMarket
            ? handoff.intent === 'sell'
              ? 'Mandat Discret • Meriem'
              : 'Accès Off-Market • Meriem'
            : qualifiedBriefLabel}
        </span>
        <Check className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
      </div>

      {handoff.summaryLines.length > 0 && (
        <ul className="space-y-1 text-[11px] text-[#6E6A63] leading-snug">
          {handoff.summaryLines.slice(0, 6).map((line) => (
            <li key={line} className="flex items-start gap-1.5">
              <span className="text-[#C5A880] mt-0.5">•</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      )}

      <a
        href={handoff.url}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full py-2.5 px-3.5 bg-[#25D366] hover:bg-[#20ba59] active:scale-[0.98] text-white text-[11px] uppercase tracking-[0.14em] font-semibold rounded-[2px] transition-[background-color,transform] duration-200 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1918]"
      >
        <MessageCircle className="w-4 h-4 shrink-0" />
        <span>{handoff.ctaLabel}</span>
      </a>
    </div>
  );
}

export function NourlinaConcierge({
  serviceAvailable = true,
}: {
  serviceAvailable?: boolean;
} = {}) {
  const pathname = usePathname();
  const { language: siteLanguage } = useLanguage();
  const { formatPrice } = useCurrency();

  const routeInfo = useMemo(() => analyzeRouteContext(pathname), [pathname]);

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [detectedLanguage, setDetectedLanguage] = useState<ChatLanguage | null>(null);
  const [teaserReadySlug, setTeaserReadySlug] = useState<string | null>(null);
  const [dismissedTeasers, setDismissedTeasers] = useState<Record<string, boolean>>({});

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [mobileViewport, setMobileViewport] = useState<{
    height: number;
    offsetTop: number;
  } | null>(null);

  const canRecordAudio = useSyncExternalStore(
    emptySubscribe,
    getAudioRecordingSupported,
    () => false
  );

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const shouldSendAudioRef = useRef<boolean>(false);
  const recordingStartRef = useRef<number>(0);

  const activeUiLanguage: UiLanguage =
    messages.length === 0
      ? siteLanguage
      : detectedLanguage === 'fr' || detectedLanguage === 'en' || detectedLanguage === 'es'
        ? detectedLanguage
        : siteLanguage;
  const strings = CONCIERGE_STRINGS[activeUiLanguage];
  const pills = useMemo(
    () => getContextualPills(routeInfo, activeUiLanguage),
    [routeInfo, activeUiLanguage]
  );

  const teaserVisible =
    !isOpen &&
    routeInfo.kind === 'property' &&
    Boolean(routeInfo.propertySlug) &&
    teaserReadySlug === routeInfo.propertySlug &&
    !dismissedTeasers[routeInfo.propertySlug ?? ''];

  // Contextual teaser bubble on /biens/[slug] after ~20s or scroll
  useEffect(() => {
    if (routeInfo.kind !== 'property' || !routeInfo.propertySlug) {
      return;
    }

    const slugKey = routeInfo.propertySlug;
    if (isOpen || dismissedTeasers[slugKey]) {
      return;
    }

    const timer = window.setTimeout(() => {
      setTeaserReadySlug(slugKey);
    }, TEASER_DELAY_MS);

    const onScroll = () => {
      if (window.scrollY > TEASER_SCROLL_THRESHOLD) {
        setTeaserReadySlug(slugKey);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [routeInfo, isOpen, dismissedTeasers]);

  // Scroll to bottom when messages or loading state changes
  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isSending, isOpen]);

  // Escape key closes open concierge panel
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Keep mobile full-screen drawer aligned above the virtual keyboard
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const vv = window.visualViewport;
    if (!vv) return;

    const syncViewport = () => {
      if (window.innerWidth >= 640) {
        setMobileViewport(null);
        return;
      }
      setMobileViewport({
        height: Math.round(vv.height),
        offsetTop: Math.round(vv.offsetTop),
      });
    };

    syncViewport();
    vv.addEventListener('resize', syncViewport);
    vv.addEventListener('scroll', syncViewport);
    window.addEventListener('resize', syncViewport);
    return () => {
      vv.removeEventListener('resize', syncViewport);
      vv.removeEventListener('scroll', syncViewport);
      window.removeEventListener('resize', syncViewport);
      setMobileViewport(null);
    };
  }, [isOpen]);

  const dismissCurrentTeaser = useCallback(() => {
    if (routeInfo.propertySlug) {
      setDismissedTeasers((prev) => ({ ...prev, [routeInfo.propertySlug!]: true }));
    }
  }, [routeInfo.propertySlug]);

  const stopStreamTracks = useCallback(() => {
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
  }, []);

  const cancelVoiceRecording = useCallback(() => {
    shouldSendAudioRef.current = false;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      stopStreamTracks();
    }
    setIsRecording(false);
    setRecordingSeconds(0);
  }, [stopStreamTracks]);

  const finishAndSendVoiceRecording = useCallback(() => {
    shouldSendAudioRef.current = true;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }, []);

  useEffect(() => {
    return () => {
      shouldSendAudioRef.current = false;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      stopStreamTracks();
    };
  }, [stopStreamTracks]);

  useEffect(() => {
    if (!isRecording) return;
    const interval = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - recordingStartRef.current) / 1000);
      setRecordingSeconds(elapsed);
      if (elapsed >= MAX_RECORDING_SECONDS) {
        finishAndSendVoiceRecording();
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [isRecording, finishAndSendVoiceRecording]);

  const openPanel = useCallback(() => {
    setIsOpen(true);
    // Avoid popping the mobile virtual keyboard before the user reads welcome options
    if (typeof window !== 'undefined' && window.innerWidth >= 640) {
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 80);
    }
  }, []);

  const resetComposerHeight = useCallback(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }
  }, []);

  const syncComposerHeight = useCallback((el: HTMLTextAreaElement) => {
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, []);

  const resetConversation = useCallback(() => {
    cancelVoiceRecording();
    setMessages([]);
    setDetectedLanguage(null);
    setInputValue('');
    resetComposerHeight();
    setMicError(null);
  }, [cancelVoiceRecording, resetComposerHeight]);

  const sendMessage = useCallback(
    async (rawText: string, audioPayload?: AudioInputPayload) => {
      const trimmed = rawText.trim();
      if ((!trimmed && !audioPayload) || isSending) return;

      setMicError(null);
      const userMsgId = `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const isVoiceTurn = Boolean(audioPayload);

      const userMsg: ChatMessage = {
        id: userMsgId,
        role: 'user',
        content: isVoiceTurn ? strings.voicePendingBubble : trimmed,
        isVoice: isVoiceTurn,
        createdAt: Date.now(),
      };

      const priorHistory: ChatHistoryItem[] = messages
        .filter((m) => !m.isErrorFallback)
        .slice(-(MAX_CLIENT_HISTORY - 1))
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      const historyToSend = isVoiceTurn
        ? priorHistory
        : [...priorHistory, { role: 'user' as const, content: trimmed }];

      setMessages((prev) => [...prev, userMsg]);
      if (!isVoiceTurn) {
        setInputValue('');
        resetComposerHeight();
      }
      setIsSending(true);

      const controller = new AbortController();
      const fetchTimeout = window.setTimeout(() => controller.abort(), 32_000);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            messages: historyToSend,
            audioInput: audioPayload,
            currentPropertySlug: routeInfo.propertySlug,
            currentPath: pathname || '/',
            uiLanguage: siteLanguage,
          }),
        });

        const data = (await res.json()) as ChatApiResponse;

        if (!res.ok || !data.ok) {
          const fallbackUrl =
            data && !data.ok && data.fallbackWhatsappUrl
              ? data.fallbackWhatsappUrl
              : `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306'}`;
          const errorCopy =
            data && !data.ok && data.error
              ? data.error
              : strings.whatsappFallbackCta;

          if (isVoiceTurn) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === userMsgId
                  ? { ...m, content: strings.micRecordingLabel }
                  : m
              )
            );
          }

          const errMsg: ChatMessage = {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: errorCopy,
            createdAt: Date.now(),
            isErrorFallback: true,
            fallbackWhatsappUrl: fallbackUrl,
          };
          setMessages((prev) => [...prev, errMsg]);
          return;
        }

        setDetectedLanguage(data.detectedLanguage);

        if (isVoiceTurn && data.userTranscript) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === userMsgId ? { ...m, content: data.userTranscript! } : m
            )
          );
        }

        const assistantMsg: ChatMessage = {
          id: `asst-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: 'assistant',
          content: data.reply,
          properties: data.properties.length > 0 ? data.properties : undefined,
          handoff: data.handoff ?? undefined,
          createdAt: Date.now(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch {
        const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';
        const fallbackMsg: ChatMessage = {
          id: `net-err-${Date.now()}`,
          role: 'assistant',
          content:
            siteLanguage === 'en'
              ? 'Connection issue while contacting the digital concierge. You can reach Meriem directly on WhatsApp.'
              : 'La connexion au concierge digital a été interrompue. Vous pouvez échanger directement avec Meriem sur WhatsApp.',
          createdAt: Date.now(),
          isErrorFallback: true,
          fallbackWhatsappUrl: `https://wa.me/${whatsappNumber}`,
        };
        setMessages((prev) => [...prev, fallbackMsg]);
      } finally {
        window.clearTimeout(fetchTimeout);
        setIsSending(false);
      }
    },
    [
      isSending,
      messages,
      pathname,
      resetComposerHeight,
      routeInfo.propertySlug,
      siteLanguage,
      strings.micRecordingLabel,
      strings.voicePendingBubble,
      strings.whatsappFallbackCta,
    ]
  );

  // Listen to programmatic open triggers (e.g. from property detail pages)
  useEffect(() => {
    const onOpenEvent = (event: Event) => {
      const custom = event as CustomEvent<OpenConciergeDetail>;
      openPanel();
      const prompt = custom.detail?.initialPrompt?.trim();
      if (prompt && !isSending) {
        void sendMessage(prompt);
      }
    };
    window.addEventListener(OPEN_CONCIERGE_EVENT, onOpenEvent);
    return () => window.removeEventListener(OPEN_CONCIERGE_EVENT, onOpenEvent);
  }, [openPanel, sendMessage, isSending]);

  const startVoiceRecording = useCallback(async () => {
    if (isSending || isRecording || !canRecordAudio) return;
    setMicError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const mimeType = selectSupportedAudioMime();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32_000 })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      shouldSendAudioRef.current = false;
      recordingStartRef.current = Date.now();
      setRecordingSeconds(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const shouldSend = shouldSendAudioRef.current;
        const durationSec = Math.max(
          1,
          Math.round((Date.now() - recordingStartRef.current) / 1000)
        );
        const finalMime = recorder.mimeType || mimeType || 'audio/webm';
        const chunks = [...audioChunksRef.current];
        audioChunksRef.current = [];
        stopStreamTracks();
        setRecordingSeconds(0);

        if (!shouldSend || chunks.length === 0) return;

        const blob = new Blob(chunks, { type: finalMime });
        if (blob.size < 400) return;

        void blobToBase64(blob)
          .then((base64) =>
            sendMessage('', {
              base64,
              mimeType: finalMime,
              durationSec,
            })
          )
          .catch(() => {
            setMicError(strings.micDeniedError);
          });
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecording(true);
    } catch {
      stopStreamTracks();
      setIsRecording(false);
      setMicError(strings.micDeniedError);
    }
  }, [
    canRecordAudio,
    isRecording,
    isSending,
    sendMessage,
    stopStreamTracks,
    strings.micDeniedError,
  ]);

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // On desktop Enter submits; on touch mobile screens let Return insert a newline cleanly
    if (
      e.key === 'Enter' &&
      !e.shiftKey &&
      typeof window !== 'undefined' &&
      window.innerWidth >= 640
    ) {
      e.preventDefault();
      void sendMessage(inputValue);
    }
  };

  if (routeInfo.kind === 'hidden' || !serviceAvailable) {
    return null;
  }

  return (
    <div className="fixed bottom-3.5 right-3.5 sm:bottom-5 sm:right-5 z-50 flex flex-col items-end pointer-events-none">
      {/* Contextual Teaser Bubble on Property Detail Pages */}
      {!isOpen && teaserVisible && (
        <div
          role="status"
          className="pointer-events-auto mb-2.5 max-w-[260px] bg-white border border-[#E6E0D6] rounded-[2px] p-2.5 shadow-[0_8px_28px_-6px_rgba(20,20,20,0.14)] flex items-start gap-2.5"
        >
          <button
            type="button"
            onClick={openPanel}
            className="text-left text-xs text-[#1A1918] hover:text-[#A65E44] transition-colors leading-snug font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A65E44]"
          >
            {strings.teaserProperty}
          </button>
          <button
            type="button"
            onClick={dismissCurrentTeaser}
            aria-label={strings.closeLabel}
            className="p-0.5 text-[#6E6A63] hover:text-[#1A1918] rounded-[1px] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A65E44]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Compact Floating Launcher Button (Closed State) */}
      {!isOpen && (
        <button
          type="button"
          onClick={openPanel}
          aria-label="Ouvrir Nourlina Concierge"
          aria-expanded={false}
          className="pointer-events-auto h-9 sm:h-10 px-2.5 sm:px-3.5 bg-[#141414]/95 hover:bg-[#1A1918] active:scale-[0.98] text-white border border-[#C5A880]/60 hover:border-[#C5A880] rounded-[2px] shadow-[0_8px_22px_-6px_rgba(20,20,20,0.38)] backdrop-blur-sm transition-[background-color,border-color,transform] duration-200 flex items-center gap-1.5 sm:gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A65E44] focus-visible:ring-offset-2"
        >
          <span className="w-5 h-5 rounded-[1px] border border-[#C5A880]/70 bg-[#1A1918] flex items-center justify-center font-serif text-xs font-semibold text-[#C5A880] leading-none shrink-0">
            N
          </span>
          <span className="text-[10px] uppercase tracking-[0.15em] font-semibold">
            {strings.launcherLabel}
          </span>
          <MessageSquareText className="w-3.5 h-3.5 text-[#C5A880] shrink-0" />
        </button>
      )}

      {/* Open Concierge Drawer / Panel */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label={strings.title}
          style={
            mobileViewport
              ? { height: `${mobileViewport.height}px`, top: `${mobileViewport.offsetTop}px` }
              : undefined
          }
          className="pointer-events-auto fixed inset-x-0 top-0 sm:inset-auto sm:bottom-5 sm:right-5 w-full h-[100dvh] sm:w-[416px] sm:h-[min(640px,calc(100vh-48px))] bg-[#FAF8F5] border-0 sm:border sm:border-[#E6E0D6] sm:rounded-[2px] shadow-[0_20px_50px_-12px_rgba(20,20,20,0.28)] flex flex-col overflow-hidden"
        >
          {/* Editorial Obsidian Header */}
          <header className="bg-[#141414] text-white px-4 py-3 sm:py-3.5 border-b border-[#C5A880]/40 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-[1px] border border-[#C5A880]/70 bg-[#1A1918] flex items-center justify-center font-serif text-base font-semibold text-[#C5A880] shrink-0">
                N
              </div>
              <div className="min-w-0">
                <h2 className="font-serif text-lg font-medium tracking-wide text-white leading-tight truncate">
                  {strings.title}
                </h2>
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#C5A880] truncate mt-0.5">
                  {strings.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={resetConversation}
                  title={strings.resetLabel}
                  aria-label={strings.resetLabel}
                  className="w-10 h-10 sm:w-8 sm:h-8 rounded-[1px] border border-white/15 hover:border-[#C5A880] text-white/75 hover:text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A65E44]"
                >
                  <RotateCcw className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  cancelVoiceRecording();
                  setIsOpen(false);
                }}
                aria-label={strings.closeLabel}
                className="w-10 h-10 sm:w-8 sm:h-8 rounded-[1px] border border-white/15 hover:border-[#C5A880] text-white/80 hover:text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A65E44]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Privacy & Language Sub-bar */}
          <div className="px-4 py-2 bg-white border-b border-[#E6E0D6] flex items-center justify-between gap-2 text-[10px] text-[#6E6A63] shrink-0">
            <span className="truncate">{strings.privacyNote}</span>
            <span className="uppercase tracking-[0.14em] text-[#A65E44] font-semibold shrink-0">
              {activeUiLanguage.toUpperCase()}
            </span>
          </div>

          {/* Scrollable Message Thread */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {/* Initial Concierge Welcome Card */}
            <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-4 space-y-3">
              <p className="text-[13.5px] sm:text-[13px] text-[#1A1918] leading-relaxed">
                {strings.welcome}
              </p>

              {/* Contextual Quick Pills (always accessible on fresh session) */}
              {messages.length === 0 && (
                <div className="flex flex-wrap gap-2 sm:gap-1.5 pt-1">
                  {pills.map((pill) => (
                    <button
                      key={pill.id}
                      type="button"
                      disabled={isSending}
                      onClick={() => void sendMessage(pill.prompt)}
                      className="text-left px-3 py-2 sm:px-2.5 sm:py-1.5 bg-[#FAF8F5] hover:bg-[#A65E44] hover:text-white border border-[#E6E0D6] hover:border-[#A65E44] rounded-[2px] text-[12px] sm:text-[11px] font-medium text-[#1A1918] transition-colors active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A65E44]"
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Conversation History */}
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const isRtl = containsArabicScript(msg.content);
              const isLatestAssistant =
                !isUser && idx === messages.length - 1 && !msg.isErrorFallback && !isSending;
              const followUpPills = isLatestAssistant
                ? getFollowUpPills({
                    hasProperties: Boolean(msg.properties?.length),
                    hasHandoff: Boolean(msg.handoff),
                    routeKind: routeInfo.kind,
                    uiLanguage: activeUiLanguage,
                  })
                : [];

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    dir={isRtl ? 'rtl' : 'ltr'}
                    className={`max-w-[88%] px-3.5 py-2.5 rounded-[2px] text-[13px] leading-relaxed ${
                      isUser
                        ? 'bg-[#141414] text-white border border-[#141414]'
                        : 'bg-white text-[#1A1918] border border-[#E6E0D6]'
                    } ${isRtl ? 'text-right' : 'text-left'}`}
                  >
                    {isUser && msg.isVoice ? (
                      <div className="flex items-start gap-2">
                        <Mic className="w-3.5 h-3.5 text-[#C5A880] shrink-0 mt-1" aria-hidden="true" />
                        <div className="min-w-0 flex-1">{renderFormattedText(msg.content, isRtl)}</div>
                      </div>
                    ) : (
                      renderFormattedText(msg.content, isRtl)
                    )}
                  </div>

                  {/* Verified Property Cards */}
                  {!isUser && msg.properties && msg.properties.length > 0 && (
                    <div className="w-full space-y-2">
                      {msg.properties.map((prop) => (
                        <PropertyMiniCard
                          key={`${msg.id}-${prop.refCode}`}
                          property={prop}
                          uiLanguage={siteLanguage}
                          formatPrice={formatPrice}
                          viewLabel={strings.viewListingLabel}
                          titledLabel={strings.titledLabel}
                          onNavigate={() => {
                            if (window.innerWidth < 640) {
                              setIsOpen(false);
                            }
                          }}
                        />
                      ))}
                    </div>
                  )}

                  {/* Qualified WhatsApp Handoff Card */}
                  {!isUser && msg.handoff && (
                    <div className="w-full">
                      <WhatsAppHandoffCard
                        handoff={msg.handoff}
                        qualifiedBriefLabel={strings.qualifiedBriefLabel}
                      />
                    </div>
                  )}

                  {/* Dynamic Follow-Up Quick-Reply Pills */}
                  {followUpPills.length > 0 && (
                    <div className="w-full flex flex-wrap gap-2 sm:gap-1.5 pt-0.5">
                      {followUpPills.map((pill) => (
                        <button
                          key={`${msg.id}-${pill.id}`}
                          type="button"
                          disabled={isSending || isRecording}
                          onClick={() => void sendMessage(pill.prompt)}
                          className="text-left px-3 py-2 sm:px-2.5 sm:py-1.5 bg-white hover:bg-[#A65E44] hover:text-white border border-[#E6E0D6] hover:border-[#A65E44] rounded-[2px] text-[12px] sm:text-[11px] font-medium text-[#1A1918] transition-colors active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A65E44]"
                        >
                          {pill.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Error Fallback WhatsApp Card */}
                  {!isUser && msg.isErrorFallback && msg.fallbackWhatsappUrl && (
                    <div className="w-full">
                      <a
                        href={msg.fallbackWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-3.5 bg-[#25D366] hover:bg-[#20ba59] active:scale-[0.98] text-white text-[11px] uppercase tracking-[0.14em] font-semibold rounded-[2px] transition-[background-color,transform] duration-200 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1918]"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>{strings.whatsappFallbackCta}</span>
                      </a>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Fixed-height Loading State */}
            {isSending && (
              <div className="flex items-center gap-2 px-3.5 py-2.5 bg-white border border-[#E6E0D6] rounded-[2px] text-xs text-[#6E6A63] min-h-[40px]">
                <Loader2 className="w-3.5 h-3.5 text-[#A65E44] animate-spin shrink-0" />
                <span>{strings.thinkingLabel}</span>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleFormSubmit}
            className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white border-t border-[#E6E0D6] shrink-0"
          >
            {micError && (
              <div className="mb-2 px-2.5 py-1.5 bg-[#FAF8F5] border border-[#E6E0D6] rounded-[2px] flex items-center justify-between gap-2 text-[11px] text-[#A65E44]">
                <span>{micError}</span>
                <button
                  type="button"
                  onClick={() => setMicError(null)}
                  aria-label={strings.closeLabel}
                  className="text-[#6E6A63] hover:text-[#1A1918]"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {isRecording ? (
              <div className="flex items-center justify-between gap-2 h-[42px] px-3 bg-[#141414] text-white border border-[#C5A880]/60 rounded-[2px]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#A65E44] animate-pulse shrink-0" />
                  <span className="text-xs font-medium truncate">
                    {strings.micRecordingLabel}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-[#C5A880] shrink-0">
                    {formatRecordingTimer(recordingSeconds)} / 0:45
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={cancelVoiceRecording}
                    aria-label={strings.micCancelLabel}
                    title={strings.micCancelLabel}
                    className="w-8 h-8 rounded-[1px] border border-white/20 hover:border-white/50 text-white/80 hover:text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A65E44]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={finishAndSendVoiceRecording}
                    aria-label={strings.micSendLabel}
                    title={strings.micSendLabel}
                    className="w-8 h-8 rounded-[1px] bg-[#A65E44] hover:bg-[#8C4D36] text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A880]"
                  >
                    <Square className="w-3 h-3 fill-current" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-end gap-1.5">
                <textarea
                  ref={inputRef}
                  rows={1}
                  dir="auto"
                  autoCapitalize="sentences"
                  autoCorrect="on"
                  spellCheck
                  enterKeyHint="enter"
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    syncComposerHeight(e.target);
                  }}
                  onFocus={() => {
                    window.setTimeout(() => {
                      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }, 120);
                  }}
                  onKeyDown={handleTextareaKeyDown}
                  maxLength={1500}
                  placeholder={strings.placeholder}
                  aria-label={strings.placeholder}
                  disabled={isSending}
                  className="flex-1 resize-none min-h-[44px] max-h-[120px] px-3 py-2.5 bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] rounded-[2px] text-[16px] sm:text-[13px] leading-[1.4] text-[#1A1918] placeholder:text-[#6E6A63]/80 placeholder:truncate focus:outline-none focus-visible:ring-1 focus-visible:ring-[#A65E44] disabled:opacity-60"
                />
                {canRecordAudio && (
                  <button
                    type="button"
                    onClick={() => void startVoiceRecording()}
                    disabled={isSending}
                    aria-label={strings.micStartLabel}
                    title={strings.micStartLabel}
                    className="w-[44px] h-[44px] sm:w-[42px] sm:h-[42px] shrink-0 bg-[#FAF8F5] hover:bg-[#141414] text-[#1A1918] hover:text-[#C5A880] border border-[#E6E0D6] hover:border-[#141414] disabled:opacity-50 active:scale-[0.98] rounded-[2px] transition-[background-color,color,border-color,transform] duration-200 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A65E44]"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSending || inputValue.trim().length === 0}
                  aria-label={strings.sendLabel}
                  className="w-[46px] h-[44px] sm:w-[44px] sm:h-[42px] shrink-0 bg-[#A65E44] hover:bg-[#8C4D36] disabled:bg-[#E6E0D6] disabled:text-[#6E6A63] active:scale-[0.98] text-white rounded-[2px] transition-[background-color,transform] duration-200 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1918]"
                >
                  {isSending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
            )}
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#6E6A63]">
              <span>{strings.charLimitHint}</span>
              <span className="tabular-nums">{inputValue.length}/1500</span>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
