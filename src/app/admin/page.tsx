import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Espace Agence | Nourlina Immobilier Marrakech',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1918] flex flex-col">
      <header className="bg-[#141414] text-white border-b border-white/10 h-16 px-6 md:px-10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="font-serif text-xl tracking-[0.22em] uppercase font-medium">
            NOURLINA
          </span>
          <span className="text-[10px] uppercase tracking-[0.24em] text-[#C5A880] border-l border-white/20 pl-4">
            Espace Agence • Meriem
          </span>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-white/80 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour au site</span>
        </Link>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 md:px-10 py-10">
        <AdminDashboardClient />
      </main>
    </div>
  );
}
