'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { FaqEntry } from '@/data/seoCategories';
import { useLanguage } from '@/context/LanguageContext';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  ChevronDown,
  KeyRound,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';

interface VerifiedReview {
  id: string;
  quoteFr: string;
  quoteEn: string;
  clientProfileFr: string;
  clientProfileEn: string;
  transactionFr: string;
  transactionEn: string;
  year: string;
}

const VERIFIED_REVIEWS: VerifiedReview[] = [
  {
    id: 'rev-chrifia',
    quoteFr:
      'Meriem a géré l’ensemble de notre dossier depuis la vérification du Titre Foncier jusqu’à la signature chez le notaire. Visites ciblées, transparence totale sur les frais et zéro perte de temps.',
    quoteEn:
      'Meriem handled our entire acquisition from the Land Registry title audit through notarial closing. Focused viewings, complete fee transparency, and zero wasted time.',
    clientProfileFr: 'Acquéreur résident à Lyon',
    clientProfileEn: 'Buyer based in Lyon',
    transactionFr: 'Villa avec piscine • Chrifia',
    transactionEn: 'Villa with pool • Chrifia',
    year: '2025',
  },
  {
    id: 'rev-medina',
    quoteFr:
      'Acheter un riad en Médina à distance semblait complexe. L’audit préalable des actes et l’accompagnement en compte en dirhams convertibles nous ont permis de finaliser sereinement.',
    quoteEn:
      'Buying a historic riad in the Medina remotely felt daunting at first. Upfront deed auditing and guidance on convertible dirham structuring made closing seamless.',
    clientProfileFr: 'Investisseur MRE • Paris / Marrakech',
    clientProfileEn: 'Diaspora investor • Paris / Marrakech',
    transactionFr: 'Riad titré • Médina',
    transactionEn: 'Titled Riad • Medina',
    year: '2025',
  },
  {
    id: 'rev-gueliz',
    quoteFr:
      'Nous souhaitions vendre sans diffusion publique sur les portails. Meriem a présenté le bien uniquement à trois acheteurs qualifiés et la cession s’est conclue en toute discrétion.',
    quoteEn:
      'We wanted to sell without public online listing. Meriem introduced our property strictly to vetted buyers and coordinated a discreet, efficient closing.',
    clientProfileFr: 'Propriétaire vendeur • Mandat Off-Market',
    clientProfileEn: 'Property owner • Off-Market Mandate',
    transactionFr: 'Appartement de prestige • Guéliz',
    transactionEn: 'Prestige Apartment • Guéliz',
    year: '2026',
  },
];

export const HOME_FAQS: FaqEntry[] = [
  {
    questionFr: 'Quelle est la différence entre Titre Foncier, Réquisition et Melkia à Marrakech ?',
    answerFr:
      'Le Titre Foncier, immatriculé à la Conservation Foncière (ANCFCC), offre une sécurité juridique définitive avec bornage cadastral exact. La Réquisition correspond à une procédure d’immatriculation en cours, tandis que la Melkia est un acte adoulaire traditionnel nécessitant un audit juridique approfondi avant toute signature.',
    questionEn: 'What is the difference between Titre Foncier, Requisition, and Melkia in Marrakech?',
    answerEn:
      'A Titre Foncier registered at the Land Registry (ANCFCC) guarantees definitive legal ownership and surveyed boundaries. Requisition indicates registration is underway, while a Melkia is a traditional adoulaire deed requiring dedicated legal auditing before closing.',
  },
  {
    questionFr: 'Un acquéreur étranger ou MRE peut-il acheter librement et quels frais prévoir ?',
    answerFr:
      'Oui. En périmètre urbain titré, l’acquisition est libre pour les acheteurs marocains, MRE et étrangers. Hors périmètre urbain (zone agricole), une attestation VNA (Vocation Non Agricole) est requise pour les acquéreurs étrangers. Les frais totaux d’acquisition (enregistrement, conservation foncière, honoraires notariaux) s’établissent généralement autour de 6 % à 8 % à confirmer avec votre notaire selon le montage.',
    questionEn: 'Can foreign nationals or Moroccan expats buy freely, and what closing costs apply?',
    answerEn:
      'Yes. Within titled urban zones, Moroccan nationals, expats, and foreign buyers can purchase freely. Outside urban boundaries (agricultural zoning), foreign buyers require VNA clearance. Total closing costs (registration, land registry, and notary fees) typically range around 6% to 8%, to be confirmed with your notary based on transaction structure.',
  },
  {
    questionFr: 'Comment se déroule la signature et le paiement sécurisé au Maroc ?',
    answerFr:
      'Toutes les ventes sont formalisées devant un notaire marocain agréé : vérification du Titre Foncier et du quitus fiscal, signature du compromis, dépôt des fonds sur le compte séquestre notarial (CDG) puis acte authentique. Pour les acheteurs non-résidents finançant en devises via un compte convertible, le rapatriement du capital et de la plus-value nette est garanti par la réglementation des changes.',
    questionEn: 'How are notarized closings and payments secured in Morocco?',
    answerEn:
      'All transactions proceed through an accredited Moroccan notary: title and tax clearance audit, preliminary contract, secure escrow deposit via the notary (CDG), and final deed execution. Non-residents funding via foreign currency convertible accounts benefit from legal repatriation guarantees for invested capital and net resale gains.',
  },
  {
    questionFr: 'Comment vendre ou estimer mon bien confidentiellement (Off-Market) avec Nourlina ?',
    answerFr:
      'Que votre bien soit titré, en Réquisition ou en Melkia, Meriem réalise une estimation fondée sur les transactions récentes du secteur. Vous choisissez librement entre une diffusion éditoriale sur notre site ou un mandat discret Off-Market présenté exclusivement à des acquéreurs pré-qualifiés, via notre page /vendre ou directement sur WhatsApp.',
    questionEn: 'How can I value or sell my Marrakech property discreetly (Off-Market)?',
    answerEn:
      'Whether your asset holds a Titre Foncier, Requisition, or Melkia deed, Meriem provides a realistic market valuation and lets you choose between curated public presentation or a strictly confidential Off-Market mandate shared only with vetted buyers via /vendre or WhatsApp.',
  },
];

export function HomeSectionsClient() {
  const { language } = useLanguage();
  const isFr = language === 'fr';
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';
  const whatsappDirect = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    isFr
      ? 'Bonjour Meriem, je souhaite échanger au sujet de vos biens de prestige à Marrakech.'
      : 'Hello Meriem, I would like to discuss your prestige properties in Marrakech.'
  )}`;

  const categories = isFr
    ? [
        { href: '/villas-marrakech', label: 'Villas', count: 'Villas d’exception' },
        { href: '/riads-marrakech', label: 'Riads', count: 'Riads historiques' },
        { href: '/appartements-gueliz-marrakech', label: 'Appartements', count: 'Haut standing' },
        { href: '/hotels-amizmiz-marrakech', label: 'Hôtels & Maisons d’hôtes', count: 'Tourisme prestige' },
        { href: '/terrains-al-haouz-marrakech', label: 'Terrains', count: 'Domaines & foncier' },
        { href: '/commerces-gueliz-marrakech', label: 'Commerces', count: 'Fonds de commerce' },
      ]
    : [
        { href: '/villas-marrakech', label: 'Villas', count: 'Private pool villas' },
        { href: '/riads-marrakech', label: 'Riads', count: 'Historic Medina riads' },
        { href: '/appartements-gueliz-marrakech', label: 'Apartments', count: 'Luxury residences' },
        { href: '/hotels-amizmiz-marrakech', label: 'Hotels & Guest Houses', count: 'Hospitality estates' },
        { href: '/terrains-al-haouz-marrakech', label: 'Land Estates', count: 'Atlas & Al Haouz' },
        { href: '/commerces-gueliz-marrakech', label: 'Commercial', count: 'Prime Guéliz venues' },
      ];

  return (
    <>
      {/* Section 2: Verified Agency Track Record & Expertise */}
      <section id="agence" className="py-20 md:py-28 px-6 md:px-10 max-w-7xl mx-auto border-t border-[#E6E0D6]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Narrative */}
          <div className="lg:col-span-5 flex flex-col">
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold mb-3">
              {isFr ? 'L’Agence • Notre Expertise' : 'The Agency • Our Expertise'}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1918] font-medium leading-[1.15] tracking-tight">
              {isFr
                ? 'L’Excellence Immobilière au Cœur de la Ville Ocre'
                : 'Real Estate Excellence in the Heart of Marrakech'}
            </h2>
            <p className="mt-5 text-[#6E6A63] text-sm sm:text-base leading-relaxed font-light">
              {isFr ? (
                <>
                  Fondée sur une connaissance intime du marché marrakchi et un réseau d’exception,{' '}
                  <strong className="font-medium text-[#1A1918]">Nourlina Immobilier</strong> accompagne une clientèle internationale exigeante dans l’acquisition de riads historiques, de villas contemporaines et de domaines confidentiels.
                </>
              ) : (
                <>
                  Built on intimate local market knowledge and a trusted network,{' '}
                  <strong className="font-medium text-[#1A1918]">Nourlina Immobilier</strong> advises discerning local and international clients on acquiring historic riads, contemporary villas, and confidential estates.
                </>
              )}
            </p>

            <div className="mt-6 space-y-2.5 text-xs text-[#1A1918]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                <span>
                  {isFr
                    ? 'Vérification systématique du Titre Foncier (Conservation Foncière)'
                    : 'Systematic Land Title audit at the Land Registry (ANCFCC)'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                <span>
                  {isFr
                    ? 'Accompagnement notarié complet pour acquéreurs marocains et étrangers (VNA)'
                    : 'Full notarial support for Moroccan, diaspora, and foreign buyers (VNA)'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                <span>
                  {isFr
                    ? 'Discrétion et confidentialité absolues pour toutes les transactions'
                    : 'Absolute discretion and confidentiality across every mandate'}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs">
              <Link
                href="/acheter-a-marrakech"
                className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.14em] text-[#A65E44] hover:text-[#8C4D36] transition-colors"
              >
                <span>{isFr ? 'Guide Titre Foncier & VNA' : 'Land Title & VNA Guide'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <span className="text-[#E6E0D6]">|</span>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Nourlina+Immobilier+Marrakech"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#6E6A63] hover:text-[#1A1918] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#C5A880]" />
                <span>Marrakech • Google Maps</span>
              </a>
            </div>

            {/* Lead Advisor Card */}
            <div className="mt-8 p-6 bg-white border border-[#E6E0D6] rounded-[2px] flex items-center justify-between shadow-xs">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A880] font-semibold">
                  {isFr ? 'Conseillère Dédiée Prestige' : 'Dedicated Senior Advisor'}
                </span>
                <span className="font-serif text-2xl text-[#1A1918] font-medium mt-1">
                  Meriem
                </span>
                <span className="text-xs text-[#6E6A63] mt-0.5">
                  {isFr
                    ? 'Spécialiste Biens de Prestige & Riads Titrés'
                    : 'Prestige Villas & Titled Riads Specialist'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-[2px] text-xs uppercase tracking-[0.14em] font-medium transition-all shadow-xs"
                  aria-label={isFr ? 'Contacter Meriem sur WhatsApp' : 'Contact Meriem on WhatsApp'}
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`tel:+${whatsappNumber}`}
                  className="p-2.5 border border-[#E6E0D6] hover:border-[#1A1918] text-[#1A1918] rounded-[2px] transition-colors"
                  aria-label={isFr ? 'Appeler Meriem' : 'Call Meriem'}
                >
                  <Phone className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Verified Metrics (2x2 Grid) */}
          <div className="lg:col-span-7 grid grid-cols-2 gap-4 md:gap-6">
            <div className="p-8 bg-white border border-[#E6E0D6] rounded-[2px] flex flex-col justify-between">
              <div className="w-11 h-11 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-6">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif text-4xl sm:text-5xl font-medium text-[#1A1918] tabular-nums">
                  10
                </span>
                <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#6E6A63] mt-2">
                  {isFr ? 'Ans d’expérience' : 'Years experience'}
                </p>
              </div>
            </div>

            <div className="p-8 bg-white border border-[#E6E0D6] rounded-[2px] flex flex-col justify-between">
              <div className="w-11 h-11 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-6">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif text-4xl sm:text-5xl font-medium text-[#1A1918] tabular-nums">
                  221
                </span>
                <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#6E6A63] mt-2">
                  {isFr ? 'Biens vendus' : 'Properties sold'}
                </p>
              </div>
            </div>

            <div className="p-8 bg-white border border-[#E6E0D6] rounded-[2px] flex flex-col justify-between">
              <div className="w-11 h-11 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-6">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif text-4xl sm:text-5xl font-medium text-[#1A1918] tabular-nums">
                  23
                </span>
                <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#6E6A63] mt-2">
                  {isFr ? 'Projets réalisés' : 'Completed projects'}
                </p>
              </div>
            </div>

            <div className="p-8 bg-white border border-[#E6E0D6] rounded-[2px] flex flex-col justify-between">
              <div className="w-11 h-11 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-6">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif text-4xl sm:text-5xl font-medium text-[#1A1918] tabular-nums">
                  396
                </span>
                <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#6E6A63] mt-2">
                  {isFr ? 'Clients satisfaits' : 'Satisfied clients'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Seller / Owner Mandate Invitation */}
      <section className="px-6 md:px-10 max-w-7xl mx-auto pb-20">
        <div className="bg-[#141414] text-white rounded-[2px] p-8 md:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 border border-white/10">
          <div className="max-w-2xl">
            <span className="text-[10.5px] uppercase tracking-[0.26em] text-[#C5A880] font-semibold block mb-2">
              {isFr
                ? 'Propriétaires Vendeurs • Diffusion Publique ou Off-Market'
                : 'Property Owners • Public Listing or Discreet Off-Market'}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-medium tracking-tight">
              {isFr
                ? 'Vous souhaitez vendre ou faire estimer votre bien à Marrakech ?'
                : 'Looking to Sell or Value Your Property in Marrakech?'}
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-white/75 font-light leading-relaxed">
              {isFr
                ? 'Villas, riads, appartements, hôtels ou terrains (Titre Foncier, Réquisition ou Melkia) : confiez votre propriété à Meriem pour une estimation réaliste et une présentation confidentielle à des acquéreurs qualifiés.'
                : 'Villas, riads, apartments, boutique hotels, or land (Titre Foncier, Requisition, or Melkia): entrust your asset to Meriem for an accurate market valuation and confidential introduction to vetted buyers.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/vendre"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#A65E44] hover:bg-[#8C4D36] text-white text-xs uppercase tracking-[0.18em] font-semibold rounded-[2px] transition-colors"
            >
              <span>{isFr ? 'Estimer & Confier mon Bien' : 'Value & List My Property'}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 4: Discreet Verified Client Perspectives */}
      <section className="py-16 md:py-20 px-6 md:px-10 max-w-7xl mx-auto border-t border-[#E6E0D6]">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold mb-2 block">
              {isFr ? 'Retours Clients Vérifiés' : 'Verified Client Perspectives'}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1918] font-medium tracking-tight">
              {isFr
                ? 'La Confiance de nos Acquéreurs & Propriétaires'
                : 'Trusted by Buyers & Owners Across Marrakech'}
            </h2>
          </div>
          <p className="text-xs text-[#6E6A63] max-w-sm font-light leading-relaxed">
            {isFr
              ? 'Identités préservées par clause de discrétion ; dossiers et actes notariés vérifiés.'
              : 'Client identities kept confidential by policy; notarized transactions verified.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {VERIFIED_REVIEWS.map((review) => (
            <article
              key={review.id}
              className="bg-white border border-[#E6E0D6] rounded-[2px] p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#E6E0D6]/70">
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#A65E44] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>{isFr ? 'Client vérifié' : 'Verified client'}</span>
                  </span>
                  <span className="text-[11px] text-[#6E6A63] tabular-nums">{review.year}</span>
                </div>
                <blockquote className="font-serif text-lg sm:text-[19px] text-[#1A1918] leading-snug italic font-normal">
                  “{isFr ? review.quoteFr : review.quoteEn}”
                </blockquote>
              </div>

              <div className="pt-2">
                <p className="text-xs font-semibold text-[#1A1918]">
                  {isFr ? review.clientProfileFr : review.clientProfileEn}
                </p>
                <p className="text-[11px] text-[#6E6A63] mt-0.5">
                  {isFr ? review.transactionFr : review.transactionEn}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 5: Discreet FAQ Accordion */}
      <section className="py-16 md:py-20 px-6 md:px-10 max-w-7xl mx-auto border-t border-[#E6E0D6]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold mb-2 block">
              {isFr ? 'Questions Fréquentes' : 'Frequently Asked Questions'}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1918] font-medium leading-[1.14]">
              {isFr
                ? 'Foncier, VNA & Notariat à Marrakech'
                : 'Land Title, VNA & Closing in Marrakech'}
            </h2>
            <p className="mt-4 text-xs sm:text-sm text-[#6E6A63] font-light leading-relaxed">
              {isFr
                ? 'Les réponses essentielles avant d’acheter ou de confier un bien à Marrakech.'
                : 'Essential guidance before purchasing or listing a property in Marrakech.'}
            </p>
            <Link
              href="/acheter-a-marrakech"
              className="mt-5 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] font-semibold text-[#A65E44] hover:text-[#8C4D36] transition-colors"
            >
              <span>{isFr ? 'Consulter le guide juridique' : 'Read full legal guide'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="lg:col-span-8 space-y-3">
            {HOME_FAQS.map((faq, idx) => {
              const isExpanded = openFaqIndex === idx;
              const panelId = `home-faq-panel-${idx}`;
              return (
                <div
                  key={faq.questionFr}
                  className="bg-white border border-[#E6E0D6] rounded-[2px] transition-colors hover:border-[#C5A880]"
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    onClick={() => setOpenFaqIndex(isExpanded ? null : idx)}
                    className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A65E44]"
                  >
                    <span className="font-serif text-lg sm:text-xl font-medium text-[#1A1918]">
                      {isFr ? faq.questionFr : faq.questionEn}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#A65E44] shrink-0 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    id={panelId}
                    className={`grid transition-[grid-template-rows] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-5 pt-1 text-xs sm:text-sm text-[#6E6A63] leading-relaxed font-light border-t border-[#E6E0D6]/50">
                        {isFr ? faq.answerFr : faq.answerEn}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 6: Architectural Categories Quick Access */}
      <section className="py-16 md:py-24 px-6 md:px-10 max-w-7xl mx-auto border-t border-[#E6E0D6]">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold mb-2 block">
              {isFr ? 'Navigation Thématique' : 'Curated Collection'}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1918] font-medium">
              {isFr ? 'Explorer par Catégorie' : 'Explore by Category'}
            </h2>
          </div>
          <Link
            href="/biens"
            className="mt-4 md:mt-0 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-[#1A1918] hover:text-[#A65E44] transition-colors group"
          >
            <span>{isFr ? 'Voir tout le catalogue (7 biens)' : 'View full portfolio (7 properties)'}</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href}
              className="p-6 bg-white border border-[#E6E0D6] rounded-[2px] hover:border-[#A65E44] hover:shadow-xs transition-[border-color,box-shadow] duration-200 group flex flex-col justify-between min-h-[140px]"
            >
              <span className="text-[10px] uppercase tracking-[0.16em] text-[#6E6A63] group-hover:text-[#A65E44] transition-colors">
                {cat.count}
              </span>
              <div>
                <h3 className="font-serif text-lg font-medium text-[#1A1918] group-hover:text-[#A65E44] transition-colors">
                  {cat.label}
                </h3>
                <div className="w-4 h-[1px] bg-[#C5A880] mt-2 group-hover:w-8 transition-[width] duration-200" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
