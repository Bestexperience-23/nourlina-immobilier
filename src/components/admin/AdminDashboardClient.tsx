'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  LeadStatus,
  LegalTitleStatus,
  Property,
  PropertyStatus,
  PropertyType,
  SellerLead,
} from '@/types/database';
import {
  AlertTriangle,
  Building2,
  Check,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';

type AuthState =
  | { status: 'loading' }
  | { status: 'signed_out'; error?: string }
  | { status: 'signed_in'; email: string };

type AdminTab = 'leads' | 'properties';

const LEAD_STATUS_META: Record<LeadStatus, { label: string; colorClass: string }> = {
  new: { label: 'Nouveau', colorClass: 'bg-[#A65E44]/10 text-[#A65E44] border-[#A65E44]/30' },
  contacted: { label: 'Contacté', colorClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  valued: { label: 'Estimation faite', colorClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  signed: { label: 'Mandat signé', colorClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  archived: { label: 'Archivé', colorClass: 'bg-stone-100 text-[#6E6A63] border-[#E6E0D6]' },
};

const TITLE_LABELS: Record<LegalTitleStatus, string> = {
  titre_foncier: 'Titre Foncier',
  requisition: 'Réquisition',
  melkia: 'Melkia',
};

const TYPE_LABELS: Record<PropertyType, string> = {
  villa: 'Villa',
  riad: 'Riad',
  apartment: 'Appartement',
  hotel: "Hôtel / Maison d'hôtes",
  land: 'Terrain',
  commercial: 'Commerce',
};

function normalizeWaPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 10) {
    return `212${digits.slice(1)}`;
  }
  return digits;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

async function compressToWebP(file: File, maxWidth = 1600): Promise<Blob> {
  const img = new Image();
  const objectUrl = URL.createObjectURL(file);

  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image invalide'));
      img.src = objectUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.round(img.width * scale);
    const height = Math.round(img.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.85)
    );
    if (!blob) throw new Error('WebP conversion failed');
    return blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function AdminDashboardClient() {
  const supabase = React.useMemo(() => createClient(), []);

  const [auth, setAuth] = useState<AuthState>({ status: 'loading' });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('leads');
  const [leads, setLeads] = useState<SellerLead[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');
  const [loadingData, setLoadingData] = useState(false);
  const [schemaNotice, setSchemaNotice] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  // Add property state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRefCode, setNewRefCode] = useState('');
  const [newTitleFr, setNewTitleFr] = useState('');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newType, setNewType] = useState<PropertyType>('villa');
  const [newNeighborhood, setNewNeighborhood] = useState('');
  const [newPriceMad, setNewPriceMad] = useState('');
  const [newAreaSqm, setNewAreaSqm] = useState('');
  const [newBedrooms, setNewBedrooms] = useState('0');
  const [newBathrooms, setNewBathrooms] = useState('0');
  const [newHasTitreFoncier, setNewHasTitreFoncier] = useState(true);
  const [newDescriptionFr, setNewDescriptionFr] = useState('');
  const [newCoverUrl, setNewCoverUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProperty, setSavingProperty] = useState(false);
  const [propertyError, setPropertyError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoadingData(true);
    setSchemaNotice(null);

    const [leadsRes, propsRes] = await Promise.all([
      supabase.from('seller_leads').select('*').order('created_at', { ascending: false }),
      supabase.from('properties').select('*').order('created_at', { ascending: false }),
    ]);

    if (leadsRes.error) {
      setSchemaNotice(
        `Table seller_leads non prête (${leadsRes.error.message}). Exécutez supabase/schema.sql dans Supabase -> SQL Editor.`
      );
    } else if (leadsRes.data) {
      const loaded = leadsRes.data as SellerLead[];
      setLeads(loaded);
      const drafts: Record<string, string> = {};
      loaded.forEach((l) => {
        drafts[l.id] = l.admin_notes || '';
      });
      setNoteDrafts(drafts);
    }

    if (!propsRes.error && propsRes.data) {
      setProperties(propsRes.data as Property[]);
    }

    setLoadingData(false);
  }, [supabase]);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data.session?.user?.email) {
        setAuth({ status: 'signed_in', email: data.session.user.email });
        void fetchData();
      } else {
        setAuth({ status: 'signed_out' });
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user?.email) {
        setAuth({ status: 'signed_in', email: session.user.email });
        void fetchData();
      } else {
        setAuth({ status: 'signed_out' });
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase, fetchData]);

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

  const updateLeadStatus = async (leadId: string, status: LeadStatus) => {
    const { error } = await supabase.from('seller_leads').update({ status }).eq('id', leadId);
    if (!error) {
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
    }
  };

  const saveLeadNotes = async (leadId: string) => {
    const admin_notes = noteDrafts[leadId] || '';
    const { error } = await supabase.from('seller_leads').update({ admin_notes }).eq('id', leadId);
    if (!error) {
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, admin_notes } : l)));
      setSavedNoticeId(leadId);
      setTimeout(() => setSavedNoticeId(null), 1800);
    }
  };

  const updatePropertyStatus = async (propId: string, status: PropertyStatus) => {
    const { error } = await supabase.from('properties').update({ status }).eq('id', propId);
    if (!error) {
      setProperties((prev) => prev.map((p) => (p.id === propId ? { ...p, status } : p)));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setPropertyError(null);

    try {
      const webpBlob = await compressToWebP(file);
      const fileName = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ''))}.webp`;
      const { error } = await supabase.storage
        .from('property-images')
        .upload(fileName, webpBlob, { contentType: 'image/webp', upsert: false });

      if (error) {
        setPropertyError(`Upload Storage échoué : ${error.message}`);
      } else {
        const { data } = supabase.storage.from('property-images').getPublicUrl(fileName);
        setNewCoverUrl(data.publicUrl);
      }
    } catch (err) {
      setPropertyError(err instanceof Error ? err.message : 'Erreur compression WebP');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCreateProperty = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingProperty(true);
    setPropertyError(null);

    const priceNum = Number(newPriceMad);
    const areaNum = Number(newAreaSqm) || 0;
    if (!newTitleFr.trim() || !newNeighborhood.trim() || !Number.isFinite(priceNum) || priceNum <= 0) {
      setPropertyError('Veuillez renseigner titre, quartier et prix valide.');
      setSavingProperty(false);
      return;
    }

    const cover = newCoverUrl.trim() || '/og-image.jpg';
    const refCode = newRefCode.trim().toUpperCase() || `NOUR-${String(properties.length + 8).padStart(2, '0')}`;
    const slug = `${slugify(newTitleFr)}-${Date.now().toString().slice(-4)}`;

    const { error } = await supabase.from('properties').insert({
      ref_code: refCode,
      slug,
      status: 'available',
      transaction_type: 'buy',
      property_type: newType,
      title_fr: newTitleFr.trim(),
      title_en: newTitleEn.trim() || newTitleFr.trim(),
      description_fr: newDescriptionFr.trim(),
      description_en: newDescriptionFr.trim(),
      neighborhood: newNeighborhood.trim(),
      price_mad: Math.round(priceNum),
      area_sqm: areaNum,
      bedrooms: Number(newBedrooms) || 0,
      bathrooms: Number(newBathrooms) || 0,
      has_titre_foncier: newHasTitreFoncier,
      features: [],
      cover_image: cover,
      gallery_images: [cover],
      seo_alt_fr: `${newTitleFr.trim()} - Nourlina Immobilier Marrakech`,
      seo_alt_en: `${newTitleEn.trim() || newTitleFr.trim()} - Nourlina Real Estate Marrakech`,
      is_featured: true,
      agent_name: 'Meriem',
    });

    setSavingProperty(false);
    if (error) {
      setPropertyError(error.message);
      return;
    }

    setNewRefCode('');
    setNewTitleFr('');
    setNewTitleEn('');
    setNewNeighborhood('');
    setNewPriceMad('');
    setNewAreaSqm('');
    setNewDescriptionFr('');
    setNewCoverUrl('');
    setShowAddForm(false);
    await fetchData();
  };

  if (auth.status === 'loading') {
    return (
      <div className="py-24 flex items-center justify-center text-sm text-[#6E6A63] gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-[#A65E44]" />
        <span>Vérification de session...</span>
      </div>
    );
  }

  if (auth.status === 'signed_out') {
    return (
      <div className="max-w-md mx-auto mt-10 bg-white border border-[#E6E0D6] rounded-[2px] p-8 shadow-xs">
        <div className="w-11 h-11 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-5">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="font-serif text-2xl font-medium text-[#1A1918]">
          Connexion Espace Agence
        </h1>
        <p className="mt-1.5 text-xs text-[#6E6A63] font-light">
          Accès réservé à Meriem &amp; l’équipe Nourlina Immobilier via Supabase Auth.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-1.5">
              Email Agence
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Contact@nourlina-immobilier.com"
              className="w-full bg-[#FAF8F5] border border-[#E6E0D6] focus:border-[#A65E44] rounded-[2px] px-3.5 py-2.5 text-sm focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1918] mb-1.5">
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

  const filteredLeads =
    statusFilter === 'all' ? leads : leads.filter((l) => l.status === statusFilter);
  const newCount = leads.filter((l) => l.status === 'new').length;
  const offMarketCount = leads.filter((l) => l.privacy_mode === 'off_market').length;
  const signedCount = leads.filter((l) => l.status === 'signed').length;

  return (
    <div className="space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E0D6] pb-6">
        <div>
          <span className="text-[10px] uppercase tracking-[0.24em] text-[#A65E44] font-semibold block">
            Tableau de Bord Privé
          </span>
          <h1 className="font-serif text-3xl text-[#1A1918] font-medium">
            Mandats Vendeurs &amp; Catalogue
          </h1>
          <p className="text-xs text-[#6E6A63] mt-1">Connectée en tant que {auth.email}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void fetchData()}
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

      {schemaNotice && (
        <div className="p-4 bg-amber-50 border border-amber-300 rounded-[2px] flex items-start gap-3 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <div>
            <p className="font-semibold">Configuration Supabase SQL requise</p>
            <p className="mt-1">{schemaNotice}</p>
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-5">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6A63]">Total Demandes</span>
          <p className="font-serif text-3xl font-medium text-[#1A1918] tabular-nums mt-1">{leads.length}</p>
        </div>
        <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-5">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#A65E44]">À traiter (Nouveaux)</span>
          <p className="font-serif text-3xl font-medium text-[#A65E44] tabular-nums mt-1">{newCount}</p>
        </div>
        <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-5">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6A63]">Confidentiels (Off-Market)</span>
          <p className="font-serif text-3xl font-medium text-[#1A1918] tabular-nums mt-1">{offMarketCount}</p>
        </div>
        <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-5">
          <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E6A63]">Mandats Signés</span>
          <p className="font-serif text-3xl font-medium text-emerald-700 tabular-nums mt-1">{signedCount}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E6E0D6]">
        <button
          type="button"
          onClick={() => setActiveTab('leads')}
          className={`inline-flex items-center gap-2 px-5 py-3 text-xs uppercase tracking-[0.16em] font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'leads'
              ? 'border-[#A65E44] text-[#A65E44]'
              : 'border-transparent text-[#6E6A63] hover:text-[#1A1918]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Demandes Vendeurs ({leads.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('properties')}
          className={`inline-flex items-center gap-2 px-5 py-3 text-xs uppercase tracking-[0.16em] font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'properties'
              ? 'border-[#A65E44] text-[#A65E44]'
              : 'border-transparent text-[#6E6A63] hover:text-[#1A1918]'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Catalogue Supabase ({properties.length})</span>
        </button>
      </div>

      {/* TAB 1: SELLER LEADS */}
      {activeTab === 'leads' && (
        <div className="space-y-6">
          {/* Status Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'new', 'contacted', 'valued', 'signed', 'archived'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] rounded-[2px] border transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#1A1918] text-white border-[#1A1918]'
                    : 'bg-white text-[#6E6A63] border-[#E6E0D6] hover:border-[#1A1918]'
                }`}
              >
                {st === 'all' ? 'Tous' : LEAD_STATUS_META[st].label}
              </button>
            ))}
          </div>

          {filteredLeads.length === 0 ? (
            <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-12 text-center text-sm text-[#6E6A63]">
              Aucune demande vendeur enregistrée dans cette catégorie pour le moment.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredLeads.map((lead) => {
                const statusInfo = LEAD_STATUS_META[lead.status] || LEAD_STATUS_META.new;
                const waUrl = `https://wa.me/${normalizeWaPhone(lead.phone)}?text=${encodeURIComponent(
                  `Bonjour ${lead.owner_name}, ici Meriem de Nourlina Immobilier Marrakech suite à votre demande pour votre ${TYPE_LABELS[lead.property_type]} (${lead.neighborhood}).`
                )}`;

                return (
                  <div
                    key={lead.id}
                    className="bg-white border border-[#E6E0D6] rounded-[2px] p-6 space-y-4"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E6E0D6]/70 pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className={`px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] font-semibold border rounded-[2px] ${statusInfo.colorClass}`}>
                            {statusInfo.label}
                          </span>
                          <span className="px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] font-semibold bg-[#FAF8F5] border border-[#E6E0D6] text-[#1A1918] rounded-[2px] inline-flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-[#A65E44]" />
                            {TITLE_LABELS[lead.title_status]}
                          </span>
                          {lead.privacy_mode === 'off_market' && (
                            <span className="px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] font-semibold bg-[#141414] text-[#C5A880] rounded-[2px] inline-flex items-center gap-1">
                              <EyeOff className="w-3 h-3" />
                              Off-Market
                            </span>
                          )}
                          <span className="text-[11px] text-[#6E6A63]">
                            {new Date(lead.created_at).toLocaleDateString('fr-FR', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        <h3 className="font-serif text-xl font-medium text-[#1A1918]">
                          {lead.owner_name} — {TYPE_LABELS[lead.property_type]} à {lead.neighborhood}
                        </h3>
                        <p className="text-xs text-[#6E6A63] mt-1">
                          {lead.area_sqm ? `${lead.area_sqm.toLocaleString('fr-FR')} m² • ` : ''}
                          {lead.asking_price_mad
                            ? `Prix souhaité : ${lead.asking_price_mad.toLocaleString('fr-FR')} MAD`
                            : 'Demande d’estimation par Meriem'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#25D366] hover:bg-[#20ba59] text-white text-[11px] uppercase tracking-[0.14em] font-semibold rounded-[2px]"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                        <a
                          href={`tel:${lead.phone}`}
                          className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E6E0D6] hover:border-[#1A1918] text-xs text-[#1A1918] rounded-[2px]"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>{lead.phone}</span>
                        </a>
                        {lead.email && (
                          <a
                            href={`mailto:${lead.email}`}
                            className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#E6E0D6] hover:border-[#1A1918] text-xs text-[#1A1918] rounded-[2px]"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Email</span>
                          </a>
                        )}
                      </div>
                    </div>

                    {lead.notes && (
                      <p className="text-xs text-[#6E6A63] bg-[#FAF8F5] border border-[#E6E0D6]/70 p-3 rounded-[2px]">
                        <strong className="text-[#1A1918]">Message propriétaire :</strong> {lead.notes}
                      </p>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                      <div className="md:col-span-3">
                        <label className="block text-[10px] uppercase tracking-[0.16em] text-[#6E6A63] font-semibold mb-1">
                          Avancement dossier
                        </label>
                        <select
                          value={lead.status}
                          onChange={(e) => void updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                          className="w-full bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs rounded-[2px] focus:outline-none focus:border-[#A65E44]"
                        >
                          {(Object.keys(LEAD_STATUS_META) as LeadStatus[]).map((key) => (
                            <option key={key} value={key}>
                              {LEAD_STATUS_META[key].label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-7">
                        <label className="block text-[10px] uppercase tracking-[0.16em] text-[#6E6A63] font-semibold mb-1">
                          Notes internes Meriem
                        </label>
                        <input
                          type="text"
                          value={noteDrafts[lead.id] ?? ''}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [lead.id]: e.target.value }))
                          }
                          placeholder="RDV visite, estimation retenue, documents reçus..."
                          className="w-full bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs rounded-[2px] focus:outline-none focus:border-[#A65E44]"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <button
                          type="button"
                          onClick={() => void saveLeadNotes(lead.id)}
                          className="w-full py-2 px-3 bg-[#1A1918] hover:bg-[#A65E44] text-white text-[11px] uppercase tracking-[0.14em] font-semibold rounded-[2px] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {savedNoticeId === lead.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Enregistré</span>
                            </>
                          ) : (
                            <span>Sauvegarder</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PROPERTIES */}
      {activeTab === 'properties' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#6E6A63]">
              Biens stockés dans Supabase (table <code className="text-[#1A1918]">properties</code>)
            </p>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#A65E44] hover:bg-[#8C4D36] text-white text-xs uppercase tracking-[0.16em] font-semibold rounded-[2px] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{showAddForm ? 'Fermer' : 'Ajouter un bien'}</span>
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateProperty}
              className="bg-white border border-[#E6E0D6] rounded-[2px] p-6 space-y-4"
            >
              <h3 className="font-serif text-xl font-medium text-[#1A1918]">
                Nouveau bien dans Supabase
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Référence (ex. NOUR-08)"
                  value={newRefCode}
                  onChange={(e) => setNewRefCode(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs rounded-[2px]"
                />
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as PropertyType)}
                  className="bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs rounded-[2px]"
                >
                  {(Object.keys(TYPE_LABELS) as PropertyType[]).map((t) => (
                    <option key={t} value={t}>
                      {TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Quartier (Guéliz, Chrifia...)"
                  value={newNeighborhood}
                  onChange={(e) => setNewNeighborhood(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs rounded-[2px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Titre FR *"
                  value={newTitleFr}
                  onChange={(e) => setNewTitleFr(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs rounded-[2px]"
                />
                <input
                  type="text"
                  placeholder="Titre EN (optionnel)"
                  value={newTitleEn}
                  onChange={(e) => setNewTitleEn(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs rounded-[2px]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <input
                  type="number"
                  required
                  placeholder="Prix MAD *"
                  value={newPriceMad}
                  onChange={(e) => setNewPriceMad(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs rounded-[2px]"
                />
                <input
                  type="number"
                  placeholder="Surface m²"
                  value={newAreaSqm}
                  onChange={(e) => setNewAreaSqm(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs rounded-[2px]"
                />
                <input
                  type="number"
                  placeholder="Chambres"
                  value={newBedrooms}
                  onChange={(e) => setNewBedrooms(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs rounded-[2px]"
                />
                <input
                  type="number"
                  placeholder="Salles de bains"
                  value={newBathrooms}
                  onChange={(e) => setNewBathrooms(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs rounded-[2px]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newHasTitreFoncier}
                    onChange={(e) => setNewHasTitreFoncier(e.target.checked)}
                    className="accent-[#A65E44]"
                  />
                  <span>Titre Foncier</span>
                </label>

                <label className="inline-flex items-center gap-2 px-3 py-2 bg-[#FAF8F5] border border-[#E6E0D6] rounded-[2px] text-xs cursor-pointer hover:border-[#A65E44]">
                  <Upload className="w-3.5 h-3.5 text-[#A65E44]" />
                  <span>{uploadingImage ? 'Compression WebP...' : 'Uploader photo principale (WebP auto)'}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>

                {newCoverUrl && (
                  <span className="text-[11px] text-emerald-700 truncate max-w-xs">
                    Image prête : {newCoverUrl}
                  </span>
                )}
              </div>

              <textarea
                rows={3}
                placeholder="Description FR..."
                value={newDescriptionFr}
                onChange={(e) => setNewDescriptionFr(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs rounded-[2px]"
              />

              {propertyError && <p className="text-xs text-red-700">{propertyError}</p>}

              <button
                type="submit"
                disabled={savingProperty}
                className="px-6 py-2.5 bg-[#1A1918] hover:bg-[#A65E44] text-white text-xs uppercase tracking-[0.16em] font-semibold rounded-[2px] cursor-pointer"
              >
                {savingProperty ? 'Enregistrement...' : 'Enregistrer le bien'}
              </button>
            </form>
          )}

          {properties.length === 0 ? (
            <div className="bg-white border border-[#E6E0D6] rounded-[2px] p-10 text-center text-xs text-[#6E6A63]">
              Aucun bien enregistré dans la table Supabase <code className="text-[#1A1918]">properties</code> pour le moment (les 7 biens actuels du site proviennent des données vérifiées locales).
            </div>
          ) : (
            <div className="space-y-3">
              {properties.map((prop) => (
                <div
                  key={prop.id}
                  className="bg-white border border-[#E6E0D6] rounded-[2px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#A65E44] font-semibold">
                      {prop.ref_code} • {prop.neighborhood}
                    </span>
                    <h4 className="font-serif text-lg font-medium text-[#1A1918]">{prop.title_fr}</h4>
                    <span className="text-xs text-[#6E6A63] tabular-nums">
                      {prop.price_mad.toLocaleString('fr-FR')} MAD
                    </span>
                  </div>

                  <select
                    value={prop.status}
                    onChange={(e) => void updatePropertyStatus(prop.id, e.target.value as PropertyStatus)}
                    className="bg-[#FAF8F5] border border-[#E6E0D6] px-3 py-2 text-xs rounded-[2px]"
                  >
                    <option value="available">Disponible</option>
                    <option value="reserved">Réservé</option>
                    <option value="sold">Vendu par Nourlina</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
