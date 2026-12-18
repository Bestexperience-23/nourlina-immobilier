'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  Property,
  PropertyStatus,
  PropertyType,
  TransactionType,
} from '@/types/database';
import { getMadToEurRate } from '@/lib/chat/catalog';
import { BADGE_PRESETS, parseVideoMedia } from '@/lib/propertyDisplay';
import {
  ArrowLeft,
  ArrowRight,
  EyeOff,
  Film,
  ImagePlus,
  Languages,
  Loader2,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

const MAX_VIDEO_UPLOAD_BYTES = 25 * 1024 * 1024;

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  villa: 'Villa',
  riad: 'Riad',
  apartment: 'Appartement',
  hotel: "Hôtel / Maison d'hôtes",
  land: 'Terrain / Domaine',
  commercial: 'Commerce / Restaurant',
};

export const TRANSACTION_LABELS: Record<TransactionType, string> = {
  buy: 'Vente',
  rent: 'Location longue durée',
  seasonal: 'Location saisonnière',
};

export const NEIGHBORHOOD_SUGGESTIONS = [
  'Guéliz',
  'Hivernage',
  'Palmeraie',
  'Médina',
  'Chrifia',
  'Amelkis',
  "Route de l'Ourika",
  "Route d'Amizmiz",
  'Bab Marrakech',
  'Targa',
  'Agdal',
  'Zerkten (Al Haouz)',
] as const;

export function slugifyText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

async function compressToWebP(file: File, maxWidth = 1600): Promise<Blob> {
  const img = new window.Image();
  const objectUrl = URL.createObjectURL(file);

  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image invalide'));
      img.src = objectUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas indisponible');
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.85)
    );
    if (!blob) throw new Error('Conversion WebP impossible');
    return blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export interface PropertyFormSubmission {
  ref_code: string;
  slug: string;
  status: PropertyStatus;
  transaction_type: TransactionType;
  property_type: PropertyType;
  title_fr: string;
  title_en: string;
  description_fr: string;
  description_en: string;
  neighborhood: string;
  price_mad: number;
  area_sqm: number;
  bedrooms: number;
  bathrooms: number;
  has_titre_foncier: boolean;
  rental_yield_estimate: number | null;
  features: string[];
  cover_image: string;
  gallery_images: string[];
  video_url: string;
  badge_label: string;
  hide_price: boolean;
  hide_neighborhood: boolean;
  seo_alt_fr: string;
  seo_alt_en: string;
  is_featured: boolean;
  agent_name: string;
}

interface PropertyFormPanelProps {
  supabase: SupabaseClient;
  initialProperty: Property | null;
  isBaselineOverride: boolean;
  suggestedRefCode: string;
  existingRefs: string[];
  existingSlugs: string[];
  saving: boolean;
  errorMessage: string | null;
  onCancel: () => void;
  onSubmit: (payload: PropertyFormSubmission) => Promise<void>;
}

export function PropertyFormPanel({
  supabase,
  initialProperty,
  isBaselineOverride,
  suggestedRefCode,
  existingRefs,
  existingSlugs,
  saving,
  errorMessage,
  onCancel,
  onSubmit,
}: PropertyFormPanelProps) {
  const isEditing = initialProperty !== null;

  const [refCode, setRefCode] = useState(initialProperty?.ref_code || suggestedRefCode);
  const [transactionType, setTransactionType] = useState<TransactionType>(
    initialProperty?.transaction_type || 'buy'
  );
  const [propertyType, setPropertyType] = useState<PropertyType>(
    initialProperty?.property_type || 'villa'
  );
  const [status, setStatus] = useState<PropertyStatus>(initialProperty?.status || 'available');
  const [neighborhood, setNeighborhood] = useState(initialProperty?.neighborhood || '');
  const [titleFr, setTitleFr] = useState(initialProperty?.title_fr || '');
  const [titleEn, setTitleEn] = useState(initialProperty?.title_en || '');
  const [priceMad, setPriceMad] = useState(
    initialProperty?.price_mad ? String(initialProperty.price_mad) : ''
  );
  const [areaSqm, setAreaSqm] = useState(
    initialProperty?.area_sqm !== undefined ? String(initialProperty.area_sqm) : ''
  );
  const [bedrooms, setBedrooms] = useState(
    initialProperty?.bedrooms !== undefined ? String(initialProperty.bedrooms) : '0'
  );
  const [bathrooms, setBathrooms] = useState(
    initialProperty?.bathrooms !== undefined ? String(initialProperty.bathrooms) : '0'
  );
  const [rentalYield, setRentalYield] = useState(
    initialProperty?.rental_yield_estimate ? String(initialProperty.rental_yield_estimate) : ''
  );
  const [hasTitreFoncier, setHasTitreFoncier] = useState<boolean>(
    initialProperty?.has_titre_foncier ?? true
  );
  const [isFeatured, setIsFeatured] = useState<boolean>(initialProperty?.is_featured ?? true);
  const [featuresText, setFeaturesText] = useState(
    initialProperty?.features?.join(', ') || ''
  );
  const [descriptionFr, setDescriptionFr] = useState(initialProperty?.description_fr || '');
  const [descriptionEn, setDescriptionEn] = useState(initialProperty?.description_en || '');
  const [coverUrl, setCoverUrl] = useState(initialProperty?.cover_image || '');
  const [galleryUrls, setGalleryUrls] = useState<string[]>(
    initialProperty?.gallery_images?.length
      ? initialProperty.gallery_images
      : initialProperty?.cover_image
        ? [initialProperty.cover_image]
        : []
  );
  const [videoUrl, setVideoUrl] = useState(initialProperty?.video_url || '');
  const [badgeLabel, setBadgeLabel] = useState(initialProperty?.badge_label || '');
  const [hidePrice, setHidePrice] = useState<boolean>(initialProperty?.hide_price ?? false);
  const [hideNeighborhood, setHideNeighborhood] = useState<boolean>(
    initialProperty?.hide_neighborhood ?? false
  );

  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [translatingEn, setTranslatingEn] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const parsedPrice = Number(priceMad);
  const approxEur =
    Number.isFinite(parsedPrice) && parsedPrice > 0
      ? Math.round(parsedPrice * getMadToEurRate())
      : null;

  const uploadSingleImage = async (file: File): Promise<string | null> => {
    const webpBlob = await compressToWebP(file);
    const cleanName = slugifyText(file.name.replace(/\.[^.]+$/, '')) || 'photo';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${cleanName}.webp`;

    const { error } = await supabase.storage
      .from('property-images')
      .upload(fileName, webpBlob, { contentType: 'image/webp', upsert: false });

    if (error) {
      throw new Error(`Upload Storage échoué : ${error.message}`);
    }

    const { data } = supabase.storage.from('property-images').getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingCover(true);
    setLocalError(null);
    try {
      const publicUrl = await uploadSingleImage(file);
      if (publicUrl) {
        setCoverUrl(publicUrl);
        setGalleryUrls((prev) => (prev.includes(publicUrl) ? prev : [publicUrl, ...prev]));
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Erreur compression WebP');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (files.length === 0) return;

    setUploadingGallery(true);
    setLocalError(null);
    try {
      const uploaded: string[] = [];
      for (const file of files.slice(0, 10)) {
        const publicUrl = await uploadSingleImage(file);
        if (publicUrl) uploaded.push(publicUrl);
      }

      if (uploaded.length > 0) {
        setGalleryUrls((prev) => {
          const merged = [...prev];
          for (const url of uploaded) {
            if (!merged.includes(url)) merged.push(url);
          }
          return merged;
        });
        if (!coverUrl.trim()) {
          setCoverUrl(uploaded[0]);
        }
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Erreur upload galerie');
    } finally {
      setUploadingGallery(false);
    }
  };

  const removeGalleryUrl = (urlToRemove: string) => {
    const remaining = galleryUrls.filter((u) => u !== urlToRemove);
    setGalleryUrls(remaining);
    if (coverUrl === urlToRemove) {
      setCoverUrl(remaining[0] || '');
    }
  };

  const moveGalleryUrl = (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= galleryUrls.length) return;
    setGalleryUrls((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIdx, 0, moved);
      return next;
    });
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > MAX_VIDEO_UPLOAD_BYTES) {
      setLocalError(
        'Vidéo trop lourde (> 25 Mo). Compressez la vidéo ou collez un lien YouTube / Reel pour un chargement instantané.'
      );
      return;
    }

    setUploadingVideo(true);
    setLocalError(null);
    try {
      const extMatch = file.name.toLowerCase().match(/\.(mp4|webm|mov|m4v)$/);
      const ext = extMatch ? extMatch[1] : 'mp4';
      const cleanName = slugifyText(file.name.replace(/\.[^.]+$/, '')) || 'video';
      const fileName = `videos/${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${cleanName}.${ext}`;

      const { error } = await supabase.storage
        .from('property-images')
        .upload(fileName, file, {
          contentType: file.type || 'video/mp4',
          upsert: false,
        });

      if (error) {
        throw new Error(`Upload vidéo échoué : ${error.message}`);
      }

      const { data } = supabase.storage.from('property-images').getPublicUrl(fileName);
      setVideoUrl(data.publicUrl);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Erreur upload vidéo');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleTranslateToEnglish = async () => {
    if (!titleFr.trim() && !descriptionFr.trim()) {
      setLocalError('Renseignez d’abord le titre ou la description en français avant de traduire.');
      return;
    }
    setTranslatingEn(true);
    setLocalError(null);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }

      const res = await fetch('/api/admin/translate', {
        method: 'POST',
        headers,
        body: JSON.stringify({ titleFr: titleFr.trim(), descriptionFr: descriptionFr.trim() }),
      });

      const payload = (await res.json()) as {
        ok?: boolean;
        titleEn?: string;
        descriptionEn?: string;
        error?: string;
      };

      if (!res.ok || !payload.ok) {
        setLocalError(payload.error || 'Traduction automatique indisponible.');
        return;
      }

      if (payload.titleEn) setTitleEn(payload.titleEn);
      if (payload.descriptionEn) setDescriptionEn(payload.descriptionEn);
    } catch {
      setLocalError('Erreur réseau lors de la traduction.');
    } finally {
      setTranslatingEn(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalError(null);

    const priceNum = Number(priceMad);
    if (
      !titleFr.trim() ||
      !neighborhood.trim() ||
      (!hidePrice && (!Number.isFinite(priceNum) || priceNum <= 0))
    ) {
      setLocalError(
        hidePrice
          ? 'Veuillez renseigner un titre et un secteur.'
          : 'Veuillez renseigner un titre, un secteur et un prix en MAD valide (ou cochez « Prix sur demande »).'
      );
      return;
    }

    const safePriceMad =
      Number.isFinite(priceNum) && priceNum > 0 ? Math.round(priceNum) : 0;

    const cleanVideo = videoUrl.trim();
    if (cleanVideo && parseVideoMedia(cleanVideo).kind === 'none') {
      setLocalError('Lien vidéo invalide (utilisez une URL https:// YouTube, Vimeo, Reel ou MP4).');
      return;
    }

    const cleanCover = coverUrl.trim() || galleryUrls[0] || '/og-image.jpg';
    const cleanGallery = Array.from(
      new Set([cleanCover, ...galleryUrls.filter((u) => u.trim().length > 0)])
    );

    const normalizedRef = refCode.trim().toUpperCase() || suggestedRefCode;
    if (!isEditing) {
      const takenRefs = new Set(existingRefs.map((r) => r.trim().toUpperCase()));
      if (takenRefs.has(normalizedRef)) {
        setLocalError(`La référence ${normalizedRef} existe déjà. Choisissez une autre référence.`);
        return;
      }
    }
    let resolvedSlug = initialProperty?.slug || slugifyText(titleFr) || `bien-${Date.now()}`;
    if (!isEditing) {
      const taken = new Set(existingSlugs.map((s) => s.toLowerCase()));
      if (taken.has(resolvedSlug.toLowerCase())) {
        resolvedSlug = `${resolvedSlug}-${Date.now().toString().slice(-4)}`;
      }
    }

    const featuresList = featuresText
      .split(',')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    const parsedYield = Number(rentalYield);
    const rental_yield_estimate =
      rentalYield.trim() && Number.isFinite(parsedYield) && parsedYield > 0
        ? Math.round(parsedYield * 10) / 10
        : null;

    const finalTitleFr = titleFr.trim();
    const finalTitleEn = titleEn.trim() || finalTitleFr;
    const finalDescFr = descriptionFr.trim();
    const finalDescEn = descriptionEn.trim() || finalDescFr;

    await onSubmit({
      ref_code: normalizedRef,
      slug: resolvedSlug,
      status,
      transaction_type: transactionType,
      property_type: propertyType,
      title_fr: finalTitleFr,
      title_en: finalTitleEn,
      description_fr: finalDescFr,
      description_en: finalDescEn,
      neighborhood: neighborhood.trim(),
      price_mad: safePriceMad,
      area_sqm: Math.max(0, Math.round(Number(areaSqm) || 0)),
      bedrooms: Math.max(0, Math.round(Number(bedrooms) || 0)),
      bathrooms: Math.max(0, Math.round(Number(bathrooms) || 0)),
      has_titre_foncier: hasTitreFoncier,
      rental_yield_estimate,
      features: featuresList,
      cover_image: cleanCover,
      gallery_images: cleanGallery,
      video_url: cleanVideo,
      badge_label: badgeLabel.trim(),
      hide_price: hidePrice,
      hide_neighborhood: hideNeighborhood,
      seo_alt_fr: `${finalTitleFr} — ${hideNeighborhood ? 'Marrakech' : neighborhood.trim()} | Nourlina Immobilier Marrakech`,
      seo_alt_en: `${finalTitleEn} — ${hideNeighborhood ? 'Marrakech' : neighborhood.trim()} | Nourlina Real Estate Marrakech`,
      is_featured: isFeatured,
      agent_name: initialProperty?.agent_name || 'Meriem',
    });
  };

  const activeError = localError || errorMessage;
  const parsedVideo = parseVideoMedia(videoUrl);

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#C5A880]/70 rounded-[2px] p-6 sm:p-8 shadow-xs space-y-6"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#E6E0D6] pb-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.22em] text-[#A65E44] font-semibold block">
            {isEditing ? `Modification • ${initialProperty.ref_code}` : 'Nouveau bien en vitrine'}
          </span>
          <h3 className="font-serif text-2xl font-medium text-[#1A1918] mt-0.5">
            {isEditing ? initialProperty.title_fr : 'Publier une nouvelle propriété'}
          </h3>
          {isBaselineOverride && (
            <p className="text-[11px] text-[#6E6A63] mt-1">
              L’enregistrement créera votre version personnalisée sur le site tout en conservant le lien SEO existant.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onCancel}
          aria-label="Fermer le formulaire"
          className="p-2 border border-[#E6E0D6] hover:border-[#1A1918] text-[#6E6A63] hover:text-[#1A1918] rounded-[2px] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Classification Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Référence
          </label>
          <input
            type="text"
            value={refCode}
            disabled={isEditing}
            onChange={(e) => setRefCode(e.target.value)}
            placeholder="NOUR-08"
            className="w-full bg-[#FAF8F5] disabled:opacity-65 border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs rounded-[2px] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Catégorie *
          </label>
          <select
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value as PropertyType)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs rounded-[2px] focus:outline-none"
          >
            {(Object.keys(PROPERTY_TYPE_LABELS) as PropertyType[]).map((t) => (
              <option key={t} value={t}>
                {PROPERTY_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Transaction
          </label>
          <select
            value={transactionType}
            onChange={(e) => setTransactionType(e.target.value as TransactionType)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs rounded-[2px] focus:outline-none"
          >
            {(Object.keys(TRANSACTION_LABELS) as TransactionType[]).map((tx) => (
              <option key={tx} value={tx}>
                {TRANSACTION_LABELS[tx]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Statut vitrine
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as PropertyStatus)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs rounded-[2px] focus:outline-none"
          >
            <option value="available">Disponible</option>
            <option value="reserved">Réservé</option>
            <option value="sold">Vendu par Nourlina</option>
            <option value="hidden">Masqué (Brouillon hors-ligne)</option>
          </select>
        </div>
      </div>

      {/* Confidentiality & Marketing Badge Row */}
      <div className="p-4 bg-[#FAF8F5] border border-[#E6E0D6] rounded-[2px] grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
        <label className="inline-flex items-start gap-2.5 text-xs text-[#1A1918] cursor-pointer">
          <input
            type="checkbox"
            checked={hidePrice}
            onChange={(e) => setHidePrice(e.target.checked)}
            className="w-4 h-4 mt-0.5 accent-[#A65E44]"
          />
          <span>
            <strong className="font-semibold flex items-center gap-1">
              <EyeOff className="w-3.5 h-3.5 text-[#A65E44]" />
              Masquer le prix
            </strong>
            <span className="text-[11px] text-[#6E6A63] block">
              Affiche « Sur demande » sur le site et dans le Concierge IA.
            </span>
          </span>
        </label>

        <label className="inline-flex items-start gap-2.5 text-xs text-[#1A1918] cursor-pointer">
          <input
            type="checkbox"
            checked={hideNeighborhood}
            onChange={(e) => setHideNeighborhood(e.target.checked)}
            className="w-4 h-4 mt-0.5 accent-[#A65E44]"
          />
          <span>
            <strong className="font-semibold flex items-center gap-1">
              <EyeOff className="w-3.5 h-3.5 text-[#A65E44]" />
              Masquer le secteur exact
            </strong>
            <span className="text-[11px] text-[#6E6A63] block">
              Affiche « Marrakech • Secteur confidentiel » au public.
            </span>
          </span>
        </label>

        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Badge vitrine (optionnel)
          </label>
          <select
            value={badgeLabel}
            onChange={(e) => setBadgeLabel(e.target.value)}
            className="w-full bg-white border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs rounded-[2px] focus:outline-none"
          >
            {BADGE_PRESETS.map((preset) => (
              <option key={preset.value || 'none'} value={preset.value}>
                {preset.labelFr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Location & Titles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Quartier / Secteur *
          </label>
          <input
            type="text"
            required
            list="nourlina-neighborhoods"
            placeholder="Ex. Guéliz, Chrifia..."
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs rounded-[2px] focus:outline-none"
          />
          <datalist id="nourlina-neighborhoods">
            {NEIGHBORHOOD_SUGGESTIONS.map((sector) => (
              <option key={sector} value={sector} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Titre FR *
          </label>
          <input
            type="text"
            required
            placeholder="Villa contemporaine avec piscine chauffée"
            value={titleFr}
            onChange={(e) => setTitleFr(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs rounded-[2px] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Titre EN (optionnel)
          </label>
          <input
            type="text"
            placeholder="Contemporary Villa with Heated Pool"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs rounded-[2px] focus:outline-none"
          />
        </div>
      </div>

      {/* Price & Dimensions */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            {hidePrice ? 'Prix interne MAD (optionnel)' : 'Prix MAD *'}
          </label>
          <input
            type="number"
            required={!hidePrice}
            min={hidePrice ? 0 : 1000}
            placeholder={hidePrice ? 'Masqué (Sur demande)' : '4500000'}
            value={priceMad}
            onChange={(e) => setPriceMad(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs tabular-nums rounded-[2px] focus:outline-none"
          />
          {hidePrice ? (
            <span className="text-[10px] text-[#A65E44] mt-1 block">
              Masqué publiquement (« Sur demande »)
            </span>
          ) : (
            approxEur !== null && (
              <span className="text-[10px] text-[#6E6A63] mt-1 block tabular-nums">
                ≈ {approxEur.toLocaleString('fr-FR')} €
              </span>
            )
          )}
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Surface (m²)
          </label>
          <input
            type="number"
            min={0}
            placeholder="420"
            value={areaSqm}
            onChange={(e) => setAreaSqm(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs tabular-nums rounded-[2px] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Chambres
          </label>
          <input
            type="number"
            min={0}
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs tabular-nums rounded-[2px] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Salles de bains
          </label>
          <input
            type="number"
            min={0}
            value={bathrooms}
            onChange={(e) => setBathrooms(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs tabular-nums rounded-[2px] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Rendement (%)
          </label>
          <input
            type="number"
            step="0.1"
            min={0}
            max={100}
            placeholder="7.5"
            value={rentalYield}
            onChange={(e) => setRentalYield(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs tabular-nums rounded-[2px] focus:outline-none"
          />
        </div>
      </div>

      {/* Flags & Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="flex flex-wrap items-center gap-6">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1918] cursor-pointer">
            <input
              type="checkbox"
              checked={hasTitreFoncier}
              onChange={(e) => setHasTitreFoncier(e.target.checked)}
              className="w-4 h-4 accent-[#A65E44]"
            />
            <span>Titre Foncier vérifié</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A1918] cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="w-4 h-4 accent-[#A65E44]"
            />
            <span>Mettre en avant sur l’accueil</span>
          </label>
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Atouts clés (séparés par des virgules)
          </label>
          <input
            type="text"
            placeholder="Piscine chauffée, Solarium, Parking privé, Vue Atlas"
            value={featuresText}
            onChange={(e) => setFeaturesText(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs rounded-[2px] focus:outline-none"
          />
        </div>
      </div>

      {/* Photos Upload & Gallery Manager */}
      <div className="p-4 bg-[#FAF8F5] border border-[#E6E0D6] rounded-[2px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#1A1918] block">
              Photos &amp; Galerie (compression WebP automatique)
            </span>
            <span className="text-[11px] text-[#6E6A63]">
              Cliquez sur l’étoile d’une photo pour la définir comme couverture principale.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-[#E6E0D6] hover:border-[#A65E44] rounded-[2px] text-xs font-medium cursor-pointer transition-colors">
              {uploadingCover ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A65E44]" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-[#A65E44]" />
              )}
              <span>{uploadingCover ? 'Upload couverture...' : 'Photo principale'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverUpload}
                className="hidden"
              />
            </label>

            <label className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-[#E6E0D6] hover:border-[#A65E44] rounded-[2px] text-xs font-medium cursor-pointer transition-colors">
              {uploadingGallery ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A65E44]" />
              ) : (
                <ImagePlus className="w-3.5 h-3.5 text-[#A65E44]" />
              )}
              <span>{uploadingGallery ? 'Upload galerie...' : 'Ajouter photos galerie'}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleGalleryUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {galleryUrls.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
            {galleryUrls.map((imgUrl, index) => {
              const isCover = imgUrl === (coverUrl || galleryUrls[0]);
              return (
                <div
                  key={imgUrl}
                  className={`relative aspect-[4/3] rounded-[2px] overflow-hidden border bg-white group ${
                    isCover ? 'border-[#A65E44] ring-1 ring-[#A65E44]' : 'border-[#E6E0D6]'
                  }`}
                >
                  <Image
                    src={imgUrl}
                    alt={`Aperçu photo ${index + 1}`}
                    fill
                    unoptimized
                    sizes="140px"
                    className="object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-1 bg-black/65 flex items-center justify-between gap-0.5">
                    <button
                      type="button"
                      onClick={() => setCoverUrl(imgUrl)}
                      title="Définir en couverture"
                      className={`p-1 rounded-[1px] cursor-pointer ${
                        isCover ? 'text-[#C5A880]' : 'text-white/80 hover:text-white'
                      }`}
                    >
                      <Star className={`w-3 h-3 ${isCover ? 'fill-[#C5A880]' : ''}`} />
                    </button>

                    <div className="flex items-center">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveGalleryUrl(index, -1)}
                        title="Déplacer avant"
                        aria-label="Déplacer avant"
                        className="p-0.5 text-white/80 hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowLeft className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={index === galleryUrls.length - 1}
                        onClick={() => moveGalleryUrl(index, 1)}
                        title="Déplacer après"
                        aria-label="Déplacer après"
                        className="p-0.5 text-white/80 hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeGalleryUrl(imgUrl)}
                      title="Retirer cette photo"
                      className="p-1 text-white/80 hover:text-red-300 rounded-[1px] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Hybrid Video Section (YouTube / Vimeo / Reel Link or <= 25 MB Upload) */}
      <div className="p-4 bg-[#FAF8F5] border border-[#E6E0D6] rounded-[2px] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#1A1918] flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-[#A65E44]" />
              <span>Visite Vidéo (optionnel)</span>
            </span>
            <span className="text-[11px] text-[#6E6A63]">
              Collez un lien YouTube / Shorts / Vimeo / Instagram Reel ou uploadez une courte vidéo (≤ 25 Mo).
            </span>
          </div>

          <label className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-[#E6E0D6] hover:border-[#A65E44] rounded-[2px] text-xs font-medium cursor-pointer transition-colors">
            {uploadingVideo ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A65E44]" />
            ) : (
              <Upload className="w-3.5 h-3.5 text-[#A65E44]" />
            )}
            <span>{uploadingVideo ? 'Upload vidéo...' : 'Uploader MP4/MOV (≤ 25 Mo)'}</span>
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              onChange={handleVideoUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="url"
            placeholder="https://youtube.com/shorts/... ou lien vidéo MP4"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            className="flex-1 bg-white border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs rounded-[2px] focus:outline-none"
          />
          {videoUrl && (
            <button
              type="button"
              onClick={() => setVideoUrl('')}
              className="px-3 py-2 border border-[#E6E0D6] hover:border-red-300 text-xs text-[#6E6A63] hover:text-red-700 rounded-[2px] cursor-pointer"
            >
              Retirer
            </button>
          )}
        </div>

        {parsedVideo.kind !== 'none' && (
          <p className="text-[11px] text-emerald-800">
            {parsedVideo.kind === 'embed'
              ? `Lecteur ${parsedVideo.providerLabel} prêt pour la fiche publique.`
              : parsedVideo.kind === 'video'
                ? 'Vidéo directe prête pour lecture sur la fiche.'
                : 'Lien vidéo externe prêt pour affichage.'}
          </p>
        )}
      </div>

      {/* Descriptions + One-click FR -> EN AI Translate */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63] mb-1.5">
            Description FR
          </label>
          <textarea
            rows={4}
            placeholder="Décrivez les prestations architecturales, l'environnement, les volumes et la situation juridique..."
            value={descriptionFr}
            onChange={(e) => setDescriptionFr(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs leading-relaxed rounded-[2px] focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-[#6E6A63]">
              Description EN (optionnel — reprend FR si vide)
            </label>
            <button
              type="button"
              disabled={translatingEn}
              onClick={() => void handleTranslateToEnglish()}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FAF8F5] hover:bg-[#1A1918] hover:text-white border border-[#C5A880] rounded-[2px] text-[10px] uppercase tracking-[0.14em] font-semibold text-[#1A1918] transition-colors cursor-pointer disabled:opacity-60"
            >
              {translatingEn ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Languages className="w-3 h-3 text-[#A65E44]" />
              )}
              <span>{translatingEn ? 'Traduction...' : 'Traduire en EN'}</span>
            </button>
          </div>
          <textarea
            rows={4}
            placeholder="Optional English description for international buyers..."
            value={descriptionEn}
            onChange={(e) => setDescriptionEn(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs leading-relaxed rounded-[2px] focus:outline-none"
          />
        </div>
      </div>

      {activeError && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-[2px]">
          {activeError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#E6E0D6]">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 border border-[#E6E0D6] hover:border-[#1A1918] text-xs uppercase tracking-[0.16em] font-medium text-[#6E6A63] hover:text-[#1A1918] rounded-[2px] transition-colors cursor-pointer"
        >
          Annuler
        </button>

        <button
          type="submit"
          disabled={saving || uploadingCover || uploadingGallery || uploadingVideo}
          className="px-6 py-2.5 bg-[#1A1918] hover:bg-[#A65E44] disabled:opacity-60 text-white text-xs uppercase tracking-[0.16em] font-semibold rounded-[2px] transition-colors inline-flex items-center gap-2 cursor-pointer"
        >
          {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>{isEditing ? 'Enregistrer les modifications' : 'Publier sur le site'}</span>
        </button>
      </div>
    </form>
  );
}
