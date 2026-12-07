import { NextResponse } from 'next/server';
import { parseSellerLeadPayload } from '@/lib/validation';
import { sendSellerLeadEmail } from '@/lib/notifications';
import type { SellerLeadInput } from '@/types/database';

const TYPE_LABELS: Record<SellerLeadInput['property_type'], string> = {
  villa: 'Villa',
  riad: 'Riad',
  apartment: 'Appartement',
  hotel: "Hôtel / Maison d'hôtes",
  land: 'Terrain / Domaine',
  commercial: 'Commerce / Restaurant',
};

const TITLE_LABELS: Record<SellerLeadInput['title_status'], string> = {
  titre_foncier: 'Titre Foncier',
  requisition: 'Réquisition',
  melkia: 'Melkia',
};

function buildSellerWhatsappUrl(lead: SellerLeadInput): string {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';
  const typeLabel = TYPE_LABELS[lead.property_type];
  const titleLabel = TITLE_LABELS[lead.title_status];
  const modeLabel = lead.privacy_mode === 'off_market' ? 'Confidentiel (Off-Market)' : 'Public';
  const priceLine =
    !lead.wants_valuation && lead.asking_price_mad
      ? `Prix souhaité : ${lead.asking_price_mad.toLocaleString('fr-FR')} MAD`
      : 'Souhaite une estimation confidentielle';

  const lines = [
    `Bonjour Meriem, je suis ${lead.owner_name} et je souhaite confier/vendre mon bien :`,
    `- Type : ${typeLabel}`,
    `- Secteur : ${lead.neighborhood}`,
    ...(lead.area_sqm ? [`- Surface : ${lead.area_sqm.toLocaleString('fr-FR')} m²`] : []),
    `- Situation foncière : ${titleLabel}`,
    `- Diffusion : ${modeLabel}`,
    `- ${priceLine}`,
    `- Tél : ${lead.phone}`,
    ...(lead.email ? [`- Email : ${lead.email}`] : []),
    ...(lead.notes ? [`- Précisions : ${lead.notes}`] : []),
  ];

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Requête JSON invalide.' }, { status: 400 });
  }

  const parsed = parseSellerLeadPayload(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
  }

  // Silently accept honeypot triggers without emailing spam
  if (parsed.isBot) {
    return NextResponse.json(
      { ok: true, deliveryMode: 'email', emailStatus: 'skipped_not_configured' },
      { status: 200 }
    );
  }

  const lead = parsed.data;
  const whatsappUrl = buildSellerWhatsappUrl(lead);

  // Privacy-by-design: never persist seller contact PII or asking prices in a developer-readable CRM table;
  // route the inquiry directly to Meriem by email and/or WhatsApp.
  const emailStatus = await sendSellerLeadEmail(lead);

  if (emailStatus === 'failed') {
    return NextResponse.json(
      {
        ok: false,
        emailStatus,
        whatsappUrl,
        error:
          "L'envoi automatique par email est momentanément indisponible. Vous pouvez transmettre votre dossier directement à Meriem par WhatsApp ci-dessous.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      deliveryMode: emailStatus === 'sent' ? 'email' : 'whatsapp_direct',
      emailStatus,
      whatsappUrl,
    },
    { status: 200 }
  );
}
