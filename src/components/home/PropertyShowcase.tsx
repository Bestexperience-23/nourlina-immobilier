'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import { useCurrency } from '@/context/CurrencyContext';
import { Property } from '@/types/database';
import { REAL_PROPERTIES } from '@/data/properties';
import { getBlurDataUrl } from '@/data/imageBlurData';
import {
  getBadgeLabel,
  getPublicNeighborhood,
  getPublicPriceDisplay,
} from '@/lib/propertyDisplay';
import { MapPin, Bed, Bath, Maximize2, ShieldCheck, ArrowUpRight, MessageCircle, Film } from 'lucide-react';

export function PropertyShowcase({ properties }: { properties?: Property[] }) {
  const { language } = useLanguage();
  const { formatPrice } = useCurrency();
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';

  const allProperties = properties ?? REAL_PROPERTIES;

  return (
    <section id="collection" className="py-20 md:py-28 px-6 md:px-10 max-w-7xl mx-auto">
      {/* Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-[#E6E0D6] pb-8">
        <div>
          <span className="text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold mb-2 block">
            {language === 'fr' ? 'Portfolio Confidentiel' : 'Exclusive Portfolio'}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#1A1918] font-medium tracking-tight">
            {language === 'fr' ? 'Sélection de Biens de Prestige' : 'Curated Prestige Properties'}
          </h2>
          <p className="mt-3 text-[#6E6A63] text-sm max-w-xl font-light">
            {language === 'fr'
              ? 'Chaque propriété a fait l’objet d’un audit notarial rigoureux, avec vérification du Titre Foncier et estimation de valeur marchande.'
              : 'Every property undergoes a rigorous notarial audit, verifying official Land Title (Titre Foncier) and market valuation.'}
          </p>
        </div>
        <Link
          href="/biens"
          className="mt-6 md:mt-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] border border-[#1A1918] text-xs uppercase tracking-[0.2em] font-medium text-[#1A1918] hover:bg-[#1A1918] hover:text-white transition-all group shrink-0"
        >
          <span>
            {language === 'fr'
              ? `Voir tout le catalogue (${allProperties.length})`
              : `View All Properties (${allProperties.length})`}
          </span>
          <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      {/* Asymmetric Luxury Property Grid - All 7 Real Properties */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {allProperties.map((property, idx) => {
          const isLargeCard = idx === 0;
          const title = language === 'fr' ? property.title_fr : property.title_en;
          const publicNeighborhood = getPublicNeighborhood(property, language);
          const publicPrice = getPublicPriceDisplay(property, language, formatPrice, { short: true });
          const badgeText = getBadgeLabel(property.badge_label, language);
          const coverBlur = getBlurDataUrl(property.cover_image);
          const whatsappMsg = `Bonjour Meriem, je souhaite des informations détaillées sur le bien Réf ${property.ref_code} (${title}).`;
          const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMsg)}`;

          return (
            <div
              key={property.id}
              className={`bg-white border border-[#E6E0D6] rounded-[2px] overflow-hidden flex flex-col justify-between transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#A65E44] hover:shadow-[0_10px_30px_-10px_rgba(26,25,24,0.08)] group ${
                isLargeCard ? 'md:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div>
                {/* Media Container with 16/9 aspect ratio */}
                <div className={`relative w-full overflow-hidden bg-[#FAF8F5] ${isLargeCard ? 'aspect-[16/9] min-h-[300px]' : 'aspect-[4/3] min-h-[240px]'}`}>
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
                      sizes={isLargeCard ? '(max-width: 768px) 100vw, (max-width: 1280px) 66vw, 820px' : '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 400px'}
                      className="object-cover object-center will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  </Link>

                  {/* Top Badges */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-3 py-1 bg-[#1A1918]/85 backdrop-blur-md text-white text-[10px] uppercase tracking-[0.2em] font-medium rounded-[1px]">
                        {property.ref_code}
                      </span>
                      {property.status !== 'available' && (
                        <span
                          className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] font-semibold rounded-[1px] backdrop-blur-md ${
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
                        <span className="px-2.5 py-1 bg-[#C5A880]/95 backdrop-blur-md text-[#141414] text-[10px] uppercase tracking-[0.14em] font-semibold rounded-[1px]">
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

                  {/* Photos & Video Count Badge */}
                  <div className="absolute bottom-3 right-3 flex items-center gap-1.5 pointer-events-none">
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

                {/* Card Content */}
                <div className="p-6">
                  {/* Location & Neighborhood */}
                  <div className="flex items-center gap-1.5 text-xs text-[#C5A880] font-medium uppercase tracking-[0.16em] mb-2">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{publicNeighborhood}</span>
                  </div>

                  {/* Title */}
                  <h3 className="font-serif text-xl md:text-2xl text-[#1A1918] font-medium leading-snug group-hover:text-[#A65E44] transition-colors">
                    <Link href={`/biens/${property.slug}`}>{title}</Link>
                  </h3>

                  {/* Specs Row */}
                  <div className="flex items-center gap-5 mt-4 pt-4 border-t border-[#E6E0D6]/60 text-xs text-[#6E6A63]">
                    {property.area_sqm > 0 && (
                      <div className="flex items-center gap-1.5">
                        <Maximize2 className="w-3.5 h-3.5 text-[#C5A880]" />
                        <span className="tabular-nums font-medium">{property.area_sqm.toLocaleString('fr-FR')} m²</span>
                      </div>
                    )}
                    {property.bedrooms > 0 && (
                      <div className="flex items-center gap-1.5">
                        <Bed className="w-3.5 h-3.5 text-[#C5A880]" />
                        <span className="tabular-nums font-medium">{property.bedrooms} {language === 'fr' ? 'Chambres' : 'Beds'}</span>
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

              {/* Price & Actions Bottom Bar */}
              <div className="px-6 py-4 bg-[#FAF8F5] border-t border-[#E6E0D6] flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6A63] font-semibold block">
                    {language === 'fr' ? 'Prix demandé' : 'Asking Price'}
                  </span>
                  <span className="font-serif text-xl sm:text-2xl font-semibold text-[#1A1918] tabular-nums">
                    {publicPrice}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#25D366] hover:bg-[#20ba59] text-white text-[11px] uppercase tracking-[0.14em] font-semibold rounded-[2px] transition-all"
                    title="Contacter Meriem pour ce bien"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">WhatsApp</span>
                  </a>

                  <Link
                    href={`/biens/${property.slug}`}
                    className="p-2 border border-[#E6E0D6] hover:border-[#1A1918] text-[#1A1918] rounded-[2px] transition-colors"
                    aria-label={`Voir les détails de ${title}`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
