import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BreadcrumbJsonLd, FaqJsonLd } from '@/components/seo/JsonLd';
import { FaqEntry, CATEGORY_LIST } from '@/data/seoCategories';
import { absoluteUrl } from '@/lib/seo';
import { ShieldCheck, FileCheck2, Landmark, ArrowUpRight, MessageCircle, ChevronRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Acheter à Marrakech : Titre Foncier, VNA & Notariat | Nourlina Immobilier',
  description:
    'Guide juridique et pratique pour acheter une villa, un riad ou un terrain à Marrakech : vérification du Titre Foncier, statut VNA pour étrangers, étapes notariales et accompagnement par Nourlina Immobilier.',
  keywords: [
    'acheter un riad a marrakech',
    'titre foncier marrakech conservation fonciere',
    'vna maroc terrain villa etranger',
    'notaire achat immobilier marrakech',
    'investissement immobilier marrakech etranger mre',
  ],
  alternates: {
    canonical: '/acheter-a-marrakech',
  },
  openGraph: {
    title: 'Acheter à Marrakech : Titre Foncier, VNA & Notariat | Nourlina Immobilier',
    description:
      'Vérification du Titre Foncier, attestation VNA et accompagnement notarial complet pour acquéreurs marocains, MRE et étrangers à Marrakech.',
    url: absoluteUrl('/acheter-a-marrakech'),
    siteName: 'Nourlina Immobilier Marrakech',
    locale: 'fr_FR',
    type: 'website',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Accompagnement juridique achat immobilier Marrakech — Nourlina Immobilier',
      },
    ],
  },
};

const BUYER_FAQS: FaqEntry[] = [
  {
    questionFr: 'Quelle est la différence entre un Titre Foncier et une Melkia à Marrakech ?',
    answerFr:
      'Le Titre Foncier est un acte officiel immatriculé auprès de l’ANCFCC (Conservation Foncière), offrant une sécurité juridique définitive, des limites cadastrales bornées et une garantie contre toute revendication antérieure. Une Melkia est un acte coutumier adoulaire qui nécessite une procédure de réquisition et d’immatriculation pour devenir titré.',
    questionEn: 'What is the difference between a Titre Foncier and a Melkia in Marrakech?',
    answerEn:
      'A Titre Foncier is registered with the national Land Registry (ANCFCC), offering indisputable ownership and surveyed boundaries.',
  },
  {
    questionFr: 'Qu’est-ce que l’attestation VNA (Vocation Non Agricole) pour les acquéreurs étrangers ?',
    answerFr:
      'En zone rurale ou agricole hors périmètre urbain (certains secteurs autour de Marrakech, route d’Amizmiz ou province d’Al Haouz), la loi marocaine exige une autorisation de Vocation Non Agricole (VNA) lorsqu’un acquéreur étranger achète un terrain ou une villa implantée sur foncier agricole. Nourlina Immobilier vérifie la zone et coordonne ce dossier avec le notaire.',
    questionEn: 'What is the VNA certificate for foreign buyers around Marrakech?',
    answerEn:
      'Outside urban zoning, foreign buyers purchasing property classified as agricultural land require VNA (Non-Agricultural Purpose) clearance.',
  },
  {
    questionFr: 'Comment se déroule la signature d’achat chez le notaire à Marrakech ?',
    answerFr:
      'Après audit complet du Titre Foncier et obtention du quitus fiscal, le compromis de vente fixe les conditions et délais, puis l’acte authentique est signé chez un notaire marocain agréé qui procède au paiement sécurisé via compte séquestre (CDG) et à l’inscription à la Conservation Foncière.',
    questionEn: 'How does notarized closing work in Marrakech?',
    answerEn:
      'After title audit and tax clearance, a preliminary agreement is followed by a notarized deed, escrow transfer via the notary, and registration at the Land Registry.',
  },
  {
    questionFr: 'Un acheteur résidant à l’étranger peut-il rapatrier le prix de revente ou ses revenus ?',
    answerFr:
      'Oui, lorsque l’acquisition est financée en devises convertibles via une banque marocaine (compte en dirhams convertibles et déclaration Office des Changes), l’investisseur bénéficie de la garantie légale de retransfert du capital investi et de la plus-value nette après impôt.',
    questionEn: 'Can foreign buyers repatriate resale proceeds from Morocco?',
    answerEn:
      'Yes, purchases funded in foreign currency through a Moroccan convertible bank account qualify for legal repatriation of capital and net capital gains.',
  },
];

export default function AcheterAMarrakechPage() {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Bonjour Meriem, je souhaite échanger sur les démarches juridiques (Titre Foncier / VNA) pour acheter à Marrakech.'
  )}`;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1918] flex flex-col">
      <BreadcrumbJsonLd
        items={[
          { name: 'Accueil', path: '/' },
          { name: 'Acheter à Marrakech', path: '/acheter-a-marrakech' },
        ]}
      />
      <FaqJsonLd faqs={BUYER_FAQS} />

      <Header />

      <main className="flex-1 pt-28 pb-20 px-6 md:px-10 max-w-5xl mx-auto w-full">
        {/* Breadcrumb */}
        <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-xs text-[#6E6A63] mb-8 border-b border-[#E6E0D6] pb-4">
          <Link href="/" className="hover:text-[#A65E44] transition-colors">
            Accueil
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#C5A880]" />
          <span className="text-[#1A1918] font-medium">Acheter à Marrakech — Expertise Juridique</span>
        </nav>

        {/* Page Hero */}
        <header className="mb-12 border-b border-[#E6E0D6] pb-10">
          <span className="text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold mb-3 block">
            Sécurité Juridique &amp; Notariat • Nourlina Immobilier
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#1A1918] font-medium tracking-tight leading-[1.12]">
            Acheter à Marrakech en Toute Sécurité : Titre Foncier, VNA &amp; Notariat
          </h1>
          <p className="mt-5 text-sm sm:text-base text-[#6E6A63] font-light leading-relaxed max-w-3xl">
            Acquérir une villa avec piscine, un riad en Médina ou un domaine sur la route d’Amizmiz impose une rigueur juridique sans compromis. Forte de 10 ans d’expérience à Marrakech, l’équipe de <strong className="font-medium text-[#1A1918]">Nourlina Immobilier</strong> sécurise chaque étape auprès de la Conservation Foncière et de notaires agréés.
          </p>
        </header>

        {/* 3 Core Pillars */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-6">
            <div className="w-10 h-10 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-xl font-medium text-[#1A1918] mb-2">1. Audit du Titre Foncier</h2>
            <p className="text-xs text-[#6E6A63] leading-relaxed font-light">
              Levée systématique du certificat de propriété à l’ANCFCC pour vérifier l’absence d’hypothèques, saisies, servitudes ou litiges avant toute offre.
            </p>
          </div>

          <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-6">
            <div className="w-10 h-10 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-4">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-xl font-medium text-[#1A1918] mb-2">2. Statut Urbanisme &amp; VNA</h2>
            <p className="text-xs text-[#6E6A63] leading-relaxed font-light">
              Contrôle du périmètre urbain ou rural, du permis d’habiter, des licences hôtelières et gestion des demandes de Vocation Non Agricole (VNA).
            </p>
          </div>

          <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-6">
            <div className="w-10 h-10 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-4">
              <Landmark className="w-5 h-5" />
            </div>
            <h2 className="font-serif text-xl font-medium text-[#1A1918] mb-2">3. Accompagnement Notarial</h2>
            <p className="text-xs text-[#6E6A63] leading-relaxed font-light">
              Rédaction du compromis, structuration du paiement en devises convertibles (Office des Changes) et signature définitive en toute confidentialité.
            </p>
          </div>
        </section>

        {/* Detailed FAQ */}
        <section className="mb-14">
          <h2 className="font-serif text-2xl sm:text-3xl text-[#1A1918] font-medium mb-6">
            Questions Fréquentes des Acquéreurs &amp; Investisseurs
          </h2>
          <div className="space-y-4">
            {BUYER_FAQS.map((faq) => (
              <div key={faq.questionFr} className="bg-white border border-[#E6E0D6] rounded-[2px] p-6">
                <h3 className="font-serif text-lg sm:text-xl font-medium text-[#1A1918] mb-2">
                  {faq.questionFr}
                </h3>
                <p className="text-xs sm:text-sm text-[#6E6A63] leading-relaxed font-light">
                  {faq.answerFr}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Direct Meriem Consultation Box */}
        <section className="bg-[#141414] text-white rounded-[2px] p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-14">
          <div>
            <span className="text-[10px] uppercase tracking-[0.24em] text-[#C5A880] font-semibold block mb-1">
              Conseil Confidentiel • Meriem
            </span>
            <h2 className="font-serif text-2xl font-medium">
              Un projet d’acquisition à Marrakech ?
            </h2>
            <p className="mt-2 text-xs text-white/70 max-w-xl font-light">
              Échangez directement avec Meriem sur la situation juridique d’un bien ou votre recherche sur-mesure à Marrakech et dans le Haouz.
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs uppercase tracking-[0.18em] font-semibold rounded-[2px] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Échanger sur WhatsApp</span>
          </a>
        </section>

        {/* Category Links */}
        <section className="border-t border-[#E6E0D6] pt-10">
          <h2 className="font-serif text-2xl text-[#1A1918] font-medium mb-6">
            Consulter nos biens vérifiés par catégorie
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {CATEGORY_LIST.map((cat) => (
              <Link
                key={cat.slug}
                href={`/${cat.slug}`}
                className="p-4 bg-white border border-[#E6E0D6] hover:border-[#A65E44] rounded-[2px] transition-colors flex items-center justify-between gap-2 group"
              >
                <span className="text-xs font-medium text-[#1A1918] group-hover:text-[#A65E44]">
                  {cat.labelFr}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#C5A880] shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
