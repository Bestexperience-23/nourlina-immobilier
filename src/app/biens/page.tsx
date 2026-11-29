import React, { Suspense } from 'react';
import { Header } from '@/components/layout/Header';
import { BiensCatalog } from './BiensCatalog';

export const metadata = {
  title: 'Catalogue des Biens de Prestige | Nourlina Immobilier Marrakech',
  description:
    'Découvrez notre collection exclusive de villas avec piscine, riads titrés en Médina, appartements haut standing à Guéliz et hôtels à Marrakech.',
};

export default function BiensPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1918] flex flex-col">
      <Header />
      <main className="flex-1 pt-28 pb-20 px-6 md:px-10 max-w-7xl mx-auto w-full">
        <Suspense fallback={<div className="py-20 text-center text-sm text-[#6E6A63]">Chargement du catalogue...</div>}>
          <BiensCatalog />
        </Suspense>
      </main>
    </div>
  );
}
