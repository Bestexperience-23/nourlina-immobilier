import { NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import { isAuthenticatedStaff } from '@/lib/supabase/staffAuth';

export const runtime = 'nodejs';
export const maxDuration = 30;

interface TranslatePayload {
  titleFr: string;
  descriptionFr: string;
}

function parsePayload(raw: unknown): TranslatePayload | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const titleFr = typeof obj.titleFr === 'string' ? obj.titleFr.trim().slice(0, 200) : '';
  const descriptionFr =
    typeof obj.descriptionFr === 'string' ? obj.descriptionFr.trim().slice(0, 4000) : '';
  if (!titleFr && !descriptionFr) return null;
  return { titleFr, descriptionFr };
}

export async function POST(request: Request) {
  const authorized = await isAuthenticatedStaff(request);
  if (!authorized) {
    return NextResponse.json({ ok: false, error: 'Non autorisé.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Requête JSON invalide.' }, { status: 400 });
  }

  const parsed = parsePayload(body);
  if (!parsed) {
    return NextResponse.json(
      { ok: false, error: 'Renseignez d’abord un titre ou une description en français.' },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Traduction IA indisponible sans GEMINI_API_KEY configurée sur cet environnement.',
      },
      { status: 503 }
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';

    const prompt = [
      'You are an editorial translator for a Marrakech luxury real estate agency (Nourlina Immobilier).',
      'Translate cleanly from French into refined, natural British/International English real estate copy.',
      'Preserve numbers, measurements (use sqm or m²), and Moroccan legal terms like "Titre Foncier", "Réquisition", or "Melkia" accurately.',
      '',
      `Title FR: ${parsed.titleFr}`,
      `Description FR: ${parsed.descriptionFr}`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title_en: { type: Type.STRING },
            description_en: { type: Type.STRING },
          },
          required: ['title_en', 'description_en'],
        },
        abortSignal: AbortSignal.timeout(12_000),
      },
    });

    const rawText = (response.text || '').trim();
    const result = JSON.parse(rawText) as { title_en?: unknown; description_en?: unknown };
    const titleEn =
      typeof result.title_en === 'string' && result.title_en.trim()
        ? result.title_en.trim()
        : parsed.titleFr;
    const descriptionEn =
      typeof result.description_en === 'string' ? result.description_en.trim() : '';

    return NextResponse.json({ ok: true, titleEn, descriptionEn });
  } catch (err) {
    console.error('Admin translation error:', err instanceof Error ? err.message : 'unknown');
    return NextResponse.json(
      { ok: false, error: 'Traduction automatique momentanément indisponible.' },
      { status: 503 }
    );
  }
}
