import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BreadcrumbJsonLd, FaqJsonLd } from '@/components/seo/JsonLd';
import { SellPropertyForm } from '@/components/sell/SellPropertyForm';
import { FaqEntry } from '@/data/seoCategories';
import { absoluteUrl } from '@/lib/seo';
import { Award, ChevronRight, EyeOff, KeyRound, ShieldCheck, Users } from 'lucide-react';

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
        {/* Breadcrumb */}
        <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-xs text-[#6E6A63] mb-8 border-b border-[#E6E0D6] pb-4">
          <Link href="/" className="hover:text-[#A65E44] transition-colors">
            Accueil
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#C5A880]" />
          <span className="text-[#1A1918] font-medium">Estimer &amp; Vendre votre Bien</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-16">
          {/* Left Narrative & Reassurance */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold block mb-3">
                Propriétaires Vendeurs • Marrakech &amp; Al Haouz
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#1A1918] font-medium tracking-tight leading-[1.12]">
                Confiez la Vente de votre Bien à Meriem
              </h1>
              <p className="mt-5 text-sm sm:text-base text-[#6E6A63] font-light leading-relaxed">
                Que votre propriété dispose d’un <strong className="font-medium text-[#1A1918]">Titre Foncier</strong>, d’une <strong className="font-medium text-[#1A1918]">Réquisition</strong> ou d’une <strong className="font-medium text-[#1A1918]">Melkia</strong>, nous réalisons une estimation réaliste et sélectionnons uniquement des acquéreurs solvables.
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-5 bg-white border border-[#E6E0D6] rounded-[2px] flex items-start gap-3.5">
                <ShieldCheck className="w-5 h-5 text-[#A65E44] shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-serif text-lg font-medium text-[#1A1918]">
                    Titre Foncier, Réquisition &amp; Melkia
                  </h2>
                  <p className="text-xs text-[#6E6A63] mt-1 leading-relaxed font-light">
                    Audit complet du dossier foncier en amont pour rassurer les acheteurs locaux, MRE et internationaux et éviter les blocages chez le notaire.
                  </p>
                </div>
              </div>

              <div className="p-5 bg-white border border-[#E6E0D6] rounded-[2px] flex items-start gap-3.5">
                <EyeOff className="w-5 h-5 text-[#A65E44] shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-serif text-lg font-medium text-[#1A1918]">
                    Commercialisation Publique ou Off-Market
                  </h2>
                  <p className="text-xs text-[#6E6A63] mt-1 leading-relaxed font-light">
                    Vous gardez le contrôle : mise en ligne éditoriale soignée sur notre portail ou présentation strictement confidentielle à notre fichier privé.
                  </p>
                </div>
              </div>
            </div>

            {/* Verified Track Record */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-4 bg-white border border-[#E6E0D6] rounded-[2px]">
                <Award className="w-4 h-4 text-[#A65E44] mb-2" />
                <span className="font-serif text-2xl font-medium text-[#1A1918] tabular-nums block">10</span>
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#6E6A63]">Ans d’expérience</span>
              </div>
              <div className="p-4 bg-white border border-[#E6E0D6] rounded-[2px]">
                <KeyRound className="w-4 h-4 text-[#A65E44] mb-2" />
                <span className="font-serif text-2xl font-medium text-[#1A1918] tabular-nums block">221</span>
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#6E6A63]">Biens vendus</span>
              </div>
              <div className="p-4 bg-white border border-[#E6E0D6] rounded-[2px]">
                <Users className="w-4 h-4 text-[#A65E44] mb-2" />
                <span className="font-serif text-2xl font-medium text-[#1A1918] tabular-nums block">396</span>
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#6E6A63]">Clients</span>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <SellPropertyForm />
          </div>
        </div>

        {/* Seller FAQ Section */}
        <section className="border-t border-[#E6E0D6] pt-12">
          <h2 className="font-serif text-2xl sm:text-3xl text-[#1A1918] font-medium mb-8">
            Questions Fréquentes des Propriétaires Vendeurs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SELLER_FAQS.map((faq) => (
              <div key={faq.questionFr} className="p-6 bg-white border border-[#E6E0D6] rounded-[2px]">
                <h3 className="font-serif text-lg font-medium text-[#1A1918] mb-2">
                  {faq.questionFr}
                </h3>
                <p className="text-xs sm:text-sm text-[#6E6A63] leading-relaxed font-light">
                  {faq.answerFr}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
