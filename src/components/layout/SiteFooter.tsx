'use client';

import React from 'react';
import Link from 'next/link';
import { CATEGORY_LIST } from '@/data/seoCategories';
import { useLanguage } from '@/context/LanguageContext';
import { MapPin } from 'lucide-react';

export function SiteFooter() {
  const { language } = useLanguage();
  const isFr = language === 'fr';

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';
  const whatsappDirect = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    isFr
      ? 'Bonjour Meriem, je souhaite échanger au sujet de vos biens de prestige à Marrakech.'
      : 'Hello Meriem, I would like to discuss your luxury properties in Marrakech.'
  )}`;
  const googleMapsUrl = 'https://www.google.com/maps/search/?api=1&query=Nourlina+Immobilier+Marrakech';

  return (
    <footer className="bg-[#141414] text-white/70 border-t border-white/10 pt-16 pb-12 px-6 md:px-10">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
        {/* Col 1: Identity */}
        <div>
          <Link href="/" className="inline-block">
            <span className="font-serif text-2xl tracking-[0.24em] font-medium uppercase text-white block">
              NOURLINA
            </span>
            <span className="text-[8.5px] tracking-[0.38em] uppercase font-sans font-semibold text-[#C5A880] block mt-1">
              IMMOBILIER MARRAKECH
            </span>
          </Link>
          <p className="mt-4 text-xs text-white/60 leading-relaxed font-light">
            {isFr
              ? 'Agence immobilière de prestige à Marrakech. Conseils confidentiels, vérification du Titre Foncier, VNA et accompagnement notarial sur-mesure.'
              : 'Luxury real estate agency in Marrakech. Confidential advisory, Land Title (Titre Foncier) & VNA auditing, and bespoke notarial guidance.'}
          </p>
        </div>

        {/* Col 2: SEO Category Silos */}
        <div>
          <h4 className="text-xs uppercase tracking-[0.22em] text-white font-medium mb-4">
            {isFr ? 'Biens à Vendre Marrakech' : 'Properties for Sale'}
          </h4>
          <ul className="space-y-2 text-xs text-white/60">
            {CATEGORY_LIST.map((cat) => (
              <li key={cat.slug}>
                <Link href={`/${cat.slug}`} className="hover:text-white transition-colors">
                  {isFr ? cat.labelFr : cat.labelEn}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3: Secteurs & Guide Juridique */}
        <div>
          <h4 className="text-xs uppercase tracking-[0.22em] text-white font-medium mb-4">
            {isFr ? 'Secteurs & Expertise' : 'Districts & Expertise'}
          </h4>
          <ul className="space-y-2 text-xs text-white/60">
            <li>
              <Link href="/vendre" className="text-white font-medium hover:text-[#C5A880] transition-colors">
                {isFr ? 'Vendre / Estimer votre Bien' : 'Sell / Value Your Property'}
              </Link>
            </li>
            <li>
              <Link href="/acheter-a-marrakech" className="text-[#C5A880] hover:text-white transition-colors">
                {isFr ? 'Guide Achat, Titre Foncier & VNA' : 'Buying Guide, Land Title & VNA'}
              </Link>
            </li>
            <li>
              <Link href="/biens?neighborhood=Gu%C3%A9liz" className="hover:text-white transition-colors">
                {isFr ? 'Guéliz Centre' : 'Guéliz Center'}
              </Link>
            </li>
            <li>
              <Link href="/biens?neighborhood=M%C3%A9dina" className="hover:text-white transition-colors">
                {isFr ? 'Médina & Kasbah' : 'Medina & Kasbah'}
              </Link>
            </li>
            <li>
              <Link href="/biens?neighborhood=Chrifia" className="hover:text-white transition-colors">
                Chrifia / Golf Argan
              </Link>
            </li>
            <li>
              <Link href="/biens?neighborhood=Amizmiz" className="hover:text-white transition-colors">
                {isFr ? 'Route d’Amizmiz & Al Haouz' : 'Amizmiz Road & Al Haouz'}
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 4: NAP & Google Maps */}
        <div>
          <h4 className="text-xs uppercase tracking-[0.22em] text-white font-medium mb-4">
            {isFr ? 'Contact Direct & Localisation' : 'Direct Contact & Location'}
          </h4>
          <p className="text-xs text-white/80">
            {isFr ? 'Conseillère :' : 'Senior Advisor:'} <strong className="text-white">Meriem</strong>
          </p>
          <p className="text-xs text-white/60 mt-1.5">
            {isFr ? 'Tél / WhatsApp :' : 'Phone / WhatsApp:'}{' '}
            <a href={whatsappDirect} target="_blank" rel="noopener noreferrer" className="text-[#C5A880] hover:underline">
              +212 700 171 306
            </a>
          </p>
          <p className="text-xs text-white/60 mt-1.5">
            Email :{' '}
            <a href="mailto:Contact@nourlina-immobilier.com" className="hover:underline">
              Contact@nourlina-immobilier.com
            </a>
          </p>
          <p className="text-xs text-white/55 mt-3">
            {isFr ? 'Marrakech, Marrakech-Safi, Maroc' : 'Marrakech, Marrakech-Safi, Morocco'}
          </p>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#C5A880] hover:text-white transition-colors"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{isFr ? 'Nourlina sur Google Maps' : 'Nourlina on Google Maps'}</span>
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/40 gap-2">
        <p>
          © {new Date().getFullYear()} Nourlina Immobilier Marrakech.{' '}
          {isFr ? 'Tous droits réservés.' : 'All rights reserved.'}
        </p>
        <div className="flex items-center gap-4">
          <span>
            {isFr
              ? 'Titre Foncier • Notariat Marocain • Confidentialité Absolue'
              : 'Land Title • Moroccan Notary • Absolute Discretion'}
          </span>
          <Link href="/admin" className="text-white/50 hover:text-[#C5A880] transition-colors">
            {isFr ? 'Espace Agence' : 'Agency Portal'}
          </Link>
        </div>
      </div>
    </footer>
  );
}
