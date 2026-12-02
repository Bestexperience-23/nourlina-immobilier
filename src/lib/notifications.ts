import { SellerLeadInput } from '@/types/database';

export type EmailDeliveryStatus = 'sent' | 'skipped_not_configured' | 'failed';

const PROPERTY_TYPE_LABELS: Record<SellerLeadInput['property_type'], string> = {
  villa: 'Villa',
  riad: 'Riad',
  apartment: 'Appartement',
  hotel: "Hôtel / Maison d'hôtes",
  land: 'Terrain / Domaine',
  commercial: 'Commerce / Restaurant',
};

const TITLE_STATUS_LABELS: Record<SellerLeadInput['title_status'], string> = {
  titre_foncier: 'Titre Foncier définitif',
  requisition: 'Réquisition en cours',
  melkia: 'Melkia / Acte adoulaire',
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 10) {
    return `212${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Sends an automated email alert via Resend REST API when RESEND_API_KEY is configured.
 */
export async function sendSellerLeadEmail(lead: SellerLeadInput): Promise<EmailDeliveryStatus> {
  const apiKey = process.env.RESEND_API_KEY;
  const recipient = process.env.LEAD_NOTIFICATION_EMAIL || 'Contact@nourlina-immobilier.com';
  const sender = process.env.RESEND_FROM_EMAIL || 'Nourlina Immobilier <onboarding@resend.dev>';

  if (!apiKey || !recipient) {
    return 'skipped_not_configured';
  }

  const typeLabel = PROPERTY_TYPE_LABELS[lead.property_type];
  const titleLabel = TITLE_STATUS_LABELS[lead.title_status];
  const privacyLabel =
    lead.privacy_mode === 'off_market' ? 'CONFIDENTIEL (Off-Market)' : 'Publication standard';
  const priceLabel = lead.asking_price_mad
    ? `${lead.asking_price_mad.toLocaleString('fr-FR')} MAD`
    : 'Demande d’estimation par Meriem';

  const ownerWaDigits = normalizeWhatsAppDigits(lead.phone);
  const replyWaUrl = `https://wa.me/${ownerWaDigits}?text=${encodeURIComponent(
    `Bonjour ${lead.owner_name}, ici Meriem de Nourlina Immobilier Marrakech suite à votre demande pour votre ${typeLabel} (${lead.neighborhood}).`
  )}`;

  const html = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #FAF8F5; border: 1px solid #E6E0D6; color: #1A1918;">
      <div style="background: #141414; padding: 24px 28px; border-bottom: 2px solid #C5A880;">
        <p style="margin: 0; font-size: 10px; letter-spacing: 3px; text-transform: uppercase; color: #C5A880;">NOURLINA IMMOBILIER MARRAKECH</p>
        <h1 style="margin: 8px 0 0; font-size: 22px; font-weight: 500; color: #FFFFFF;">Nouveau Propriétaire Vendeur — ${escapeHtml(typeLabel)}</h1>
      </div>
      <div style="padding: 28px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px 0; color: #6E6A63; width: 42%;">Propriétaire</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(lead.owner_name)}</td></tr>
          <tr><td style="padding: 8px 0; color: #6E6A63;">Téléphone / WhatsApp</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(lead.phone)}</td></tr>
          ${lead.email ? `<tr><td style="padding: 8px 0; color: #6E6A63;">Email</td><td style="padding: 8px 0;">${escapeHtml(lead.email)}</td></tr>` : ''}
          <tr><td style="padding: 8px 0; color: #6E6A63;">Catégorie</td><td style="padding: 8px 0;">${escapeHtml(typeLabel)}</td></tr>
          <tr><td style="padding: 8px 0; color: #6E6A63;">Secteur / Quartier</td><td style="padding: 8px 0;">${escapeHtml(lead.neighborhood)}</td></tr>
          ${lead.area_sqm ? `<tr><td style="padding: 8px 0; color: #6E6A63;">Surface estimée</td><td style="padding: 8px 0;">${lead.area_sqm.toLocaleString('fr-FR')} m²</td></tr>` : ''}
          <tr><td style="padding: 8px 0; color: #6E6A63;">Situation foncière</td><td style="padding: 8px 0; font-weight: 600; color: #A65E44;">${escapeHtml(titleLabel)}</td></tr>
          <tr><td style="padding: 8px 0; color: #6E6A63;">Mode de diffusion</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(privacyLabel)}</td></tr>
          <tr><td style="padding: 8px 0; color: #6E6A63;">Prix / Estimation</td><td style="padding: 8px 0; font-weight: 600;">${escapeHtml(priceLabel)}</td></tr>
        </table>
        ${
          lead.notes
            ? `<div style="margin-top: 16px; padding: 14px; background: #FFFFFF; border: 1px solid #E6E0D6; font-size: 13px; line-height: 1.5;">
                <strong style="display: block; margin-bottom: 4px; color: #6E6A63; font-size: 11px; text-transform: uppercase;">Précisions du propriétaire</strong>
                ${escapeHtml(lead.notes).replace(/\n/g, '<br/>')}
              </div>`
            : ''
        }
        <div style="margin-top: 24px;">
          <a href="${replyWaUrl}" style="display: inline-block; background: #25D366; color: #FFFFFF; text-decoration: none; padding: 12px 20px; font-size: 12px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase;">Contacter sur WhatsApp</a>
        </div>
      </div>
    </div>
  `;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: lead.email || undefined,
        subject: `[Nourlina Vendeur] ${typeLabel} à ${lead.neighborhood} (${titleLabel})`,
        html,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      console.error('Resend email API error:', res.status, errBody);
      return 'failed';
    }
    return 'sent';
  } catch (err) {
    console.error('Resend email request failed:', err);
    return 'failed';
  }
}
