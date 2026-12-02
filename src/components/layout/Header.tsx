'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useCurrency } from '@/context/CurrencyContext';
import { Menu, X, Calendar } from 'lucide-react';

export function Header() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const { currency, setCurrency } = useCurrency();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hasCustomLogo, setHasCustomLogo] = useState(false);

  const showSolidHeader = isScrolled || pathname !== '/';

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    t.agency.whatsappGreeting
  )}`;

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 40;
      setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: t.nav.collection, href: '/biens' },
    { label: t.nav.riadsVillas, href: '/villas-marrakech' },
    { label: t.nav.apartments, href: '/appartements-gueliz-marrakech' },
    { label: t.nav.hotelsLand, href: '/hotels-amizmiz-marrakech' },
    { label: t.nav.sell, href: '/vendre' },
    { label: t.nav.agency, href: '/#agence' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-[80px] transition-[background-color,border-color,color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        showSolidHeader
          ? 'bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E6E0D6] text-[#1A1918] shadow-[0_2px_15px_-4px_rgba(26,25,24,0.04)]'
          : 'bg-gradient-to-b from-black/60 via-black/25 to-transparent text-white border-b border-white/10'
      }`}
    >
      <div className="max-w-7xl mx-auto h-full px-5 lg:px-6 xl:px-8 flex items-center justify-between gap-3">
        {/* Left Side: Brand Logo + Generously Spaced Navigation Links */}
        <div className="flex items-center shrink-0">
          {/* Brand Logo / Refined Editorial Wordmark Fallback */}
          <Link
            href="/"
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#A65E44] mr-6 xl:mr-8 2xl:mr-12 shrink-0"
            aria-label="Nourlina Immobilier Marrakech - Accueil"
          >
            {hasCustomLogo ? (
              <div className="relative h-10 w-44 flex items-center">
                <Image
                  src="/logo.png"
                  alt="Nourlina Immobilier Logo"
                  fill
                  sizes="180px"
                  className="object-contain object-left transition-opacity duration-300"
                  onError={() => setHasCustomLogo(false)}
                  priority
                />
              </div>
            ) : (
              <div className="flex flex-col">
                <span
                  className={`font-serif text-xl 2xl:text-2xl tracking-[0.2em] 2xl:tracking-[0.24em] font-medium uppercase leading-none transition-colors duration-300 ${
                    showSolidHeader ? 'text-[#1A1918]' : 'text-white'
                  }`}
                >
                  NOURLINA
                </span>
                <span className="text-[8px] 2xl:text-[8.5px] tracking-[0.3em] 2xl:tracking-[0.38em] uppercase font-sans font-semibold mt-1 text-[#C5A880] whitespace-nowrap">
                  IMMOBILIER MARRAKECH
                </span>
              </div>
            )}
          </Link>

          {/* Editorial Navigation Links with zero wrap and balanced desktop fit */}
          <nav className="hidden lg:flex items-center gap-3.5 xl:gap-4 2xl:gap-6 shrink-0">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className={`group whitespace-nowrap text-[10px] xl:text-[10.5px] 2xl:text-[11px] uppercase tracking-[0.09em] xl:tracking-[0.11em] 2xl:tracking-[0.15em] font-medium transition-colors duration-200 relative py-2 ${
                  showSolidHeader
                    ? 'text-[#6E6A63] hover:text-[#1A1918]'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-[1.5px] bg-[#A65E44] transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Switchers & WhatsApp CTA */}
        <div className="hidden md:flex items-center gap-2 xl:gap-2.5 2xl:gap-3.5 shrink-0">
          {/* Currency Switcher */}
          <div
            className={`inline-flex items-center p-[2px] rounded-[2px] border text-[10px] xl:text-[10.5px] 2xl:text-[11px] font-medium tracking-[0.08em] ${
              showSolidHeader
                ? 'border-[#E6E0D6] bg-white text-[#6E6A63]'
                : 'border-white/20 bg-black/20 text-white/80'
            }`}
          >
            <button
              type="button"
              onClick={() => setCurrency('MAD')}
              className={`px-2 2xl:px-2.5 py-1 rounded-[1px] transition-all ${
                currency === 'MAD'
                  ? showSolidHeader
                    ? 'bg-[#1A1918] text-white shadow-xs'
                    : 'bg-white text-[#1A1918] shadow-xs'
                  : showSolidHeader
                    ? 'hover:text-[#1A1918]'
                    : 'hover:text-white'
              }`}
            >
              MAD
            </button>
            <button
              type="button"
              onClick={() => setCurrency('EUR')}
              className={`px-2 2xl:px-2.5 py-1 rounded-[1px] transition-all ${
                currency === 'EUR'
                  ? showSolidHeader
                    ? 'bg-[#1A1918] text-white shadow-xs'
                    : 'bg-white text-[#1A1918] shadow-xs'
                  : showSolidHeader
                    ? 'hover:text-[#1A1918]'
                    : 'hover:text-white'
              }`}
            >
              EUR
            </button>
          </div>

          {/* Language Switcher */}
          <div
            className={`inline-flex items-center p-[2px] rounded-[2px] border text-[10px] xl:text-[10.5px] 2xl:text-[11px] font-medium tracking-[0.08em] ${
              showSolidHeader
                ? 'border-[#E6E0D6] bg-white text-[#6E6A63]'
                : 'border-white/20 bg-black/20 text-white/80'
            }`}
          >
            <button
              type="button"
              onClick={() => setLanguage('fr')}
              className={`px-2 2xl:px-2.5 py-1 rounded-[1px] transition-all ${
                language === 'fr'
                  ? showSolidHeader
                    ? 'bg-[#1A1918] text-white shadow-xs'
                    : 'bg-white text-[#1A1918] shadow-xs'
                  : showSolidHeader
                    ? 'hover:text-[#1A1918]'
                    : 'hover:text-white'
              }`}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2 2xl:px-2.5 py-1 rounded-[1px] transition-all ${
                language === 'en'
                  ? showSolidHeader
                    ? 'bg-[#1A1918] text-white shadow-xs'
                    : 'bg-white text-[#1A1918] shadow-xs'
                  : showSolidHeader
                    ? 'hover:text-[#1A1918]'
                    : 'hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          {/* Thin-bordered WhatsApp CTA */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`group shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 2xl:gap-2 px-3 2xl:px-4 py-2 2xl:py-2.5 rounded-[2px] border text-[10px] xl:text-[10.5px] 2xl:text-[11px] uppercase tracking-[0.1em] 2xl:tracking-[0.15em] font-semibold transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.98] ${
              showSolidHeader
                ? 'border-[#A65E44] text-[#A65E44] hover:bg-[#A65E44] hover:text-white'
                : 'border-white/70 text-white hover:bg-white hover:text-[#1A1918]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110" />
            <span>{t.nav.bookAppointment}</span>
          </a>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 rounded-[2px] border transition-colors ${
              showSolidHeader
                ? 'border-[#E6E0D6] text-[#1A1918]'
                : 'border-white/30 text-white'
            }`}
            aria-label="Ouvrir le menu mobile"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FAF8F5] border-b border-[#E6E0D6] text-[#1A1918] px-6 py-6 shadow-xl animate-in fade-in duration-200">
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs uppercase tracking-[0.2em] font-medium py-2 border-b border-[#E6E0D6]/60 text-[#1A1918] hover:text-[#A65E44]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E6E0D6]">
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-[2px] border border-[#E6E0D6] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setLanguage('fr')}
                  className={`px-2 py-0.5 ${language === 'fr' ? 'bg-[#1A1918] text-white' : 'text-[#6E6A63]'}`}
                >
                  FR
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-2 py-0.5 ${language === 'en' ? 'bg-[#1A1918] text-white' : 'text-[#6E6A63]'}`}
                >
                  EN
                </button>
              </div>

              <div className="inline-flex rounded-[2px] border border-[#E6E0D6] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setCurrency('MAD')}
                  className={`px-2 py-0.5 ${currency === 'MAD' ? 'bg-[#1A1918] text-white' : 'text-[#6E6A63]'}`}
                >
                  MAD
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency('EUR')}
                  className={`px-2 py-0.5 ${currency === 'EUR' ? 'bg-[#1A1918] text-white' : 'text-[#6E6A63]'}`}
                >
                  EUR
                </button>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[2px] bg-[#A65E44] text-white text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#8C4D36]"
            >
              <span>{t.nav.bookAppointment}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
