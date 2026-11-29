import React from 'react';
import { Header } from '@/components/layout/Header';
import { Hero } from '@/components/home/Hero';
import { PropertyShowcase } from '@/components/home/PropertyShowcase';
import Link from 'next/link';
import { ShieldCheck, Award, KeyRound, Users, ArrowUpRight, MessageCircle, Phone, CheckCircle2 } from 'lucide-react';

export default function HomePage() {
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '212700171306';
  const whatsappDirect = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Bonjour Meriem, je souhaite échanger au sujet de vos biens de prestige à Marrakech.'
  )}`;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1918] flex flex-col">
      {/* Editorial Sticky Header */}
      <Header />

      {/* Main Content */}
      <main className="flex-1">
        {/* Full-Bleed Luxury Hero with Integrated Search Bar */}
        <Hero />

        {/* Section 1: Curated Real Properties Showcase */}
        <PropertyShowcase />

        {/* Section 2: Verified Agency Track Record & Notre Expertise */}
        <section id="agence" className="py-20 md:py-28 px-6 md:px-10 max-w-7xl mx-auto border-t border-[#E6E0D6]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Narrative */}
            <div className="lg:col-span-5 flex flex-col">
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold mb-3">
                L’Agence • Notre Expertise
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1918] font-medium leading-[1.15] tracking-tight">
                L’Excellence Immobilière au Cœur de la Ville Ocre
              </h2>
              <p className="mt-5 text-[#6E6A63] text-sm sm:text-base leading-relaxed font-light">
                Fondée sur une connaissance intime du marché marrakchi et un réseau d’exception,{' '}
                <strong className="font-medium text-[#1A1918]">Nourlina Immobilier</strong> accompagne
                une clientèle internationale exigeante dans l’acquisition de riads historiques, de villas
                contemporaines et de domaines confidentiels.
              </p>

              <div className="mt-6 space-y-2.5 text-xs text-[#1A1918]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                  <span>Vérification systématique du Titre Foncier (Conservation Foncière)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                  <span>Accompagnement notarié complet pour acquéreurs marocains et étrangers (VNA)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                  <span>Discrétion et confidentialité absolues pour toutes les transactions</span>
                </div>
              </div>

              {/* Lead Advisor Card */}
              <div className="mt-8 p-6 bg-white border border-[#E6E0D6] rounded-[2px] flex items-center justify-between shadow-xs">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A880] font-semibold">
                    Conseillère Dédiée Prestige
                  </span>
                  <span className="font-serif text-2xl text-[#1A1918] font-medium mt-1">
                    Meriem
                  </span>
                  <span className="text-xs text-[#6E6A63] mt-0.5">
                    Spécialiste Biens de Prestige & Riads Titrés
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={whatsappDirect}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-[2px] text-xs uppercase tracking-[0.14em] font-medium transition-all shadow-xs"
                    aria-label="Contacter Meriem sur WhatsApp"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={`tel:+${whatsappNumber}`}
                    className="p-2.5 border border-[#E6E0D6] hover:border-[#1A1918] text-[#1A1918] rounded-[2px] transition-colors"
                    aria-label="Appeler Meriem"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Verified Metrics (2x2 Grid) */}
            <div className="lg:col-span-7 grid grid-cols-2 gap-4 md:gap-6">
              <div className="p-8 bg-white border border-[#E6E0D6] rounded-[2px] flex flex-col justify-between">
                <div className="w-11 h-11 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-6">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-serif text-4xl sm:text-5xl font-medium text-[#1A1918] tabular-nums">
                    10
                  </span>
                  <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#6E6A63] mt-2">
                    Ans d’expérience
                  </p>
                </div>
              </div>

              <div className="p-8 bg-white border border-[#E6E0D6] rounded-[2px] flex flex-col justify-between">
                <div className="w-11 h-11 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-6">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-serif text-4xl sm:text-5xl font-medium text-[#1A1918] tabular-nums">
                    221
                  </span>
                  <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#6E6A63] mt-2">
                    Biens vendus
                  </p>
                </div>
              </div>

              <div className="p-8 bg-white border border-[#E6E0D6] rounded-[2px] flex flex-col justify-between">
                <div className="w-11 h-11 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-6">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-serif text-4xl sm:text-5xl font-medium text-[#1A1918] tabular-nums">
                    23
                  </span>
                  <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#6E6A63] mt-2">
                    Projets réalisés
                  </p>
                </div>
              </div>

              <div className="p-8 bg-white border border-[#E6E0D6] rounded-[2px] flex flex-col justify-between">
                <div className="w-11 h-11 rounded-[2px] bg-[#FAF8F5] border border-[#E6E0D6] flex items-center justify-center text-[#A65E44] mb-6">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-serif text-4xl sm:text-5xl font-medium text-[#1A1918] tabular-nums">
                    396
                  </span>
                  <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#6E6A63] mt-2">
                    Clients satisfaits
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Architectural Categories Quick Access */}
        <section className="py-20 md:py-24 px-6 md:px-10 max-w-7xl mx-auto border-t border-[#E6E0D6]">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-[11px] uppercase tracking-[0.28em] text-[#A65E44] font-semibold mb-2 block">
                Navigation Thématique
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1918] font-medium">
                Explorer par Catégorie
              </h2>
            </div>
            <Link
              href="/biens"
              className="mt-4 md:mt-0 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-[#1A1918] hover:text-[#A65E44] transition-colors group"
            >
              <span>Voir tout le catalogue (7 biens)</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { type: 'villa', label: 'Villas', count: 'Villas d’exception' },
              { type: 'riad', label: 'Riads', count: 'Riads historiques' },
              { type: 'apartment', label: 'Appartements', count: 'Haut standing' },
              { type: 'hotel', label: 'Hôtels & Maisons d’hôtes', count: 'Tourisme prestige' },
              { type: 'land', label: 'Terrains', count: 'Domaines & foncier' },
              { type: 'commercial', label: 'Commerces', count: 'Fonds de commerce' },
            ].map((cat) => (
              <Link
                key={cat.type}
                href={`/biens?type=${cat.type}`}
                className="p-6 bg-white border border-[#E6E0D6] rounded-[2px] hover:border-[#A65E44] hover:shadow-xs transition-all group flex flex-col justify-between min-h-[140px]"
              >
                <span className="text-[10px] uppercase tracking-[0.16em] text-[#6E6A63] group-hover:text-[#A65E44] transition-colors">
                  {cat.count}
                </span>
                <div>
                  <h3 className="font-serif text-lg font-medium text-[#1A1918] group-hover:text-[#A65E44] transition-colors">
                    {cat.label}
                  </h3>
                  <div className="w-4 h-[1px] bg-[#C5A880] mt-2 group-hover:w-8 transition-all" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* Deep Obsidian Luxury Footer */}
      <footer className="bg-[#141414] text-white/70 border-t border-white/10 pt-16 pb-12 px-6 md:px-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Col 1: Identity */}
          <div>
            <span className="font-serif text-2xl tracking-[0.24em] font-medium uppercase text-white block">
              NOURLINA
            </span>
            <span className="text-[8.5px] tracking-[0.38em] uppercase font-sans font-semibold text-[#C5A880] block mt-1">
              IMMOBILIER MARRAKECH
            </span>
            <p className="mt-4 text-xs text-white/60 leading-relaxed font-light">
              Agence immobilière de prestige à Marrakech. Conseils confidentiels, expertises notariales et accompagnement sur-mesure.
            </p>
          </div>

          {/* Col 2: Collection */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.22em] text-white font-medium mb-4">
              Catalogue Réel
            </h4>
            <ul className="space-y-2 text-xs text-white/60">
              <li><Link href="/biens?type=villa" className="hover:text-white transition-colors">Villa Chrifia (Golf Argan)</Link></li>
              <li><Link href="/biens?type=hotel" className="hover:text-white transition-colors">Hôtel de Charme Amizmiz</Link></li>
              <li><Link href="/biens?type=riad" className="hover:text-white transition-colors">Riad Titré Médina</Link></li>
              <li><Link href="/biens?type=apartment" className="hover:text-white transition-colors">Appartement Guéliz Centre</Link></li>
              <li><Link href="/biens?type=commercial" className="hover:text-white transition-colors">Restaurant Guéliz</Link></li>
              <li><Link href="/biens?type=land" className="hover:text-white transition-colors">Grand Terrain Zerkten</Link></li>
            </ul>
          </div>

          {/* Col 3: Secteurs */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.22em] text-white font-medium mb-4">
              Secteurs Clés
            </h4>
            <ul className="space-y-2 text-xs text-white/60">
              <li><Link href="/biens?neighborhood=Guéliz" className="hover:text-white transition-colors">Guéliz Centre</Link></li>
              <li><Link href="/biens?neighborhood=Médina" className="hover:text-white transition-colors">Médina & Kasbah</Link></li>
              <li><Link href="/biens?neighborhood=Chrifia" className="hover:text-white transition-colors">Chrifia / Golf Argan</Link></li>
              <li><Link href="/biens?neighborhood=Amizmiz" className="hover:text-white transition-colors">Route d’Amizmiz</Link></li>
              <li><Link href="/biens?neighborhood=Palmeraie" className="hover:text-white transition-colors">La Palmeraie</Link></li>
            </ul>
          </div>

          {/* Col 4: Contact Direct */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.22em] text-white font-medium mb-4">
              Contact & WhatsApp
            </h4>
            <p className="text-xs text-white/80">
              Conseillère : <strong className="text-white">Meriem</strong>
            </p>
            <p className="text-xs text-white/60 mt-1">
              WhatsApp : <a href={whatsappDirect} target="_blank" rel="noopener noreferrer" className="text-[#C5A880] hover:underline">+212 700 171 306</a>
            </p>
            <p className="text-xs text-white/60 mt-1">
              Email : <a href="mailto:Contact@nourlina-immobilier.com" className="hover:underline">Contact@nourlina-immobilier.com</a>
            </p>
            <p className="text-xs text-white/50 mt-4">
              Marrakech, Maroc
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/40">
          <p>© {new Date().getFullYear()} Nourlina Immobilier Marrakech. Tous droits réservés.</p>
          <p className="mt-2 sm:mt-0">Titre Foncier • Notariat Marocain • Confidentialité Absolue</p>
        </div>
      </footer>
    </div>
  );
}
