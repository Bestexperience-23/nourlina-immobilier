'use client';

import React from 'react';
import Link from 'next/link';
import { SellPropertyForm } from '@/components/sell/SellPropertyForm';
import type { FaqEntry } from '@/data/seoCategories';
import { useLanguage } from '@/context/LanguageContext';
import { Award, ChevronRight, EyeOff, KeyRound, ShieldCheck, Users } from 'lucide-react';

export function VendreContentClient({ sellerFaqs }: { sellerFaqs: FaqEntry[] }) {
  const { language } = useLanguage();
  const isFr = language === 'fr';

  return (
    <>
      {/* Breadcrumb */}
      <nav
        aria-label="Fil d'Ariane"
        className="flex items-center gap-2 text-xs text-[#6E6A63] mb-8 border-b border-[#E6E0D6] pb-4"
      >
        <Link href="/" className="hover:text-[#A65E44] transition-colors">
          {isFr ? 'Accueil' : 'Home'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#C5A880]" />
        <span className="text-[#1A1918] font-medium">
          {isFr ? 'Estimer & Vendre votre Bien' : 'Value & Sell Your Property'}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-16">
        {/* Left Narrative & Reassurance */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold block mb-3">
              {isFr
                ? 'Propriétaires Vendeurs • Marrakech & Al Haouz'
                : 'Property Owners • Marrakech & Al Haouz'}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#1A1918] font-medium tracking-tight leading-[1.12]">
              {isFr
                ? 'Confiez la Vente de votre Bien à Meriem'
                : 'Entrust Your Property Sale to Meriem'}
            </h1>
            <p className="mt-5 text-sm sm:text-base text-[#6E6A63] font-light leading-relaxed">
              {isFr ? (
                <>
                  Que votre propriété dispose d’un <strong className="font-medium text-[#1A1918]">Titre Foncier</strong>, d’une <strong className="font-medium text-[#1A1918]">Réquisition</strong> ou d’une <strong className="font-medium text-[#1A1918]">Melkia</strong>, nous réalisons une estimation réaliste et sélectionnons uniquement des acquéreurs solvables.
                </>
              ) : (
                <>
                  Whether your property holds a <strong className="font-medium text-[#1A1918]">Titre Foncier</strong>, <strong className="font-medium text-[#1A1918]">Réquisition</strong>, or <strong className="font-medium text-[#1A1918]">Melkia</strong> deed, we provide an accurate market valuation and introduce strictly vetted, qualified buyers.
                </>
              )}
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-5 bg-white border border-[#E6E0D6] rounded-[2px] flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-[#A65E44] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-serif text-lg font-medium text-[#1A1918]">
                  {isFr ? 'Titre Foncier, Réquisition & Melkia' : 'Titre Foncier, Requisition & Melkia'}
                </h2>
                <p className="text-xs text-[#6E6A63] mt-1 leading-relaxed font-light">
                  {isFr
                    ? 'Audit complet du dossier foncier en amont pour rassurer les acheteurs locaux, MRE et internationaux et éviter les blocages chez le notaire.'
                    : 'Upfront legal title audit to reassure local, Moroccan diaspora, and international buyers and prevent delays at notarial closing.'}
                </p>
              </div>
            </div>

            <div className="p-5 bg-white border border-[#E6E0D6] rounded-[2px] flex items-start gap-3.5">
              <EyeOff className="w-5 h-5 text-[#A65E44] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-serif text-lg font-medium text-[#1A1918]">
                  {isFr ? 'Commercialisation Publique ou Off-Market' : 'Public Listing or Discreet Off-Market'}
                </h2>
                <p className="text-xs text-[#6E6A63] mt-1 leading-relaxed font-light">
                  {isFr
                    ? 'Vous gardez le contrôle : mise en ligne éditoriale soignée sur notre portail ou présentation strictement confidentielle à notre fichier privé.'
                    : 'You stay in full control: curated editorial showcase on our portal or strictly confidential presentation to our private buyer network.'}
                </p>
              </div>
            </div>
          </div>

          {/* Verified Track Record */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-4 bg-white border border-[#E6E0D6] rounded-[2px]">
              <Award className="w-4 h-4 text-[#A65E44] mb-2" />
              <span className="font-serif text-2xl font-medium text-[#1A1918] tabular-nums block">10</span>
              <span className="text-[10px] uppercase tracking-[0.14em] text-[#6E6A63]">
                {isFr ? 'Ans d’expérience' : 'Years experience'}
              </span>
            </div>
            <div className="p-4 bg-white border border-[#E6E0D6] rounded-[2px]">
              <KeyRound className="w-4 h-4 text-[#A65E44] mb-2" />
              <span className="font-serif text-2xl font-medium text-[#1A1918] tabular-nums block">221</span>
              <span className="text-[10px] uppercase tracking-[0.14em] text-[#6E6A63]">
                {isFr ? 'Biens vendus' : 'Properties sold'}
              </span>
            </div>
            <div className="p-4 bg-white border border-[#E6E0D6] rounded-[2px]">
              <Users className="w-4 h-4 text-[#A65E44] mb-2" />
              <span className="font-serif text-2xl font-medium text-[#1A1918] tabular-nums block">396</span>
              <span className="text-[10px] uppercase tracking-[0.14em] text-[#6E6A63]">
                {isFr ? 'Clients' : 'Clients'}
              </span>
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
          {isFr ? 'Questions Fréquentes des Propriétaires Vendeurs' : 'Frequently Asked Questions for Property Owners'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sellerFaqs.map((faq) => (
            <div key={faq.questionFr} className="p-6 bg-white border border-[#E6E0D6] rounded-[2px]">
              <h3 className="font-serif text-lg font-medium text-[#1A1918] mb-2">
                {isFr ? faq.questionFr : faq.questionEn}
              </h3>
              <p className="text-xs sm:text-sm text-[#6E6A63] leading-relaxed font-light">
                {isFr ? faq.answerFr : faq.answerEn}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
