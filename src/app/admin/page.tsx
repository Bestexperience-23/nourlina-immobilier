import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';
import { REAL_PROPERTIES } from '@/data/properties';
import { getConciergeServiceStatus } from '@/lib/conciergeStatus';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Espace Vitrine | Nourlina Immobilier Marrakech',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  const serviceStatus = getConciergeServiceStatus();

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1918] flex flex-col">
      <header className="bg-[#141414] text-white border-b border-white/10 h-16 px-4 sm:px-6 md:px-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <span className="font-serif text-lg sm:text-xl tracking-[0.22em] uppercase font-medium shrink-0">
            NOURLINA
          </span>
          <span className="hidden sm:inline text-[10px] uppercase tracking-[0.24em] text-[#C5A880] border-l border-white/20 pl-4 whitespace-nowrap">
            Catalogue &amp; Vitrine
          </span>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-[0.16em] text-white/80 hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
          <span>Retour au site</span>
        </Link>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 md:px-10 py-10">
        <AdminDashboardClient
          baselineProperties={REAL_PROPERTIES}
          serviceStatus={serviceStatus}
        />
      </main>
    </div>
  );
}
