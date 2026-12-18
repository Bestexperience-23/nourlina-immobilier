'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Property } from '@/types/database';
import { getBlurDataUrl } from '@/data/imageBlurData';
import { getCategoryByPropertyType } from '@/data/seoCategories';
import { useLanguage } from '@/context/LanguageContext';
import { useCurrency } from '@/context/CurrencyContext';
import { triggerOpenConcierge } from '@/lib/chat/events';
import {
  getBadgeLabel,
  getPublicNeighborhood,
  getPublicPriceDisplay,
  parseVideoMedia,
} from '@/lib/propertyDisplay';
import {
  MapPin,
  Bed,
  Bath,
  Maximize2,
  ShieldCheck,
  MessageCircle,
  MessageSquareText,
  Phone,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Share2,
  TrendingUp,
  Film,
  ExternalLink,
} from 'lucide-react';

export function PropertyDetailClient({
  property,
  conciergeAvailable = true,
}: {
  property: Property;
  conciergeAvailable?: boolean;
}) {
  const { language } = useLanguage();
  const { formatPrice } = useCurrency();
  const [activePhoto, setActivePhoto] = useState<number>(0);
  const [galleryReady, setGalleryReady] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const photos = property.gallery_images.length > 0 ? property.gallery_images : [property.cover_image];
  const totalPhotos = photos.length;

  const nextPhoto = useCallback(() => {
    setActivePhoto((prev) => (prev + 1) % totalPhotos);
  }, [totalPhotos]);

  const prevPhoto = useCallback(() => {
    setActivePhoto((prev) => (prev - 1 + totalPhotos) % totalPhotos);
  }, [totalPhotos]);

  useEffect(() => {
    const timer = window.setTimeout(() => setGalleryReady(true), 600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (totalPhotos <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextPhoto();
      if (e.key === 'ArrowLeft') prevPhoto();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nextPhoto, prevPhoto, totalPhotos]);

  const category = getCategoryByPropertyType(property.property_type);
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';
  const title = language === 'fr' ? property.title_fr : property.title_en;
  const description = language === 'fr' ? property.description_fr : property.description_en;
  const publicNeighborhood = getPublicNeighborhood(property, language);
  const publicPrice = getPublicPriceDisplay(property, language, formatPrice);
  const badgeText = getBadgeLabel(property.badge_label, language);
  const videoMedia = parseVideoMedia(property.video_url);

  const whatsappMsg = `Bonjour Meriem, je souhaite organiser une visite privée pour le bien Réf ${property.ref_code} (${title}).`;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMsg)}`;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div>
      {/* Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#6E6A63] mb-6 border-b border-[#E6E0D6] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/biens"
            className="inline-flex items-center gap-1.5 hover:text-[#A65E44] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{language === 'fr' ? 'Collection' : 'Collection'}</span>
          </Link>
          {category && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-[#C5A880]" />
              <Link
                href={`/${category.slug}`}
                className="hover:text-[#A65E44] transition-colors font-medium text-[#1A1918]"
              >
                {language === 'fr' ? category.labelFr : category.labelEn}
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-4">
          <span className="font-semibold text-[#1A1918]">
            {language === 'fr' ? 'Réf' : 'Ref'} : {property.ref_code}
          </span>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-[#6E6A63] hover:text-[#1A1918]"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>
              {copied
                ? language === 'fr'
                  ? 'Lien copié'
                  : 'Link copied'
                : language === 'fr'
                  ? 'Partager'
                  : 'Share'}
            </span>
          </button>
        </div>
      </div>

      {/* Property Title & Location */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="px-3 py-1 bg-[#1A1918] text-white text-[10px] uppercase tracking-[0.2em] font-medium rounded-[1px]">
            {property.property_type.toUpperCase()}
          </span>
          {property.status !== 'available' && (
            <span
              className={`px-3 py-1 text-[10px] uppercase tracking-[0.16em] font-semibold rounded-[1px] ${
                property.status === 'sold'
                  ? 'bg-[#A65E44] text-white'
                  : 'bg-amber-600 text-white'
              }`}
            >
              {property.status === 'sold'
                ? language === 'fr'
                  ? 'Vendu par Nourlina'
                  : 'Sold by Nourlina'
                : language === 'fr'
                  ? 'Bien Réservé'
                  : 'Reserved'}
            </span>
          )}
          {badgeText && (
            <span className="px-3 py-1 bg-[#C5A880] text-[#141414] text-[10px] uppercase tracking-[0.16em] font-semibold rounded-[1px]">
              {badgeText}
            </span>
          )}
          {property.has_titre_foncier && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#C5A880] text-[#A65E44] text-[10px] uppercase tracking-[0.16em] font-semibold rounded-[1px]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                {language === 'fr'
                  ? 'Titre Foncier Définitif (Conservation Foncière)'
                  : 'Definitive Land Title (ANCFCC Registry)'}
              </span>
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs text-[#C5A880] uppercase tracking-[0.16em] font-medium">
            <MapPin className="w-3.5 h-3.5" />
            <span>{publicNeighborhood}</span>
          </span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#1A1918] font-medium tracking-tight leading-tight">
          {title}
        </h1>
      </div>

      {/* Mosaic Photo Gallery */}
      <div className="mb-12">
        {/* Main Large Photo with Pre-loaded Crossfade Slides */}
        <div className="relative w-full aspect-[16/9] max-h-[580px] bg-[#FAF8F5] rounded-[2px] overflow-hidden border border-[#E6E0D6] mb-4 group">
          {photos.map((img, index) => {
            const shouldMount = index === 0 || index === activePhoto || galleryReady;
            if (!shouldMount) return null;
            const blur = getBlurDataUrl(img);
            const isActive = index === activePhoto;

            return (
              <Image
                key={img}
                src={img}
                alt={`${title} - Photo ${index + 1}`}
                fill
                priority={index === 0}
                fetchPriority={index === 0 ? 'high' : 'auto'}
                loading="eager"
                quality={88}
                decoding="async"
                placeholder={blur ? 'blur' : 'empty'}
                blurDataURL={blur}
                sizes="(max-width: 1024px) 100vw, 1200px"
                onLoad={index === 0 ? () => setGalleryReady(true) : undefined}
                className={`object-cover object-center transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              />
            );
          })}

          {totalPhotos > 1 && (
            <>
              <button
                type="button"
                onClick={prevPhoto}
                aria-label={language === 'fr' ? 'Photo précédente' : 'Previous photo'}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-[2px] bg-[#141414]/65 hover:bg-[#141414]/90 text-white backdrop-blur-md border border-white/15 flex items-center justify-center opacity-85 hover:opacity-100 active:scale-95 transition-[opacity,background-color,transform] duration-200"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextPhoto}
                aria-label={language === 'fr' ? 'Photo suivante' : 'Next photo'}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-[2px] bg-[#141414]/65 hover:bg-[#141414]/90 text-white backdrop-blur-md border border-white/15 flex items-center justify-center opacity-85 hover:opacity-100 active:scale-95 transition-[opacity,background-color,transform] duration-200"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          <div className="absolute bottom-4 right-4 z-20 px-3 py-1 bg-black/70 backdrop-blur-md text-white text-xs tabular-nums tracking-wider rounded-[1px]">
            {activePhoto + 1} / {totalPhotos}
          </div>
        </div>

        {/* Gallery Thumbnails Row */}
        {totalPhotos > 1 && (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
            {photos.map((img, index) => {
              const thumbBlur = getBlurDataUrl(img);
              return (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActivePhoto(index)}
                  className={`relative aspect-[4/3] rounded-[2px] overflow-hidden border active:scale-[0.98] transition-[opacity,border-color,transform] duration-200 ${
                    activePhoto === index
                      ? 'border-[#A65E44] ring-2 ring-[#A65E44]/40 opacity-100'
                      : 'border-[#E6E0D6] opacity-75 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`Vignette ${index + 1}`}
                    fill
                    quality={75}
                    decoding="async"
                    placeholder={thumbBlur ? 'blur' : 'empty'}
                    blurDataURL={thumbBlur}
                    sizes="(max-width: 640px) 25vw, 140px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Two-Column Layout: Details (Left) + Sticky Advisor Card (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Specs & Description */}
        <div className="lg:col-span-8 space-y-10">
          {/* Key Specifications Bar */}
          <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-6 grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E6A63] font-semibold block mb-1">
                {language === 'fr' ? 'Surface' : 'Area'}
              </span>
              <div className="flex items-center gap-1.5 font-serif text-2xl text-[#1A1918]">
                <Maximize2 className="w-4 h-4 text-[#C5A880]" />
                <span className="tabular-nums font-semibold">{property.area_sqm.toLocaleString('fr-FR')} m²</span>
              </div>
            </div>

            {property.bedrooms > 0 && (
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E6A63] font-semibold block mb-1">
                  {language === 'fr' ? 'Chambres' : 'Bedrooms'}
                </span>
                <div className="flex items-center gap-1.5 font-serif text-2xl text-[#1A1918]">
                  <Bed className="w-4 h-4 text-[#C5A880]" />
                  <span className="tabular-nums font-semibold">{property.bedrooms}</span>
                </div>
              </div>
            )}

            {property.bathrooms > 0 && (
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E6A63] font-semibold block mb-1">
                  {language === 'fr' ? 'Salles de bain' : 'Bathrooms'}
                </span>
                <div className="flex items-center gap-1.5 font-serif text-2xl text-[#1A1918]">
                  <Bath className="w-4 h-4 text-[#C5A880]" />
                  <span className="tabular-nums font-semibold">{property.bathrooms}</span>
                </div>
              </div>
            )}

            {property.rental_yield_estimate && (
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E6A63] font-semibold block mb-1">
                  {language === 'fr' ? 'Rendement estimé' : 'Estimated Yield'}
                </span>
                <div className="flex items-center gap-1.5 font-serif text-2xl text-[#A65E44]">
                  <TrendingUp className="w-4 h-4 text-[#A65E44]" />
                  <span className="tabular-nums font-semibold">
                    {property.rental_yield_estimate}% / {language === 'fr' ? 'an' : 'yr'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Hybrid Property Video Tour */}
          {videoMedia.kind !== 'none' && (
            <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-[#A65E44]" />
                <h2 className="font-serif text-2xl text-[#1A1918] font-medium">
                  {language === 'fr' ? 'Visite Vidéo du Bien' : 'Property Video Tour'}
                </h2>
              </div>

              {videoMedia.kind === 'embed' && (
                <div className="relative w-full aspect-video rounded-[2px] overflow-hidden bg-[#141414] border border-[#E6E0D6]">
                  <iframe
                    src={videoMedia.embedUrl}
                    title={title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                    className="absolute inset-0 w-full h-full border-0"
                  />
                </div>
              )}

              {videoMedia.kind === 'video' && (
                <div className="relative w-full aspect-video rounded-[2px] overflow-hidden bg-[#141414] border border-[#E6E0D6]">
                  <video
                    src={videoMedia.src}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              {videoMedia.kind === 'external' && (
                <a
                  href={videoMedia.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#1A1918] hover:bg-[#A65E44] text-white text-xs uppercase tracking-[0.16em] font-semibold rounded-[2px] transition-colors"
                >
                  <Film className="w-4 h-4 text-[#C5A880]" />
                  <span>{language === 'fr' ? videoMedia.labelFr : videoMedia.labelEn}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}

          {/* Description */}
          <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-8">
            <h2 className="font-serif text-2xl text-[#1A1918] font-medium mb-4">
              {language === 'fr' ? 'Description Détaillée du Bien' : 'Detailed Property Description'}
            </h2>
            <p className="text-sm sm:text-base text-[#6E6A63] leading-relaxed font-light whitespace-pre-line">
              {description}
            </p>
          </div>

          {/* Features & Amenities List */}
          {property.features.length > 0 && (
            <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-8">
              <h2 className="font-serif text-2xl text-[#1A1918] font-medium mb-6">
                {language === 'fr' ? 'Équipements & Prestations' : 'Features & Amenities'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {property.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-3 text-xs sm:text-sm text-[#1A1918]">
                    <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Legal & Notary Reassurance Block */}
          <div className="bg-[#FAF8F5] border border-[#E6E0D6] rounded-[2px] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-[2px] bg-white border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-medium text-[#1A1918]">
                  {language === 'fr'
                    ? 'Garantie Notariale & Titre Foncier'
                    : 'Notarial Guarantee & Land Title'}
                </h3>
                <p className="text-xs text-[#6E6A63] mt-0.5">
                  {language === 'fr'
                    ? 'Nourlina Immobilier collabore avec les notaires agréés de Marrakech pour sécuriser chaque étape.'
                    : 'Nourlina Immobilier works with accredited Marrakech notaries to secure every closing stage.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Advisor & Inquiry Card */}
        <div className="lg:col-span-4 sticky top-24 space-y-6">
          <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-6 shadow-sm">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E6A63] font-semibold block mb-1">
              {language === 'fr' ? 'Prix demandé' : 'Asking Price'}
            </span>
            <div className="font-serif text-3xl font-bold text-[#1A1918] tabular-nums mb-6">
              {publicPrice}
            </div>

            {/* Advisor Profile */}
            <div className="pt-6 border-t border-[#E6E0D6] mb-6">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A880] font-semibold">
                {language === 'fr' ? 'Votre Conseillère Dédiée' : 'Dedicated Luxury Advisor'}
              </span>
              <h3 className="font-serif text-2xl font-medium text-[#1A1918] mt-1">
                {property.agent_name}
              </h3>
              <p className="text-xs text-[#6E6A63] mt-0.5">
                Nourlina Immobilier Marrakech
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 bg-[#25D366] hover:bg-[#20ba59] active:scale-[0.99] text-white text-xs uppercase tracking-[0.16em] font-semibold rounded-[2px] transition-all flex items-center justify-center gap-2 shadow-xs"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{language === 'fr' ? 'Visiter via WhatsApp' : 'Inquire via WhatsApp'}</span>
              </a>

              {conciergeAvailable && (
                <button
                  type="button"
                  onClick={() => triggerOpenConcierge()}
                  className="w-full py-3.5 bg-[#FAF8F5] hover:bg-[#141414] hover:text-white active:scale-[0.99] border border-[#C5A880] hover:border-[#141414] text-[#1A1918] text-xs uppercase tracking-[0.15em] font-semibold rounded-[2px] transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A65E44]"
                >
                  <MessageSquareText className="w-4 h-4 text-[#A65E44]" />
                  <span>
                    {language === 'fr'
                      ? 'Poser une question au Concierge'
                      : 'Ask Digital Concierge'}
                  </span>
                </button>
              )}

              <a
                href={`tel:+${whatsappNumber}`}
                className="w-full py-3.5 bg-[#1A1918] hover:bg-[#A65E44] active:scale-[0.99] text-white text-xs uppercase tracking-[0.16em] font-semibold rounded-[2px] transition-all flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4" />
                <span>+212 700 171 306</span>
              </a>

              <a
                href={`mailto:Contact@nourlina-immobilier.com?subject=Information%20Bien%20Ref%20${property.ref_code}&body=${encodeURIComponent(whatsappMsg)}`}
                className="w-full py-3 border border-[#E6E0D6] hover:border-[#1A1918] text-[#1A1918] text-xs uppercase tracking-[0.14em] font-medium rounded-[2px] transition-colors flex items-center justify-center"
              >
                {language === 'fr' ? 'Envoyer un email officiel' : 'Send Official Email'}
              </a>
            </div>

            <p className="mt-4 text-[10px] text-center text-[#6E6A63]">
              {language === 'fr'
                ? 'Réponse garantie sous 2 heures • Discrétion absolue'
                : 'Guaranteed response within 2 hours • Absolute discretion'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
