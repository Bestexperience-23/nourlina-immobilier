'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Property } from '@/types/database';
import { CATEGORY_LIST, SeoCategoryConfig } from '@/data/seoCategories';
import { getBlurDataUrl } from '@/data/imageBlurData';
import {
  getBadgeLabel,
  getPublicNeighborhood,
  getPublicPriceDisplay,
} from '@/lib/propertyDisplay';
import { useLanguage } from '@/context/LanguageContext';
import { useCurrency } from '@/context/CurrencyContext';
import {
  MapPin,
  Bed,
  Bath,
  Maximize2,
  ShieldCheck,
  ArrowUpRight,
  MessageCircle,
  ChevronRight,
  HelpCircle,
  Film,
} from 'lucide-react';

export function CategoryLandingClient({
  category,
  properties,
}: {
  category: SeoCategoryConfig;
  properties: Property[];
}) {
  const { language } = useLanguage();
  const { formatPrice } = useCurrency();
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';
  const whatsappCategory = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Bonjour Meriem, je recherche un bien dans la catégorie "${category.labelFr}" à Marrakech.`
  )}`;

  const otherCategories = CATEGORY_LIST.filter((c) => c.slug !== category.slug);

  return (
    <div>
      {/* Visible Breadcrumb */}
      <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-xs text-[#6E6A63] mb-8 border-b border-[#E6E0D6] pb-4">
        <Link href="/" className="hover:text-[#A65E44] transition-colors">
          {language === 'fr' ? 'Accueil' : 'Home'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#C5A880]" />
        <Link href="/biens" className="hover:text-[#A65E44] transition-colors">
          {language === 'fr' ? 'Collection' : 'Collection'}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#C5A880]" />
        <span className="text-[#1A1918] font-medium">
          {language === 'fr' ? category.labelFr : category.labelEn}
        </span>
      </nav>

      {/* SEO Hero Header */}
      <header className="mb-12 border-b border-[#E6E0D6] pb-10">
        <span className="text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold mb-3 block">
          {language === 'fr' ? category.eyebrowFr : category.eyebrowEn}
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#1A1918] font-medium tracking-tight leading-[1.12] max-w-4xl">
          {language === 'fr' ? category.h1Fr : category.h1En}
        </h1>
        <p className="mt-5 text-sm sm:text-base text-[#6E6A63] font-light leading-relaxed max-w-3xl">
          {language === 'fr' ? category.introFr : category.introEn}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {category.sectorsFr.map((sector) => (
            <span
              key={sector}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#E6E0D6] rounded-[2px] text-[11px] text-[#1A1918] font-medium"
            >
              <MapPin className="w-3 h-3 text-[#C5A880]" />
              <span>{sector}</span>
            </span>
          ))}
        </div>
      </header>

      {/* Real Properties Matching Category */}
      <section aria-label={category.labelFr} className="mb-16">
        <div className="flex items-center justify-between mb-6">
          <p className="text-xs text-[#6E6A63]">
            <strong className="text-[#1A1918] font-semibold">{properties.length}</strong>{' '}
            {properties.length === 1
              ? language === 'fr'
                ? 'bien disponible actuellement'
                : 'property currently available'
              : language === 'fr'
                ? 'biens disponibles actuellement'
                : 'properties currently available'}
          </p>
          <Link
            href="/biens"
            className="text-xs uppercase tracking-[0.16em] font-semibold text-[#A65E44] hover:text-[#8C4D36] inline-flex items-center gap-1"
          >
            <span>{language === 'fr' ? 'Tout le catalogue' : 'All properties'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.map((property, idx) => {
            const title = language === 'fr' ? property.title_fr : property.title_en;
            const publicNeighborhood = getPublicNeighborhood(property, language);
            const publicPrice = getPublicPriceDisplay(property, language, formatPrice, { short: true });
            const badgeText = getBadgeLabel(property.badge_label, language);
            const coverBlur = getBlurDataUrl(property.cover_image);
            const whatsappMsg = `Bonjour Meriem, je souhaite des informations sur le bien Réf ${property.ref_code} (${title}).`;
            const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMsg)}`;

            return (
              <article
                key={property.id}
                className="bg-white border border-[#E6E0D6] rounded-[2px] overflow-hidden flex flex-col justify-between transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#A65E44] hover:shadow-[0_10px_30px_-10px_rgba(26,25,24,0.08)] group"
              >
                <div>
                  <div className="relative w-full aspect-[4/3] bg-[#FAF8F5] overflow-hidden">
                    <Link href={`/biens/${property.slug}`}>
                      <Image
                        src={property.cover_image}
                        alt={language === 'fr' ? property.seo_alt_fr : property.seo_alt_en}
                        fill
                        priority={idx < 2}
                        quality={85}
                        decoding="async"
                        placeholder={coverBlur ? 'blur' : 'empty'}
                        blurDataURL={coverBlur}
                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 400px"
                        className="object-cover object-center will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    </Link>

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2.5 py-1 bg-[#1A1918]/85 backdrop-blur-md text-white text-[10px] uppercase tracking-[0.18em] font-medium rounded-[1px]">
                          {property.ref_code}
                        </span>
                        {property.status !== 'available' && (
                          <span
                            className={`px-2 py-1 text-[10px] uppercase tracking-[0.14em] font-semibold rounded-[1px] backdrop-blur-md ${
                              property.status === 'sold'
                                ? 'bg-[#A65E44]/95 text-white'
                                : 'bg-amber-600/95 text-white'
                            }`}
                          >
                            {property.status === 'sold'
                              ? language === 'fr'
                                ? 'Vendu'
                                : 'Sold'
                              : language === 'fr'
                                ? 'Réservé'
                                : 'Reserved'}
                          </span>
                        )}
                        {badgeText && (
                          <span className="px-2 py-1 bg-[#C5A880]/95 backdrop-blur-md text-[#141414] text-[10px] uppercase tracking-[0.14em] font-semibold rounded-[1px]">
                            {badgeText}
                          </span>
                        )}
                      </div>
                      {property.has_titre_foncier && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/95 backdrop-blur-md text-[#A65E44] text-[10px] uppercase tracking-[0.16em] font-semibold rounded-[1px] shadow-xs">
                          <ShieldCheck className="w-3 h-3 text-[#A65E44]" />
                          <span>Titre Foncier</span>
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 pointer-events-none">
                      {property.video_url && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#141414]/80 backdrop-blur-md text-[#C5A880] text-[10px] uppercase tracking-wider rounded-[1px]">
                          <Film className="w-3 h-3" />
                          <span>Vidéo</span>
                        </span>
                      )}
                      <span className="px-2 py-0.5 bg-black/60 backdrop-blur-md text-white/90 text-[10px] tracking-wider rounded-[1px]">
                        {property.gallery_images.length} Photos
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-1.5 text-xs text-[#C5A880] font-medium uppercase tracking-[0.16em] mb-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{publicNeighborhood}</span>
                    </div>

                    <h2 className="font-serif text-xl text-[#1A1918] font-medium leading-snug group-hover:text-[#A65E44] transition-colors">
                      <Link href={`/biens/${property.slug}`}>{title}</Link>
                    </h2>

                    <p className="mt-3 text-xs text-[#6E6A63] line-clamp-3 leading-relaxed font-light">
                      {language === 'fr' ? property.description_fr : property.description_en}
                    </p>

                    <div className="flex items-center gap-4 mt-4 pt-4 border-t border-[#E6E0D6]/60 text-xs text-[#6E6A63]">
                      {property.area_sqm > 0 && (
                        <div className="flex items-center gap-1.5">
                          <Maximize2 className="w-3.5 h-3.5 text-[#C5A880]" />
                          <span className="tabular-nums font-medium">{property.area_sqm.toLocaleString('fr-FR')} m²</span>
                        </div>
                      )}
                      {property.bedrooms > 0 && (
                        <div className="flex items-center gap-1.5">
                          <Bed className="w-3.5 h-3.5 text-[#C5A880]" />
                          <span className="tabular-nums font-medium">
                            {property.bedrooms} {language === 'fr' ? 'Ch.' : 'Beds'}
                          </span>
                        </div>
                      )}
                      {property.bathrooms > 0 && (
                        <div className="flex items-center gap-1.5">
                          <Bath className="w-3.5 h-3.5 text-[#C5A880]" />
                          <span className="tabular-nums font-medium">
                            {property.bathrooms} {language === 'fr' ? 'SDB' : 'Baths'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 bg-[#FAF8F5] border-t border-[#E6E0D6] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6A63] font-semibold block">
                      {language === 'fr' ? 'Prix demandé' : 'Asking Price'}
                    </span>
                    <span className="font-serif text-xl font-semibold text-[#1A1918] tabular-nums">
                      {publicPrice}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-2 bg-[#25D366] hover:bg-[#20ba59] text-white text-[11px] uppercase tracking-[0.14em] font-semibold rounded-[2px] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                    <Link
                      href={`/biens/${property.slug}`}
                      className="p-2 border border-[#E6E0D6] hover:border-[#1A1918] text-[#1A1918] rounded-[2px] transition-colors"
                      aria-label={`Voir ${title}`}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Direct Off-Market / Advisor Banner */}
      <section className="mb-16 p-8 bg-white border border-[#E6E0D6] rounded-[2px] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="text-[10px] uppercase tracking-[0.22em] text-[#C5A880] font-semibold block mb-1">
            {language === 'fr' ? 'Mandats Confidentiels & Recherche Sur-Mesure' : 'Confidential Mandates & Bespoke Search'}
          </span>
          <h2 className="font-serif text-2xl text-[#1A1918] font-medium">
            {language === 'fr'
              ? 'Vous recherchez un bien spécifique hors catalogue ?'
              : 'Looking for an off-market property in Marrakech?'}
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#6E6A63] font-light max-w-2xl">
            {language === 'fr'
              ? 'Meriem accompagne vos acquisitions confidentielles à Marrakech avec vérification du Titre Foncier, VNA et notariat agréé.'
              : 'Meriem leads discreet off-market acquisitions in Marrakech with full Land Title, VNA, and notarial support.'}
          </p>
        </div>

        <a
          href={whatsappCategory}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 bg-[#A65E44] hover:bg-[#8C4D36] text-white text-xs uppercase tracking-[0.18em] font-semibold rounded-[2px] transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{language === 'fr' ? 'Contacter Meriem' : 'Contact Meriem'}</span>
        </a>
      </section>

      {/* Structured FAQ Section */}
      {category.faqs.length > 0 && (
        <section className="mb-16 border-t border-[#E6E0D6] pt-12">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#A65E44] font-semibold mb-2">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{language === 'fr' ? 'Questions Fréquentes • Expertise Juridique' : 'Legal & Acquisition FAQ'}</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#1A1918] font-medium mb-8">
            {language === 'fr' ? `Bien acheter — ${category.labelFr}` : `Buying Guide — ${category.labelEn}`}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {category.faqs.map((faq) => (
              <div key={faq.questionFr} className="p-6 bg-white border border-[#E6E0D6] rounded-[2px]">
                <h3 className="font-serif text-lg font-medium text-[#1A1918] mb-2">
                  {language === 'fr' ? faq.questionFr : faq.questionEn}
                </h3>
                <p className="text-xs sm:text-sm text-[#6E6A63] leading-relaxed font-light">
                  {language === 'fr' ? faq.answerFr : faq.answerEn}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <Link
              href="/acheter-a-marrakech"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] font-semibold text-[#1A1918] hover:text-[#A65E44] transition-colors"
            >
              <span>{language === 'fr' ? 'Lire le guide complet : Titre Foncier, VNA & Notariat' : 'Read full Guide: Titre Foncier & VNA'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      )}

      {/* Semantic Internal Links to Other Categories */}
      <section className="border-t border-[#E6E0D6] pt-12">
        <h2 className="font-serif text-2xl text-[#1A1918] font-medium mb-6">
          {language === 'fr' ? 'Explorer nos autres catégories à Marrakech' : 'Explore Other Marrakech Categories'}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {otherCategories.map((other) => (
            <Link
              key={other.slug}
              href={`/${other.slug}`}
              className="p-4 bg-white border border-[#E6E0D6] hover:border-[#A65E44] rounded-[2px] transition-colors flex items-center justify-between gap-2 group"
            >
              <span className="text-xs font-medium text-[#1A1918] group-hover:text-[#A65E44]">
                {language === 'fr' ? other.labelFr : other.labelEn}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#C5A880] shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
