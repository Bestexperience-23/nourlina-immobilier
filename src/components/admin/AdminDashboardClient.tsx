'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { ConciergeServiceStatus } from '@/lib/conciergeStatus';
import type { Property, PropertyStatus } from '@/types/database';
import {
  PROPERTY_TYPE_LABELS,
  PropertyFormPanel,
  type PropertyFormSubmission,
  TRANSACTION_LABELS,
} from './PropertyFormPanel';
import { ServiceStatusCard } from './ServiceStatusCard';
import {
  AlertTriangle,
  Building2,
  Check,
  ExternalLink,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';

type AuthState =
  | { status: 'loading' }
  | { status: 'signed_out'; error?: string }
  | { status: 'signed_in'; email: string };

type StatusFilter = 'all' | 'available' | 'unavailable';

interface CatalogItem {
  property: Property;
  isBaseline: boolean;
  hasRemoteOverride: boolean;
}

const STATUS_BADGE_META: Record<PropertyStatus, { label: string; className: string }> = {
  available: {
    label: 'Disponible',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  reserved: {
    label: 'Réservé',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  sold: {
    label: 'Vendu par Nourlina',
    className: 'bg-[#A65E44]/10 text-[#A65E44] border-[#A65E44]/30',
  },
};

function computeNextRefCode(items: CatalogItem[]): string {
  let maxNum = 7;
  for (const item of items) {
    const match = item.property.ref_code.toUpperCase().match(/^NOUR-(\d+)$/);
    if (match) {
      const parsed = Number(match[1]);
      if (Number.isFinite(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `NOUR-${String(maxNum + 1).padStart(2, '0')}`;
}

function buildPublicShareUrl(slug: string): string {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://nourlina-immobilier.ma').replace(
    /\/+$/,
    ''
  );
  return `${baseUrl}/biens/${slug}`;
}

function buildPropertyDbFields(source: Property | PropertyFormSubmission, statusOverride?: PropertyStatus) {
  return {
    status: statusOverride ?? source.status,
    transaction_type: source.transaction_type,
    property_type: source.property_type,
    title_fr: source.title_fr,
    title_en: source.title_en,
    description_fr: source.description_fr,
    description_en: source.description_en,
    neighborhood: source.neighborhood,
    price_mad: source.price_mad,
    area_sqm: source.area_sqm,
    bedrooms: source.bedrooms,
    bathrooms: source.bathrooms,
    has_titre_foncier: source.has_titre_foncier,
    rental_yield_estimate: source.rental_yield_estimate ?? null,
    features: source.features,
    cover_image: source.cover_image,
    gallery_images: source.gallery_images,
    seo_alt_fr: source.seo_alt_fr,
    seo_alt_en: source.seo_alt_en,
    is_featured: source.is_featured,
  };
}

export function AdminDashboardClient({
  baselineProperties,
  serviceStatus,
}: {
  baselineProperties: Property[];
  serviceStatus: ConciergeServiceStatus;
}) {
  const supabase = useMemo(() => createClient(), []);

  const [auth, setAuth] = useState<AuthState>({ status: 'loading' });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [remoteProperties, setRemoteProperties] = useState<Property[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [schemaNotice, setSchemaNotice] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [savingProperty, setSavingProperty] = useState(false);
  const [propertyError, setPropertyError] = useState<string | null>(null);
  const [updatingStatusRef, setUpdatingStatusRef] = useState<string | null>(null);
  const [confirmDeleteRef, setConfirmDeleteRef] = useState<string | null>(null);
  const [deletingRef, setDeletingRef] = useState<string | null>(null);

  const loadProperties = useCallback(async () => {
    setLoadingData(true);
    setSchemaNotice(null);

    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setSchemaNotice(
        `Table properties non prête (${error.message}). Vérifiez supabase/schema.sql dans Supabase -> SQL Editor.`
      );
    } else if (data) {
      setRemoteProperties(data as Property[]);
    }

    setLoadingData(false);
  }, [supabase]);

  const revalidatePublicSite = useCallback(
    async (slug?: string) => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (session?.access_token) {
          headers.Authorization = `Bearer ${session.access_token}`;
        }

        const res = await fetch('/api/revalidate', {
          method: 'POST',
          headers,
          body: JSON.stringify({ slug }),
        });

        if (res.ok) {
          setSyncNotice('Catalogue public, sitemap et Concierge IA synchronisés.');
          window.setTimeout(() => setSyncNotice(null), 3500);
        }
      } catch {
        // ISR (60s) will still refresh automatically even if on-demand trigger fails
      }
    },
    [supabase]
  );

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data.session?.user?.email) {
        setAuth({ status: 'signed_in', email: data.session.user.email });
        void loadProperties();
      } else {
        setAuth({ status: 'signed_out' });
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user?.email) {
        setAuth({ status: 'signed_in', email: session.user.email });
        void loadProperties();
      } else {
        setAuth({ status: 'signed_out' });
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase, loadProperties]);

  const catalogItems = useMemo<CatalogItem[]>(() => {
    const baselineByRef = new Map<string, Property>();
    for (const prop of baselineProperties) {
      baselineByRef.set(prop.ref_code.toUpperCase(), prop);
    }

    const remoteByRef = new Map<string, Property>();
    const brandNewRemote: Property[] = [];
    for (const prop of remoteProperties) {
      const refKey = prop.ref_code.toUpperCase();
      remoteByRef.set(refKey, prop);
      if (!baselineByRef.has(refKey)) {
        brandNewRemote.push(prop);
      }
    }

    const result: CatalogItem[] = [];

    for (const remote of brandNewRemote) {
      result.push({
        property: remote,
        isBaseline: false,
        hasRemoteOverride: true,
      });
    }

    for (const base of baselineProperties) {
      const refKey = base.ref_code.toUpperCase();
      const override = remoteByRef.get(refKey);
      result.push({
        property: override ?? base,
        isBaseline: true,
        hasRemoteOverride: Boolean(override),
      });
    }

    return result;
  }, [baselineProperties, remoteProperties]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return catalogItems.filter(({ property }) => {
      if (statusFilter === 'available' && property.status !== 'available') {
        return false;
      }
      if (statusFilter === 'unavailable' && property.status === 'available') {
        return false;
      }
      if (!query) return true;
      return (
        property.ref_code.toLowerCase().includes(query) ||
        property.title_fr.toLowerCase().includes(query) ||
        property.neighborhood.toLowerCase().includes(query)
      );
    });
  }, [catalogItems, searchQuery, statusFilter]);

  const availableCount = catalogItems.filter((item) => item.property.status === 'available').length;
  const unavailableCount = catalogItems.length - availableCount;
  const suggestedRefCode = useMemo(() => computeNextRefCode(catalogItems), [catalogItems]);
  const existingRefs = useMemo(
    () => catalogItems.map((item) => item.property.ref_code),
    [catalogItems]
  );
  const existingSlugs = useMemo(
    () => catalogItems.map((item) => item.property.slug),
    [catalogItems]
  );

  useEffect(() => {
    if (!editorOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !savingProperty) {
        setEditorOpen(false);
        setEditingItem(null);
        setPropertyError(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editorOpen, savingProperty]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSigningIn(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });
    setSigningIn(false);
    if (error) {
      setAuth({ status: 'signed_out', error: 'Email ou mot de passe incorrect.' });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const openCreateForm = () => {
    setPropertyError(null);
    setEditingItem(null);
    setEditorOpen(true);
  };

  const openEditForm = (item: CatalogItem) => {
    setPropertyError(null);
    setEditingItem(item);
    setEditorOpen(true);
  };

  const handleFormSubmit = async (payload: PropertyFormSubmission) => {
    setSavingProperty(true);
    setPropertyError(null);
    const mutableFields = buildPropertyDbFields(payload);

    if (editingItem?.hasRemoteOverride) {
      const { error } = await supabase
        .from('properties')
        .update(mutableFields)
        .eq('id', editingItem.property.id);

      setSavingProperty(false);
      if (error) {
        setPropertyError(`Mise à jour échouée : ${error.message}`);
        return;
      }
    } else if (editingItem) {
      const { error } = await supabase.from('properties').upsert(
        {
          ref_code: payload.ref_code,
          slug: payload.slug,
          agent_name: payload.agent_name,
          ...mutableFields,
        },
        { onConflict: 'ref_code' }
      );

      setSavingProperty(false);
      if (error) {
        setPropertyError(`Enregistrement échoué : ${error.message}`);
        return;
      }
    } else {
      const { error } = await supabase.from('properties').insert({
        ref_code: payload.ref_code,
        slug: payload.slug,
        agent_name: payload.agent_name,
        ...mutableFields,
      });

      setSavingProperty(false);
      if (error) {
        setPropertyError(`Enregistrement échoué : ${error.message}`);
        return;
      }
    }

    setEditorOpen(false);
    setEditingItem(null);
    await loadProperties();
    await revalidatePublicSite(payload.slug);
  };

  const handleStatusChange = async (item: CatalogItem, nextStatus: PropertyStatus) => {
    if (item.property.status === nextStatus) return;

    const refKey = item.property.ref_code;
    setUpdatingStatusRef(refKey);
    setPropertyError(null);

    if (item.hasRemoteOverride) {
      const { error } = await supabase
        .from('properties')
        .update({ status: nextStatus })
        .eq('id', item.property.id);

      if (error) {
        setSchemaNotice(`Changement de statut impossible : ${error.message}`);
        setUpdatingStatusRef(null);
        return;
      }
    } else {
      const p = item.property;
      const { error } = await supabase.from('properties').upsert(
        {
          ref_code: p.ref_code,
          slug: p.slug,
          agent_name: p.agent_name || 'Meriem',
          ...buildPropertyDbFields(p, nextStatus),
        },
        { onConflict: 'ref_code' }
      );

      if (error) {
        setSchemaNotice(`Changement de statut impossible : ${error.message}`);
        setUpdatingStatusRef(null);
        return;
      }
    }

    setUpdatingStatusRef(null);
    await loadProperties();
    await revalidatePublicSite(item.property.slug);
  };

  const handleDeleteOrReset = async (item: CatalogItem) => {
    if (!item.hasRemoteOverride) return;

    const refKey = item.property.ref_code;
    setDeletingRef(refKey);
    const { error } = await supabase.from('properties').delete().eq('id', item.property.id);
    setDeletingRef(null);
    setConfirmDeleteRef(null);

    if (error) {
      setSchemaNotice(`Suppression impossible : ${error.message}`);
      return;
    }

    await loadProperties();
    await revalidatePublicSite(item.property.slug);
  };

  if (auth.status === 'loading') {
    return (
      <div className="py-20 flex items-center justify-center gap-3 text-sm text-[#6E6A63]">
        <Loader2 className="w-5 h-5 animate-spin text-[#A65E44]" />
        <span>Vérification de votre session agence...</span>
      </div>
    );
  }

  if (auth.status === 'signed_out') {
    return (
      <div className="max-w-md mx-auto bg-white border border-[#E6E0D6] rounded-[2px] p-8 shadow-xs mt-10">
        <div className="w-11 h-11 rounded-[2px] bg-[#FAF8F5] border border-[#C5A880] flex items-center justify-center text-[#A65E44] mb-5">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="font-serif text-2xl font-medium text-[#1A1918]">
          Connexion Espace Vitrine
        </h1>
        <p className="mt-1.5 text-xs text-[#6E6A63] font-light">
          Accès réservé à Meriem &amp; l’équipe Nourlina Immobilier.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-1.5"
            >
              Email Agence
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="contact@nourlina-immobilier.ma"
              className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] rounded-[2px] px-3.5 py-2.5 text-sm focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-1.5"
            >
              Mot de passe
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] rounded-[2px] px-3.5 py-2.5 text-sm focus:outline-none"
            />
          </div>

          {auth.error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5 rounded-[2px]">
              {auth.error}
            </p>
          )}

          <button
            type="submit"
            disabled={signingIn}
            className="w-full py-3 bg-[#1A1918] hover:bg-[#A65E44] text-white text-xs uppercase tracking-[0.18em] font-semibold rounded-[2px] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Se connecter</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E0D6] pb-6">
        <div>
          <span className="text-[10px] uppercase tracking-[0.24em] text-[#A65E44] font-semibold block">
            Espace Privé • Meriem
          </span>
          <h1 className="font-serif text-3xl text-[#1A1918] font-medium">
            Catalogue &amp; Vitrine
          </h1>
          <p className="text-xs text-[#6E6A63] mt-1">Connectée en tant que {auth.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#A65E44] hover:bg-[#8C4D36] text-white text-xs uppercase tracking-[0.16em] font-semibold rounded-[2px] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter un bien</span>
          </button>

          <button
            type="button"
            onClick={() => void loadProperties()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#E6E0D6] hover:border-[#1A1918] text-xs uppercase tracking-[0.14em] rounded-[2px] transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Actualiser</span>
          </button>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#E6E0D6] hover:border-red-400 text-xs uppercase tracking-[0.14em] text-[#6E6A63] hover:text-red-700 rounded-[2px] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </div>

      {/* Privacy Guarantee Notice */}
      <div className="p-4 bg-white border border-[#C5A880]/70 rounded-[2px] flex items-start gap-3 text-xs text-[#1A1918]">
        <ShieldCheck className="w-4 h-4 text-[#A65E44] shrink-0 mt-0.5" />
        <p className="leading-relaxed text-[#6E6A63]">
          <strong className="text-[#1A1918] font-medium">Confidentialité totale :</strong>{' '}
          les demandes de propriétaires (<code className="text-[#1A1918]">/vendre</code>) vous sont
          transmises directement sur votre WhatsApp / email et ne sont jamais conservées ici. Cet
          espace gère uniquement les annonces publiques de votre vitrine.
        </p>
      </div>

      {schemaNotice && (
        <div className="p-4 bg-amber-50 border border-amber-300 rounded-[2px] flex items-start gap-3 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <div>
            <p className="font-semibold">Avertissement catalogue Supabase</p>
            <p className="mt-1">{schemaNotice}</p>
          </div>
        </div>
      )}

      {syncNotice && (
        <div
          role="status"
          className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-[2px] flex items-center gap-2.5 text-xs text-emerald-900"
        >
          <Check className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{syncNotice}</span>
        </div>
      )}

      {/* Storefront Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-5">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6A63]">
            Biens en vitrine
          </span>
          <p className="font-serif text-3xl font-medium text-[#1A1918] tabular-nums mt-1">
            {catalogItems.length}
          </p>
        </div>
        <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-5">
          <span className="text-[10px] uppercase tracking-[0.18em] text-emerald-800">
            Disponibles
          </span>
          <p className="font-serif text-3xl font-medium text-emerald-700 tabular-nums mt-1">
            {availableCount}
          </p>
        </div>
        <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-5">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#A65E44]">
            Réservés ou Vendus
          </span>
          <p className="font-serif text-3xl font-medium text-[#A65E44] tabular-nums mt-1">
            {unavailableCount}
          </p>
        </div>
      </div>

      {/* Create / Edit Property Modal */}
      {editorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingItem ? `Modifier ${editingItem.property.ref_code}` : 'Ajouter un bien'}
          className="fixed inset-0 z-50 bg-[#141414]/65 backdrop-blur-xs overflow-y-auto p-3 sm:p-6 md:p-10"
          onClick={(e) => {
            if (e.target === e.currentTarget && !savingProperty) {
              setEditorOpen(false);
              setEditingItem(null);
              setPropertyError(null);
            }
          }}
        >
          <div className="max-w-4xl mx-auto my-2 sm:my-6">
            <PropertyFormPanel
              key={editingItem?.property.ref_code || 'new-property'}
              supabase={supabase}
              initialProperty={editingItem?.property ?? null}
              isBaselineOverride={Boolean(
                editingItem?.isBaseline && !editingItem?.hasRemoteOverride
              )}
              suggestedRefCode={suggestedRefCode}
              existingRefs={existingRefs}
              existingSlugs={existingSlugs}
              saving={savingProperty}
              errorMessage={propertyError}
              onCancel={() => {
                setEditorOpen(false);
                setEditingItem(null);
                setPropertyError(null);
              }}
              onSubmit={handleFormSubmit}
            />
          </div>
        </div>
      )}

      {/* Search & Status Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E0D6] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'all', label: `Toutes les annonces (${catalogItems.length})` },
              { key: 'available', label: `Disponibles (${availableCount})` },
              { key: 'unavailable', label: `Réservées / Vendues (${unavailableCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] rounded-[2px] border transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? 'bg-[#1A1918] text-white border-[#1A1918]'
                  : 'bg-white text-[#6E6A63] border-[#E6E0D6] hover:border-[#1A1918]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-[#6E6A63] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Référence, titre ou quartier..."
            className="w-full bg-white border border-[#E6E0D6] focus:border-[#A65E44] rounded-[2px] pl-9 pr-3 py-2 text-xs text-[#1A1918] focus:outline-none"
          />
        </div>
      </div>

      {/* Properties List */}
      {filteredItems.length === 0 ? (
        <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-12 text-center space-y-3">
          <Building2 className="w-7 h-7 text-[#C5A880] mx-auto" />
          <p className="font-serif text-xl text-[#1A1918]">
            Aucune propriété ne correspond à ce filtre.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const prop = item.property;
            const statusMeta = STATUS_BADGE_META[prop.status];
            const shareUrl = buildPublicShareUrl(prop.slug);
            const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
              `${prop.title_fr} (${prop.ref_code}) — ${prop.price_mad.toLocaleString('fr-FR')} MAD\n${shareUrl}`
            )}`;
            const isUpdatingStatus = updatingStatusRef === prop.ref_code;
            const isConfirmingDelete = confirmDeleteRef === prop.ref_code;
            const isDeleting = deletingRef === prop.ref_code;

            return (
              <div
                key={prop.ref_code}
                className="bg-white border border-[#E6E0D6] rounded-[2px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="relative w-24 h-20 sm:w-32 sm:h-24 shrink-0 rounded-[2px] overflow-hidden bg-[#FAF8F5] border border-[#E6E0D6]">
                    <Image
                      src={prop.cover_image || '/og-image.jpg'}
                      alt={prop.title_fr}
                      fill
                      unoptimized
                      sizes="128px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 bg-[#1A1918] text-white text-[10px] uppercase tracking-[0.16em] font-semibold rounded-[1px]">
                        {prop.ref_code}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] font-semibold border rounded-[1px] ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span className="text-[11px] text-[#6E6A63]">
                        {PROPERTY_TYPE_LABELS[prop.property_type]} •{' '}
                        {TRANSACTION_LABELS[prop.transaction_type]}
                      </span>
                      {item.isBaseline && !item.hasRemoteOverride && (
                        <span className="text-[10px] text-[#6E6A63] bg-[#FAF8F5] border border-[#E6E0D6] px-2 py-0.5 rounded-[1px]">
                          Catalogue initial
                        </span>
                      )}
                    </div>

                    <h2 className="font-serif text-lg sm:text-xl font-medium text-[#1A1918] leading-snug">
                      {prop.title_fr}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E6A63]">
                      <span className="font-medium text-[#1A1918] tabular-nums">
                        {prop.price_mad.toLocaleString('fr-FR')} MAD
                      </span>
                      <span>{prop.neighborhood}</span>
                      {prop.area_sqm > 0 && (
                        <span className="tabular-nums">{prop.area_sqm.toLocaleString('fr-FR')} m²</span>
                      )}
                      {prop.bedrooms > 0 && (
                        <span className="tabular-nums">{prop.bedrooms} ch.</span>
                      )}
                      <span className="tabular-nums">
                        {prop.gallery_images?.length || 1} photo
                        {(prop.gallery_images?.length || 1) > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions & Quick Status */}
                <div className="flex flex-wrap items-center gap-2.5 lg:justify-end shrink-0 border-t lg:border-t-0 border-[#E6E0D6] pt-3 lg:pt-0">
                  <select
                    aria-label={`Statut de ${prop.ref_code}`}
                    disabled={isUpdatingStatus}
                    value={prop.status}
                    onChange={(e) =>
                      void handleStatusChange(item, e.target.value as PropertyStatus)
                    }
                    className="bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] px-3 py-2 text-xs font-medium rounded-[2px] text-[#1A1918] focus:outline-none cursor-pointer"
                  >
                    <option value="available">Disponible</option>
                    <option value="reserved">Réservé</option>
                    <option value="sold">Vendu par Nourlina</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#FAF8F5] hover:bg-[#1A1918] hover:text-white border border-[#E6E0D6] text-xs font-medium text-[#1A1918] rounded-[2px] transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Modifier</span>
                  </button>

                  <Link
                    href={`/biens/${prop.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 px-3 py-2 bg-white hover:border-[#A65E44] border border-[#E6E0D6] text-xs text-[#1A1918] rounded-[2px] transition-colors"
                    title="Ouvrir la fiche publique"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#A65E44]" />
                    <span>Voir</span>
                  </Link>

                  <a
                    href={whatsappShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-2 bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/40 text-xs text-[#146c35] font-medium rounded-[2px] transition-colors"
                    title="Partager sur WhatsApp"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                    <span className="hidden sm:inline">Partager</span>
                  </a>

                  {item.hasRemoteOverride &&
                    (isConfirmingDelete ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => void handleDeleteOrReset(item)}
                          className="px-2.5 py-2 bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold rounded-[2px] cursor-pointer"
                        >
                          {isDeleting
                            ? '...'
                            : item.isBaseline
                              ? 'Rétablir'
                              : 'Confirmer'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteRef(null)}
                          className="px-2.5 py-2 border border-[#E6E0D6] text-[11px] text-[#6E6A63] rounded-[2px] cursor-pointer"
                        >
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteRef(prop.ref_code)}
                        title={
                          item.isBaseline
                            ? "Rétablir l'annonce initiale"
                            : 'Supprimer cette annonce'
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-2 border border-[#E6E0D6] hover:border-red-300 text-xs text-[#6E6A63] hover:text-red-700 rounded-[2px] transition-colors cursor-pointer"
                      >
                        {item.isBaseline ? (
                          <RotateCcw className="w-3.5 h-3.5" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Discrete Service & Concierge Period Status */}
      <ServiceStatusCard status={serviceStatus} />
    </div>
  );
}
