import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BreadcrumbJsonLd, FaqJsonLd } from '@/components/seo/JsonLd';
import { FaqEntry } from '@/data/seoCategories';
import { absoluteUrl } from '@/lib/seo';
import { VendreContentClient } from './VendreContentClient';

export const metadata: Metadata = {
  title: 'Vendre ou Estimer votre Bien à Marrakech | Villa, Riad Titré & Melkia — Nourlina',
  description:
    'Confiez la vente ou l’estimation de votre villa, riad (Titre Foncier, Réquisition ou Melkia), appartement, hôtel ou terrain à Nourlina Immobilier Marrakech. Diffusion publique ou off-market confidentielle.',
  keywords: [
    'vendre villa marrakech',
    'estimer bien immobilier marrakech',
    'vendre riad medina marrakech',
    'vendre bien melkia marrakech',
    'agence immobiliere mandat vente marrakech',
    'vendre bien immobilier maroc mre procuration',
  ],
  alternates: {
    canonical: '/vendre',
  },
  openGraph: {
    title: 'Confier ou Estimer votre Bien à Marrakech | Nourlina Immobilier',
    description:
      '10 ans d’expérience, 221 biens vendus à Marrakech. Accompagnement discret des propriétaires (Titre Foncier, Réquisition & Melkia).',
    url: absoluteUrl('/vendre'),
    siteName: 'Nourlina Immobilier Marrakech',
    locale: 'fr_FR',
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Confier votre bien à Nourlina Immobilier Marrakech' }],
  },
};

const SELLER_FAQS: FaqEntry[] = [
  {
    questionFr: 'Acceptez-vous à la vente les biens en Melkia ou en Réquisition en plus du Titre Foncier ?',
    answerFr:
      'Oui. Nourlina Immobilier étudie aussi bien les biens disposant d’un Titre Foncier définitif que les riads ou terrains sous Réquisition ou Melkia. Nous vérifions les actes en amont avec notaire et adoul afin de sécuriser la régularisation ou la transaction.',
    questionEn: 'Do you list Melkia and Requisition properties as well as Titre Foncier?',
    answerEn:
      'Yes, we handle titled properties as well as properties under Requisition or Melkia deeds with full notarial auditing.',
  },
  {
    questionFr: 'Puis-je vendre mon bien confidentiellement sans qu’il apparaisse sur le site ou les portails ?',
    answerFr:
      'Oui. Avec l’option Off-Market (vente confidentielle), votre bien n’est pas affiché publiquement : Meriem le présente exclusivement de gré à gré à des acquéreurs et investisseurs pré-qualifiés.',
    questionEn: 'Can I sell confidentially without public online listing?',
    answerEn:
      'Yes. With our Off-Market option, Meriem presents your property discreetly to vetted buyers only.',
  },
  {
    questionFr: 'Comment vendre un bien à Marrakech si je réside à l’étranger (MRE ou expatrié) ?',
    answerFr:
      'Nous organisons l’estimation, la constitution du dossier fiscal (quitus, TPI) et les visites sur place. La signature peut se faire via procuration authentique consulaire ou notariale, avec accompagnement complet sur le rapatriement légal du produit de vente.',
    questionEn: 'How can owners living abroad sell a property in Marrakech?',
    answerEn:
      'We handle valuation, visits, tax clearance, and notarized power-of-attorney closing for non-resident owners.',
  },
  {
    questionFr: 'Quels documents préparer pour mettre en vente rapidement ?',
    answerFr:
      'Pour démarrer sereinement : copie du Titre Foncier (ou Melkia / récépissé de réquisition), plan cadastral, permis d’habiter s’il s’agit d’une construction récente, et pièce d’identité du ou des propriétaires.',
    questionEn: 'What documents are needed to list a property?',
    answerEn:
      'Copy of the Title Deed (or Melkia/Requisition receipt), cadastral plan, habitation permit, and owner ID.',
  },
];

export default function VendrePage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1918] flex flex-col">
      <BreadcrumbJsonLd
        items={[
          { name: 'Accueil', path: '/' },
          { name: 'Vendre un Bien', path: '/vendre' },
        ]}
      />
      <FaqJsonLd faqs={SELLER_FAQS} />

      <Header />

      <main className="flex-1 pt-28 pb-20 px-6 md:px-10 max-w-7xl mx-auto w-full">
        <VendreContentClient sellerFaqs={SELLER_FAQS} />
      </main>

      <SiteFooter />
    </div>
  );
}
