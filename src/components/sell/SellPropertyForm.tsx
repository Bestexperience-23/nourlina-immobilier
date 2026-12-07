'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { LegalTitleStatus, MandatePrivacyMode, PropertyType } from '@/types/database';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MessageCircle,
  Send,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

type FormState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | {
      status: 'success';
      deliveryMode: 'email' | 'whatsapp_direct';
      whatsappUrl: string;
    }
  | { status: 'error'; message: string; whatsappUrl?: string };

const PROPERTY_TYPE_OPTIONS: Array<{ value: PropertyType; fr: string; en: string }> = [
  { value: 'villa', fr: 'Villa', en: 'Villa' },
  { value: 'riad', fr: 'Riad', en: 'Riad' },
  { value: 'apartment', fr: 'Appartement', en: 'Apartment' },
  { value: 'hotel', fr: 'Hôtel / Maison d’hôtes', en: 'Hotel / Guest House' },
  { value: 'land', fr: 'Terrain / Domaine', en: 'Land / Estate' },
  { value: 'commercial', fr: 'Commerce / Restaurant', en: 'Commercial / Restaurant' },
];

const TITLE_STATUS_OPTIONS: Array<{
  value: LegalTitleStatus;
  fr: string;
  en: string;
  hintFr: string;
  hintEn: string;
}> = [
  {
    value: 'titre_foncier',
    fr: 'Titre Foncier',
    en: 'Titre Foncier',
    hintFr: 'Bien déjà immatriculé à la Conservation Foncière',
    hintEn: 'Registered definitively at Land Registry',
  },
  {
    value: 'requisition',
    fr: 'Réquisition',
    en: 'Requisition',
    hintFr: 'Procédure d’immatriculation en cours',
    hintEn: 'Title registration in progress',
  },
  {
    value: 'melkia',
    fr: 'Melkia',
    en: 'Melkia Deed',
    hintFr: 'Acte adoulaire traditionnel (Médina / rural)',
    hintEn: 'Traditional deed (Medina / rural)',
  },
];

export function SellPropertyForm() {
  const { language } = useLanguage();
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';

  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyType>('villa');
  const [neighborhood, setNeighborhood] = useState('');
  const [areaSqm, setAreaSqm] = useState('');
  const [titleStatus, setTitleStatus] = useState<LegalTitleStatus>('titre_foncier');
  const [privacyMode, setPrivacyMode] = useState<MandatePrivacyMode>('public');
  const [wantsValuation, setWantsValuation] = useState<boolean>(true);
  const [askingPriceMad, setAskingPriceMad] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [formState, setFormState] = useState<FormState>({ status: 'idle' });

  const buildWhatsAppLink = () => {
    const typeLabel =
      PROPERTY_TYPE_OPTIONS.find((opt) => opt.value === propertyType)?.fr || propertyType;
    const titleLabel =
      TITLE_STATUS_OPTIONS.find((opt) => opt.value === titleStatus)?.fr || titleStatus;
    const modeLabel = privacyMode === 'off_market' ? 'Confidentiel (Off-Market)' : 'Public';
    const pricePart =
      !wantsValuation && askingPriceMad
        ? `Prix souhaité : ${Number(askingPriceMad).toLocaleString('fr-FR')} MAD`
        : 'Souhaite une estimation';

    const msg = `Bonjour Meriem, je suis ${ownerName || 'propriétaire'} et je souhaite confier/vendre mon bien :\n- Type : ${typeLabel}\n- Secteur : ${neighborhood}\n- Situation foncière : ${titleLabel}\n- Diffusion : ${modeLabel}\n- ${pricePart}\n- Tél : ${phone}`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormState({ status: 'submitting' });

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          owner_name: ownerName,
          phone,
          email,
          property_type: propertyType,
          neighborhood,
          area_sqm: areaSqm || null,
          title_status: titleStatus,
          privacy_mode: privacyMode,
          wants_valuation: wantsValuation,
          asking_price_mad: wantsValuation ? null : askingPriceMad || null,
          notes,
          website_hp: honeypot,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        deliveryMode?: 'email' | 'whatsapp_direct';
        emailStatus?: string;
        whatsappUrl?: string;
      };

      if (!response.ok || !data.ok) {
        setFormState({
          status: 'error',
          message:
            data.error ||
            (language === 'fr'
              ? 'Une erreur est survenue lors de l’envoi.'
              : 'An error occurred while submitting.'),
          whatsappUrl: data.whatsappUrl || buildWhatsAppLink(),
        });
        return;
      }

      setFormState({
        status: 'success',
        deliveryMode: data.deliveryMode === 'email' ? 'email' : 'whatsapp_direct',
        whatsappUrl: data.whatsappUrl || buildWhatsAppLink(),
      });
    } catch {
      setFormState({
        status: 'error',
        message:
          language === 'fr'
            ? 'Connexion impossible. Veuillez réessayer ou contacter Meriem directement par WhatsApp.'
            : 'Connection error. Please try again or contact Meriem via WhatsApp.',
      });
    }
  };

  if (formState.status === 'success') {
    const sentByEmail = formState.deliveryMode === 'email';

    return (
      <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-8 md:p-10 shadow-xs">
        <div className="w-12 h-12 rounded-[2px] bg-[#FAF8F5] border border-[#C5A880] flex items-center justify-center text-[#A65E44] mb-5">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="font-serif text-2xl sm:text-3xl text-[#1A1918] font-medium">
          {sentByEmail
            ? language === 'fr'
              ? 'Votre dossier a bien été transmis directement à Meriem'
              : 'Your property inquiry has been sent directly to Meriem'
            : language === 'fr'
              ? 'Votre dossier confidentiel est prêt pour Meriem'
              : 'Your confidential brief is ready for Meriem'}
        </h3>
        <p className="mt-3 text-sm text-[#6E6A63] leading-relaxed font-light">
          {sentByEmail
            ? language === 'fr'
              ? 'Merci pour votre confiance. Votre demande a été acheminée directement par email confidentiel à Meriem sans conservation sur une base tierce. Elle reviendra vers vous sous 24 heures.'
              : 'Thank you for your trust. Your inquiry was sent straight to Meriem’s confidential inbox with no external database storage. She will reply within 24 hours.'
            : language === 'fr'
              ? 'Pour préserver une discrétion totale sans stockage intermédiaire, transmettez maintenant votre récapitulatif en un clic directement sur le WhatsApp privé de Meriem.'
              : 'To guarantee total discretion with no intermediary storage, tap below to send your prepared property summary directly to Meriem on WhatsApp.'}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <a
            href={formState.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs uppercase tracking-[0.16em] font-semibold rounded-[2px] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>
              {sentByEmail
                ? language === 'fr'
                  ? 'Doubler sur WhatsApp avec Meriem'
                  : 'Also send via WhatsApp to Meriem'
                : language === 'fr'
                  ? 'Envoyer à Meriem sur WhatsApp'
                  : 'Send to Meriem on WhatsApp'}
            </span>
          </a>

          <button
            type="button"
            onClick={() => {
              setOwnerName('');
              setPhone('');
              setEmail('');
              setNeighborhood('');
              setAreaSqm('');
              setAskingPriceMad('');
              setNotes('');
              setFormState({ status: 'idle' });
            }}
            className="px-5 py-3.5 border border-[#E6E0D6] hover:border-[#1A1918] text-xs uppercase tracking-[0.16em] font-medium text-[#1A1918] rounded-[2px] transition-colors"
          >
            {language === 'fr' ? 'Soumettre un autre bien' : 'Submit another property'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E6E0D6] rounded-[2px] p-6 sm:p-8 md:p-10 shadow-xs space-y-6"
    >
      <div className="border-b border-[#E6E0D6] pb-5">
        <span className="text-[10px] uppercase tracking-[0.26em] text-[#A65E44] font-semibold block mb-1.5">
          {language === 'fr' ? 'Formulaire Confidentiel Propriétaire' : 'Confidential Owner Form'}
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl text-[#1A1918] font-medium">
          {language === 'fr'
            ? 'Décrivez votre bien à vendre'
            : 'Tell us about your property'}
        </h2>
      </div>

      {/* Honeypot hidden field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website_hp">Website</label>
        <input
          id="website_hp"
          name="website_hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {/* Contact Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="owner_name" className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-1.5">
            {language === 'fr' ? 'Nom complet *' : 'Full Name *'}
          </label>
          <input
            id="owner_name"
            type="text"
            required
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            placeholder={language === 'fr' ? 'Ex. Karim Benjelloun' : 'Ex. Karim Benjelloun'}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] rounded-[2px] px-3.5 py-2.5 text-sm text-[#1A1918] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="owner_phone" className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-1.5">
            {language === 'fr' ? 'Téléphone / WhatsApp *' : 'Phone / WhatsApp *'}
          </label>
          <input
            id="owner_phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+212 6 XX XX XX XX"
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] rounded-[2px] px-3.5 py-2.5 text-sm text-[#1A1918] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="owner_email" className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-1.5">
          {language === 'fr' ? 'Email (optionnel)' : 'Email (optional)'}
        </label>
        <input
          id="owner_email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nom@exemple.com"
          className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] rounded-[2px] px-3.5 py-2.5 text-sm text-[#1A1918] focus:outline-none"
        />
      </div>

      {/* Property Specs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label htmlFor="property_type" className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-1.5">
            {language === 'fr' ? 'Type de bien *' : 'Property Type *'}
          </label>
          <select
            id="property_type"
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value as PropertyType)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] rounded-[2px] px-3.5 py-2.5 text-sm text-[#1A1918] focus:outline-none"
          >
            {PROPERTY_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {language === 'fr' ? opt.fr : opt.en}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="neighborhood" className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-1.5">
            {language === 'fr' ? 'Quartier / Zone *' : 'Area / District *'}
          </label>
          <input
            id="neighborhood"
            type="text"
            required
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            placeholder={language === 'fr' ? 'Chrifia, Guéliz, Médina, Amizmiz...' : 'Chrifia, Gueliz, Medina...'}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] rounded-[2px] px-3.5 py-2.5 text-sm text-[#1A1918] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="area_sqm" className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-1.5">
            {language === 'fr' ? 'Surface (m²)' : 'Area (sqm)'}
          </label>
          <input
            id="area_sqm"
            type="number"
            min={10}
            value={areaSqm}
            onChange={(e) => setAreaSqm(e.target.value)}
            placeholder="Ex. 350"
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] rounded-[2px] px-3.5 py-2.5 text-sm text-[#1A1918] focus:outline-none tabular-nums"
          />
        </div>
      </div>

      {/* Legal Title Status Selector (Titre Foncier + Réquisition + Melkia) */}
      <div>
        <span className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-2">
          {language === 'fr' ? 'Situation foncière *' : 'Legal Title Status *'}
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {TITLE_STATUS_OPTIONS.map((opt) => {
            const selected = titleStatus === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTitleStatus(opt.value)}
                className={`text-left p-3.5 rounded-[2px] border transition-colors ${
                  selected
                    ? 'border-[#A65E44] bg-[#FAF8F5]'
                    : 'border-[#E6E0D6] bg-white hover:border-[#C5A880]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1A1918]">
                    {language === 'fr' ? opt.fr : opt.en}
                  </span>
                  <ShieldCheck
                    className={`w-4 h-4 ${selected ? 'text-[#A65E44]' : 'text-[#C5A880]/60'}`}
                  />
                </div>
                <span className="block mt-1 text-[11px] text-[#6E6A63] leading-snug">
                  {language === 'fr' ? opt.hintFr : opt.hintEn}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Privacy Mode Selector (Public vs Off-Market) */}
      <div>
        <span className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-2">
          {language === 'fr' ? 'Mode de commercialisation souhaité' : 'Marketing Preference'}
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setPrivacyMode('public')}
            className={`text-left p-3.5 rounded-[2px] border transition-colors flex items-start gap-3 ${
              privacyMode === 'public'
                ? 'border-[#A65E44] bg-[#FAF8F5]'
                : 'border-[#E6E0D6] bg-white hover:border-[#C5A880]'
            }`}
          >
            <Eye className="w-4 h-4 text-[#A65E44] mt-0.5 shrink-0" />
            <div>
              <span className="block text-xs font-semibold text-[#1A1918]">
                {language === 'fr' ? 'Diffusion Sélectionnée (Site & Réseau)' : 'Curated Listing (Site & Network)'}
              </span>
              <span className="block text-[11px] text-[#6E6A63] mt-0.5">
                {language === 'fr'
                  ? 'Mise en ligne soignée avec photos pro et visibilité Google.'
                  : 'Editorial presentation on our portal with Google visibility.'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPrivacyMode('off_market')}
            className={`text-left p-3.5 rounded-[2px] border transition-colors flex items-start gap-3 ${
              privacyMode === 'off_market'
                ? 'border-[#A65E44] bg-[#FAF8F5]'
                : 'border-[#E6E0D6] bg-white hover:border-[#C5A880]'
            }`}
          >
            <EyeOff className="w-4 h-4 text-[#A65E44] mt-0.5 shrink-0" />
            <div>
              <span className="block text-xs font-semibold text-[#1A1918]">
                {language === 'fr' ? 'Vente Confidentielle (Off-Market)' : 'Confidential Off-Market'}
              </span>
              <span className="block text-[11px] text-[#6E6A63] mt-0.5">
                {language === 'fr'
                  ? 'Aucune publication publique : présentation uniquement à nos acheteurs qualifiés.'
                  : 'No public listing: shared privately with vetted buyers only.'}
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Price / Valuation */}
      <div className="p-4 bg-[#FAF8F5] border border-[#E6E0D6] rounded-[2px] space-y-3">
        <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#1A1918] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={wantsValuation}
            onChange={(e) => setWantsValuation(e.target.checked)}
            className="w-4 h-4 rounded-[2px] border-[#E6E0D6] accent-[#A65E44]"
          />
          <span>
            {language === 'fr'
              ? 'Je souhaite une estimation professionnelle confidentielle par Meriem'
              : 'I would like a confidential market valuation from Meriem'}
          </span>
        </label>

        {!wantsValuation && (
          <div>
            <label htmlFor="asking_price" className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-1.5">
              {language === 'fr' ? 'Prix net vendeur souhaité (MAD)' : 'Expected Asking Price (MAD)'}
            </label>
            <input
              id="asking_price"
              type="number"
              min={100000}
              value={askingPriceMad}
              onChange={(e) => setAskingPriceMad(e.target.value)}
              placeholder="Ex. 4500000"
              className="w-full sm:w-72 bg-white border border-[#E6E0D6] focus:border-[#A65E44] rounded-[2px] px-3.5 py-2 text-sm text-[#1A1918] tabular-nums focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="owner_notes" className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-1.5">
          {language === 'fr' ? 'Précisions (chambres, piscine, travaux, disponibilité...)' : 'Additional details (bedrooms, pool, condition...)'}
        </label>
        <textarea
          id="owner_notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={
            language === 'fr'
              ? 'Indiquez vos contraintes de visite ou précisions sur le bien...'
              : 'Share key property highlights or preferred contact schedule...'
          }
          className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] rounded-[2px] px-3.5 py-2.5 text-sm text-[#1A1918] focus:outline-none"
        />
      </div>

      {formState.status === 'error' && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-[2px] flex items-start gap-2.5 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-2">
            <p>{formState.message}</p>
            <a
              href={buildWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#1A1918] underline"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>
                {language === 'fr' ? 'Contacter Meriem sur WhatsApp' : 'Contact Meriem on WhatsApp'}
              </span>
            </a>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <button
          type="submit"
          disabled={formState.status === 'submitting'}
          className="min-w-[240px] inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#A65E44] hover:bg-[#8C4D36] disabled:opacity-60 text-white text-xs uppercase tracking-[0.2em] font-semibold rounded-[2px] transition-colors cursor-pointer"
        >
          {formState.status === 'submitting' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{language === 'fr' ? 'Envoi sécurisé...' : 'Sending...'}</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>{language === 'fr' ? 'Confier mon Bien à Meriem' : 'Submit to Meriem'}</span>
            </>
          )}
        </button>

        <a
          href={buildWhatsAppLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-[#E6E0D6] hover:border-[#25D366] text-xs uppercase tracking-[0.16em] font-medium text-[#1A1918] rounded-[2px] transition-colors"
        >
          <MessageCircle className="w-4 h-4 text-[#25D366]" />
          <span>{language === 'fr' ? 'Ou directement par WhatsApp' : 'Or WhatsApp directly'}</span>
        </a>
      </div>
    </form>
  );
}
