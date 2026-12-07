'use client';

import React from 'react';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import { getBlurDataUrl } from '@/data/imageBlurData';
import { ArrowDown, MessageCircle } from 'lucide-react';

const HERO_IMAGE = '/properties/villa-chrifia/photo-1.jpeg';

export function Hero() {
  const { language, t } = useLanguage();
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    t.agency.whatsappGreeting
  )}`;
  const heroBlur = getBlurDataUrl(HERO_IMAGE);

  return (
    <section className="relative w-full h-[100dvh] min-h-[600px] flex flex-col justify-center items-center px-5 sm:px-6 md:px-10 pt-16 pb-14 overflow-hidden text-center">
      {/* Background Architectural Photograph - Real Property from Nourlina Collection */}
      <div className="absolute inset-0 z-0">
        <Image
          src={HERO_IMAGE}
          alt="Propriété de prestige à Marrakech - Villa Chrifia avec piscine"
          fill
          priority
          fetchPriority="high"
          quality={88}
          sizes="100vw"
          placeholder={heroBlur ? 'blur' : 'empty'}
          blurDataURL={heroBlur}
          className="object-cover object-center transform scale-[1.01]"
        />
        {/* Darkening Gradient for Editorial Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-black/55 to-black/65" />
      </div>

      {/* Hero Center Editorial Content */}
      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center">
        {/* Subtle Architectural Badge */}
        <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-[2px] border border-[#C5A880]/50 bg-black/40 backdrop-blur-md text-[#C5A880] text-[9.5px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.28em] font-medium mb-5 sm:mb-6 max-w-full">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A880] shrink-0" />
          <span className="truncate">{t.hero.badge}</span>
        </div>

        {/* Headline: Cormorant Garamond */}
        <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white font-medium tracking-tight leading-[1.08] max-w-3xl drop-shadow-sm">
          <span>{t.hero.titleLine1}</span>
          <br />
          <span className="italic font-normal text-[#FAF8F5]"> {t.hero.titleLine2}</span>
        </h1>

        {/* Subtitle */}
        <p className="mt-4 sm:mt-5 text-sm sm:text-base md:text-lg text-white/85 max-w-2xl font-light tracking-wide leading-relaxed">
          {t.hero.subtitle}
        </p>

        {/* Refined Luxury CTAs (No Clunky Filters) */}
        <div className="mt-7 sm:mt-8 md:mt-10 flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto">
          <a
            href="#collection"
            className="w-full sm:w-auto px-5 sm:px-8 py-3.5 bg-[#A65E44] hover:bg-[#8C4D36] active:scale-[0.98] text-white text-[11px] sm:text-xs uppercase tracking-[0.13em] sm:tracking-[0.2em] font-semibold rounded-[2px] transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-center gap-2 shadow-sm whitespace-nowrap"
          >
            <span>{language === 'fr' ? 'Découvrir la Collection (7 Biens)' : 'Explore Properties (7)'}</span>
            <ArrowDown className="w-3.5 h-3.5 text-white/80 shrink-0" />
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-5 sm:px-7 py-3.5 border border-[#C5A880]/80 hover:border-white bg-black/30 hover:bg-white hover:text-[#1A1918] active:scale-[0.98] text-white text-[11px] sm:text-xs uppercase tracking-[0.13em] sm:tracking-[0.2em] font-semibold rounded-[2px] backdrop-blur-md transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
            <span>{language === 'fr' ? 'Échanger avec Meriem' : 'Contact Meriem'}</span>
          </a>
        </div>
      </div>

      {/* Subtle Scroll Down Prompt */}
      <div className="absolute bottom-14 sm:bottom-6 left-0 right-0 z-10 px-4 flex justify-center items-center pointer-events-none">
        <span className="text-[8.5px] sm:text-[9px] uppercase tracking-[0.18em] sm:tracking-[0.3em] text-white/55">
          MARRAKECH • PALMERAIE • GUÉLIZ • MÉDINA • AMIZMIZ
        </span>
      </div>
    </section>
  );
}
