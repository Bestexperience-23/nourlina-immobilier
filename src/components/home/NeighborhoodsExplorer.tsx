'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import { ArrowUpRight, Compass } from 'lucide-react';

export function NeighborhoodsExplorer() {
  const { language } = useLanguage();

  const neighborhoods = [
    {
      name: 'La Palmeraie',
      tagline_fr: 'Domaines d’un hectare & oasis de quiétude',
      tagline_en: 'One-hectare private estates & secluded oasis',
      image: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80',
      biensCount: 'Villas & Palais',
    },
    {
      name: 'Guéliz',
      tagline_fr: 'Le cœur contemporain, boutiques & art de vivre',
      tagline_en: 'Contemporary district, luxury retail & galleries',
      image: 'https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&w=1200&q=80',
      biensCount: 'Appartements & Commerces',
    },
    {
      name: 'La Médina',
      tagline_fr: 'Riads séculaires & architecture andalouse classée',
      tagline_en: 'Centuries-old riads & UNESCO heritage architecture',
      image: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1200&q=80',
      biensCount: 'Riads d’exception',
    },
    {
      name: 'Route d’Amizmiz',
      tagline_fr: 'Hôtels de charme & panoramas sur l’Atlas',
      tagline_en: 'Boutique hospitality & panoramic Atlas peaks',
      image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80',
      biensCount: 'Domaines & Hôtels',
    },
  ];

  return (
    <section className="py-20 md:py-24 bg-[#FAF8F5] border-t border-[#E6E0D6] px-6 md:px-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold mb-2">
              <Compass className="w-3.5 h-3.5" />
              <span>{language === 'fr' ? 'Territoires de Prestige' : 'Prestige Locations'}</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1918] font-medium tracking-tight">
              {language === 'fr' ? 'Les Quartiers Clés de Marrakech' : 'Prime Marrakech Districts'}
            </h2>
          </div>
          <p className="mt-4 md:mt-0 text-xs sm:text-sm text-[#6E6A63] max-w-md font-light">
            {language === 'fr'
              ? 'Une expertise micro-locale sur les périmètres urbains et ruraux, avec maîtrise complète des statuts VNA et Titre Foncier.'
              : 'Deep micro-local expertise across urban and rural zones, with comprehensive command of Land Title and VNA regulations.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {neighborhoods.map((n) => (
            <Link
              key={n.name}
              href={`/biens?neighborhood=${encodeURIComponent(n.name)}`}
              className="group relative h-[360px] rounded-[2px] overflow-hidden border border-[#E6E0D6] flex flex-col justify-end p-6 transition-all duration-300 hover:shadow-lg"
            >
              {/* Background Image */}
              <div className="absolute inset-0 z-0">
                <Image
                  src={n.image}
                  alt={n.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
              </div>

              {/* Text Content */}
              <div className="relative z-10 text-white">
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#C5A880] block mb-1">
                  {n.biensCount}
                </span>
                <h3 className="font-serif text-2xl font-medium tracking-tight flex items-center justify-between">
                  <span>{n.name}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#C5A880] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </h3>
                <p className="text-xs text-white/80 mt-2 font-light leading-relaxed">
                  {language === 'fr' ? n.tagline_fr : n.tagline_en}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
