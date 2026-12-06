'use client';

import React from 'react';
import Link from 'next/link';
import { CATEGORY_LIST, type FaqEntry } from '@/data/seoCategories';
import { useLanguage } from '@/context/LanguageContext';
import {
  ShieldCheck,
  FileCheck2,
  Landmark,
  ArrowUpRight,
  MessageCircle,
  ChevronRight,
} from 'lucide-react';

export function AcheterContentClient({ buyerFaqs }: { buyerFaqs: FaqEntry[] }) {
  const { language } = useLanguage();
  const isFr = language === 'fr';
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    isFr
      ? 'Bonjour Meriem, je souhaite échanger sur les démarches juridiques (Titre Foncier / VNA) pour acheter à Marrakech.'
      : 'Hello Meriem, I would like to discuss the legal process (Titre Foncier / VNA) for buying in Marrakech.'
  )}`;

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
          {isFr ? 'Acheter à Marrakech — Expertise Juridique' : 'Buying in Marrakech — Legal Expertise'}
        </span>
      </nav>

      {/* Page Hero */}
      <header className="mb-12 border-b border-[#E6E0D6] pb-10">
        <span className="text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold mb-3 block">
          {isFr
            ? 'Sécurité Juridique & Notariat • Nourlina Immobilier'
            : 'Legal Security & Notarial Guidance • Nourlina Immobilier'}
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#1A1918] font-medium tracking-tight leading-[1.12]">
          {isFr
            ? 'Acheter à Marrakech en Toute Sécurité : Titre Foncier, VNA & Notariat'
            : 'Buying Safely in Marrakech: Titre Foncier, VNA & Notarial Process'}
        </h1>
        <p className="mt-5 text-sm sm:text-base text-[#6E6A63] font-light leading-relaxed max-w-3xl">
          {isFr ? (
            <>
              Acquérir une villa avec piscine, un riad en Médina ou un domaine sur la route d’Amizmiz impose une rigueur juridique sans compromis. Forte de 10 ans d’expérience à Marrakech, l’équipe de{' '}
              <strong className="font-medium text-[#1A1918]">Nourlina Immobilier</strong> sécurise chaque étape auprès de la Conservation Foncière et de notaires agréés.
            </>
          ) : (
            <>
              Acquiring a villa with a pool, a historic Medina riad, or an estate on Amizmiz Road requires uncompromising legal diligence. Backed by 10 years of experience in Marrakech,{' '}
              <strong className="font-medium text-[#1A1918]">Nourlina Immobilier</strong> secures every stage alongside the Land Registry (ANCFCC) and accredited Moroccan notaries.
            </>
          )}
        </p>
      </header>

      {/* 3 Core Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
        <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-6">
          <div className="w-10 h-10 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h2 className="font-serif text-xl font-medium text-[#1A1918] mb-2">
            {isFr ? '1. Audit du Titre Foncier' : '1. Land Title Audit'}
          </h2>
          <p className="text-xs text-[#6E6A63] leading-relaxed font-light">
            {isFr
              ? 'Levée systématique du certificat de propriété à l’ANCFCC pour vérifier l’absence d’hypothèques, saisies, servitudes ou litiges avant toute offre.'
              : 'Systematic extraction of the official ANCFCC ownership certificate to verify the absence of mortgages, liens, easements, or disputes prior to any offer.'}
          </p>
        </div>

        <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-6">
          <div className="w-10 h-10 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-4">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <h2 className="font-serif text-xl font-medium text-[#1A1918] mb-2">
            {isFr ? '2. Statut Urbanisme & VNA' : '2. Zoning & VNA Clearance'}
          </h2>
          <p className="text-xs text-[#6E6A63] leading-relaxed font-light">
            {isFr
              ? 'Contrôle du périmètre urbain ou rural, du permis d’habiter, des licences hôtelières et gestion des demandes de Vocation Non Agricole (VNA).'
              : 'Verification of urban or rural zoning, habitation permit, hospitality operating licenses, and Non-Agricultural Purpose (VNA) clearance when required.'}
          </p>
        </div>

        <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-6">
          <div className="w-10 h-10 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-4">
            <Landmark className="w-5 h-5" />
          </div>
          <h2 className="font-serif text-xl font-medium text-[#1A1918] mb-2">
            {isFr ? '3. Accompagnement Notarial' : '3. Notarial Execution'}
          </h2>
          <p className="text-xs text-[#6E6A63] leading-relaxed font-light">
            {isFr
              ? 'Rédaction du compromis, structuration du paiement en devises convertibles (Office des Changes) et signature définitive en toute confidentialité.'
              : 'Drafting of the preliminary agreement, convertible currency registration (Office des Changes) for foreign funds, and confidential final deed signing.'}
          </p>
        </div>
      </section>

      {/* Detailed FAQ */}
      <section className="mb-14">
        <h2 className="font-serif text-2xl sm:text-3xl text-[#1A1918] font-medium mb-6">
          {isFr
            ? 'Questions Fréquentes des Acquéreurs & Investisseurs'
            : 'Frequently Asked Questions for Buyers & Investors'}
        </h2>
        <div className="space-y-4">
          {buyerFaqs.map((faq) => (
            <div key={faq.questionFr} className="bg-white border border-[#E6E0D6] rounded-[2px] p-6">
              <h3 className="font-serif text-lg sm:text-xl font-medium text-[#1A1918] mb-2">
                {isFr ? faq.questionFr : faq.questionEn}
              </h3>
              <p className="text-xs sm:text-sm text-[#6E6A63] leading-relaxed font-light">
                {isFr ? faq.answerFr : faq.answerEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Direct Meriem Consultation Box */}
      <section className="bg-[#141414] text-white rounded-[2px] p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-14">
        <div>
          <span className="text-[10px] uppercase tracking-[0.24em] text-[#C5A880] font-semibold block mb-1">
            {isFr ? 'Conseil Confidentiel • Meriem' : 'Confidential Advisory • Meriem'}
          </span>
          <h2 className="font-serif text-2xl font-medium">
            {isFr ? 'Un projet d’acquisition à Marrakech ?' : 'Planning a Property Acquisition in Marrakech?'}
          </h2>
          <p className="mt-2 text-xs text-white/70 max-w-xl font-light">
            {isFr
              ? 'Échangez directement avec Meriem sur la situation juridique d’un bien ou votre recherche sur-mesure à Marrakech et dans le Haouz.'
              : 'Speak directly with Meriem regarding a property’s legal file or your bespoke acquisition search across Marrakech and Al Haouz.'}
          </p>
        </div>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs uppercase tracking-[0.18em] font-semibold rounded-[2px] transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{isFr ? 'Échanger sur WhatsApp' : 'Chat on WhatsApp'}</span>
        </a>
      </section>

      {/* Category Links */}
      <section className="border-t border-[#E6E0D6] pt-10">
        <h2 className="font-serif text-2xl text-[#1A1918] font-medium mb-6">
          {isFr ? 'Consulter nos biens vérifiés par catégorie' : 'Browse Verified Properties by Category'}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {CATEGORY_LIST.map((cat) => (
            <Link
              key={cat.slug}
              href={`/${cat.slug}`}
              className="p-4 bg-white border border-[#E6E0D6] hover:border-[#A65E44] rounded-[2px] transition-colors flex items-center justify-between gap-2 group"
            >
              <span className="text-xs font-medium text-[#1A1918] group-hover:text-[#A65E44]">
                {isFr ? cat.labelFr : cat.labelEn}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#C5A880] shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
