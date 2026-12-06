import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BreadcrumbJsonLd, FaqJsonLd } from '@/components/seo/JsonLd';
import { FaqEntry } from '@/data/seoCategories';
import { absoluteUrl } from '@/lib/seo';
import { AcheterContentClient } from './AcheterContentClient';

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
      'A Titre Foncier is registered with the national Land Registry (ANCFCC), offering indisputable ownership and surveyed boundaries. A Melkia is a traditional adoulaire deed requiring requisition and registration steps to obtain a full land title.',
  },
  {
    questionFr: 'Qu’est-ce que l’attestation VNA (Vocation Non Agricole) pour les acquéreurs étrangers ?',
    answerFr:
      'En zone rurale ou agricole hors périmètre urbain (certains secteurs autour de Marrakech, route d’Amizmiz ou province d’Al Haouz), la loi marocaine exige une autorisation de Vocation Non Agricole (VNA) lorsqu’un acquéreur étranger achète un terrain ou une villa implantée sur foncier agricole. Nourlina Immobilier vérifie la zone et coordonne ce dossier avec le notaire.',
    questionEn: 'What is the VNA certificate for foreign buyers around Marrakech?',
    answerEn:
      'Outside urban zoning, foreign buyers purchasing property classified as agricultural land require VNA (Non-Agricultural Purpose) clearance. Nourlina Immobilier audits zoning and coordinates the application with your notary.',
  },
  {
    questionFr: 'Comment se déroule la signature d’achat chez le notaire à Marrakech ?',
    answerFr:
      'Après audit complet du Titre Foncier et obtention du quitus fiscal, le compromis de vente fixe les conditions et délais, puis l’acte authentique est signé chez un notaire marocain agréé qui procède au paiement sécurisé via compte séquestre (CDG) et à l’inscription à la Conservation Foncière.',
    questionEn: 'How does notarized closing work in Marrakech?',
    answerEn:
      'After title audit and tax clearance, a preliminary agreement is followed by a notarized deed, escrow transfer via the notary (CDG), and official registration at the Land Registry.',
  },
  {
    questionFr: 'Un acheteur résidant à l’étranger peut-il rapatrier le prix de revente ou ses revenus ?',
    answerFr:
      'Oui, lorsque l’acquisition est financée en devises convertibles via une banque marocaine (compte en dirhams convertibles et déclaration Office des Changes), l’investisseur bénéficie de la garantie légale de retransfert du capital investi et de la plus-value nette après impôt.',
    questionEn: 'Can foreign buyers repatriate resale proceeds from Morocco?',
    answerEn:
      'Yes, purchases funded in foreign currency through a Moroccan convertible bank account (with Office des Changes declaration) qualify for legal repatriation of invested capital and net capital gains.',
  },
];

export default function AcheterAMarrakechPage() {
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
        <AcheterContentClient buyerFaqs={BUYER_FAQS} />
      </main>

      <SiteFooter />
    </div>
  );
}
