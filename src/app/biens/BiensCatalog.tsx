'use client';

import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Property } from '@/types/database';
import { REAL_PROPERTIES } from '@/data/properties';
import { getBlurDataUrl } from '@/data/imageBlurData';
import {
  getBadgeLabel,
  getPublicNeighborhood,
  getPublicPriceDisplay,
} from '@/lib/propertyDisplay';
import { useLanguage } from '@/context/LanguageContext';
import { useCurrency } from '@/context/CurrencyContext';
import { MapPin, Bed, Bath, Maximize2, ShieldCheck, ArrowUpRight, MessageCircle, RotateCcw, Film } from 'lucide-react';

export function BiensCatalog({ properties }: { properties?: Property[] }) {
  const catalogProperties = useMemo(() => properties ?? REAL_PROPERTIES, [properties]);
  const searchParams = useSearchParams();
  const { language } = useLanguage();
  const { formatPrice } = useCurrency();
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';

  // Initial filter state from URL parameters
  const [selectedType, setSelectedType] = useState<string>(searchParams.get('type') || 'all');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>(searchParams.get('neighborhood') || 'all');
  const [onlyTitled, setOnlyTitled] = useState<boolean>(false);
  const [sortOrder, setSortOrder] = useState<'default' | 'price-asc' | 'price-desc'>('default');

  const neighborhoods = useMemo(() => {
    const unique = new Set<string>();
    for (const p of catalogProperties) {
      if (p.hide_neighborhood) continue;
      const clean = p.neighborhood.trim();
      if (clean) unique.add(clean);
    }
    return Array.from(unique);
  }, [catalogProperties]);

  const filteredProperties = useMemo(() => {
    return catalogProperties.filter((p) => {
      if (selectedType !== 'all' && p.property_type !== selectedType) {
        return false;
      }
      if (
        selectedNeighborhood !== 'all' &&
        (p.hide_neighborhood ||
          !p.neighborhood.toLowerCase().includes(selectedNeighborhood.toLowerCase()))
      ) {
        return false;
      }
      if (onlyTitled && !p.has_titre_foncier) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortOrder === 'price-asc') {
        const aPrice = a.hide_price || a.price_mad <= 0 ? Number.MAX_SAFE_INTEGER : a.price_mad;
        const bPrice = b.hide_price || b.price_mad <= 0 ? Number.MAX_SAFE_INTEGER : b.price_mad;
        return aPrice - bPrice;
      }
      if (sortOrder === 'price-desc') {
        const aPrice = a.hide_price || a.price_mad <= 0 ? -1 : a.price_mad;
        const bPrice = b.hide_price || b.price_mad <= 0 ? -1 : b.price_mad;
        return bPrice - aPrice;
      }
      return 0;
    });
  }, [catalogProperties, selectedType, selectedNeighborhood, onlyTitled, sortOrder]);

  const resetFilters = () => {
    setSelectedType('all');
    setSelectedNeighborhood('all');
    setOnlyTitled(false);
    setSortOrder('default');
  };

  return (
    <div>
      {/* Editorial Page Header */}
      <div className="mb-10 border-b border-[#E6E0D6] pb-8">
        <span className="text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold mb-2 block">
          {language === 'fr' ? 'Portfolio Immobilier Marrakech' : 'Marrakech Real Estate Portfolio'}
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#1A1918] font-medium tracking-tight">
          {language === 'fr' ? 'Tous les Biens Disponibles' : 'All Available Properties'}
        </h1>
        <p className="mt-3 text-sm text-[#6E6A63] font-light max-w-2xl">
          {language === 'fr'
            ? 'Villas avec piscine, riads titrés dans la Médina, appartements de standing à Guéliz, hôtels et domaines fonciers authentiques.'
            : 'Villas with private pools, titled Medina riads, luxury apartments in Guéliz, boutique hotels, and authentic land parcels.'}
        </p>
      </div>

      {/* Filter Control Bar */}
      <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-4 md:p-5 mb-10 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
          {/* Type Filter */}
          <div>
            <label className="block text-[10px] uppercase tracking-[0.18em] font-semibold text-[#6E6A63] mb-1.5">
              {language === 'fr' ? 'Type de bien' : 'Property Type'}
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs font-medium rounded-[2px] text-[#1A1918] focus:outline-none focus:border-[#A65E44]"
            >
              <option value="all">{language === 'fr' ? 'Toutes les catégories' : 'All Categories'}</option>
              <option value="villa">{language === 'fr' ? 'Villas de Prestige' : 'Villas'}</option>
              <option value="riad">{language === 'fr' ? 'Riads Historiques' : 'Riads'}</option>
              <option value="apartment">{language === 'fr' ? 'Appartements' : 'Apartments'}</option>
              <option value="hotel">{language === 'fr' ? 'Hôtels & Maisons d’hôtes' : 'Hotels & Guest Houses'}</option>
              <option value="land">{language === 'fr' ? 'Terrains & Domaines' : 'Land Parcels'}</option>
              <option value="commercial">{language === 'fr' ? 'Fonds de Commerce' : 'Commercial'}</option>
            </select>
          </div>

          {/* Neighborhood Filter */}
          <div>
            <label className="block text-[10px] uppercase tracking-[0.18em] font-semibold text-[#6E6A63] mb-1.5">
              {language === 'fr' ? 'Secteur / Quartier' : 'Neighborhood'}
            </label>
            <select
              value={selectedNeighborhood}
              onChange={(e) => setSelectedNeighborhood(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs font-medium rounded-[2px] text-[#1A1918] focus:outline-none focus:border-[#A65E44]"
            >
              <option value="all">{language === 'fr' ? 'Tous les secteurs' : 'All Locations'}</option>
              {neighborhoods.map((sector) => (
                <option key={sector} value={sector}>
                  {sector}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Filter */}
          <div>
            <label className="block text-[10px] uppercase tracking-[0.18em] font-semibold text-[#6E6A63] mb-1.5">
              {language === 'fr' ? 'Trier par' : 'Sort by'}
            </label>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'default' | 'price-asc' | 'price-desc')}
              className="w-full bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs font-medium rounded-[2px] text-[#1A1918] focus:outline-none focus:border-[#A65E44]"
            >
              <option value="default">{language === 'fr' ? 'Sélection Nourlina' : 'Default Selection'}</option>
              <option value="price-asc">{language === 'fr' ? 'Prix croissant' : 'Price: Low to High'}</option>
              <option value="price-desc">{language === 'fr' ? 'Prix décroissant' : 'Price: High to Low'}</option>
            </select>
          </div>

          {/* Titre Foncier & Reset */}
          <div className="flex items-center justify-between sm:justify-end gap-3 pt-4 sm:pt-5">
            <label className="inline-flex items-center gap-2 text-xs text-[#1A1918] cursor-pointer font-medium select-none">
              <input
                type="checkbox"
                checked={onlyTitled}
                onChange={(e) => setOnlyTitled(e.target.checked)}
                className="w-4 h-4 rounded-[2px] border-[#E6E0D6] text-[#A65E44] focus:ring-0 cursor-pointer"
              />
              <span>{language === 'fr' ? 'Titre Foncier' : 'Land Title only'}</span>
            </label>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#6E6A63] hover:text-[#A65E44] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{language === 'fr' ? 'Effacer' : 'Reset'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6 text-xs text-[#6E6A63] tracking-wide">
        <span>
          <strong className="text-[#1A1918] font-semibold">{filteredProperties.length}</strong>{' '}
          {language === 'fr'
            ? filteredProperties.length === 1
              ? 'propriété trouvée'
              : 'propriétés trouvées'
            : filteredProperties.length === 1
              ? 'property found'
              : 'properties found'}
        </span>
      </div>

      {/* Properties Grid */}
      {filteredProperties.length === 0 ? (
        <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-12 text-center my-12">
          <p className="font-serif text-xl text-[#1A1918]">
            {language === 'fr'
              ? 'Aucun bien ne correspond à vos critères de recherche.'
              : 'No properties match your selected criteria.'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 bg-[#A65E44] text-white text-xs uppercase tracking-[0.16em] font-medium rounded-[2px]"
          >
            {language === 'fr' ? 'Réinitialiser les filtres' : 'Reset filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProperties.map((property, idx) => {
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
                className="bg-white border border-[#E6E0D6] rounded-[2px] overflow-hidden flex flex-col justify-between transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#A65E44] hover:shadow-[0_10px_30px_-10px_rgba(26,25,24,0.08)] group"
              >
                <div>
                  {/* Image Container with 4/3 aspect ratio */}
                  <div className="relative w-full aspect-[4/3] bg-[#FAF8F5] overflow-hidden">
                    <Link href={`/biens/${property.slug}`}>
                      <Image
                        src={property.cover_image}
                        alt={language === 'fr' ? property.seo_alt_fr : property.seo_alt_en}
                        fill
                        priority={idx < 3}
                        quality={85}
                        decoding="async"
                        placeholder={coverBlur ? 'blur' : 'empty'}
                        blurDataURL={coverBlur}
                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 400px"
                        className="object-cover object-center will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    </Link>

                    {/* Top Badges */}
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

                  {/* Card Body */}
                  <div className="p-6">
                    <div className="flex items-center gap-1.5 text-xs text-[#C5A880] font-medium uppercase tracking-[0.16em] mb-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{publicNeighborhood}</span>
                    </div>

                    <h3 className="font-serif text-xl text-[#1A1918] font-medium leading-snug group-hover:text-[#A65E44] transition-colors">
                      <Link href={`/biens/${property.slug}`}>{title}</Link>
                    </h3>

                    {/* Specs Row */}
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

                {/* Price and Action Bar */}
                <div className="px-6 py-4 bg-[#FAF8F5] border-t border-[#E6E0D6] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6A63] font-semibold block">
                      {language === 'fr' ? 'Prix' : 'Price'}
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
                      className="inline-flex items-center gap-1 px-3 py-2 bg-[#25D366] hover:bg-[#20ba59] text-white text-[11px] uppercase tracking-[0.14em] font-semibold rounded-[2px] transition-all"
                      title="Contacter Meriem"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <Link
                      href={`/biens/${property.slug}`}
                      className="p-2 border border-[#E6E0D6] hover:border-[#1A1918] text-[#1A1918] rounded-[2px] transition-colors"
                      aria-label={`Détails de ${title}`}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
