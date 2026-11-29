'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useCurrency } from '@/context/CurrencyContext';
import { Search, ChevronDown, SlidersHorizontal, MapPin, Building2, Tag, Coins } from 'lucide-react';
import { PropertyType, TransactionType } from '@/types/database';

export function SearchBar() {
  const router = useRouter();
  const { language, t } = useLanguage();
  const { currency, formatPrice } = useCurrency();

  const [transaction, setTransaction] = useState<TransactionType>('buy');
  const [propertyType, setPropertyType] = useState<PropertyType | 'all'>('all');
  const [neighborhood, setNeighborhood] = useState<string>('all');
  const [budgetMax, setBudgetMax] = useState<string>('');

  const neighborhoods = [
    { value: 'all', label: t.search.allNeighborhoods },
    { value: 'Guéliz', label: 'Guéliz' },
    { value: 'Hivernage', label: 'Hivernage' },
    { value: 'Palmeraie', label: 'Palmeraie' },
    { value: 'Médina', label: 'Médina' },
    { value: 'Amelkis', label: 'Amelkis' },
    { value: 'Route d\'Amizmiz', label: 'Route d\'Amizmiz' },
    { value: 'Route de l\'Ourika', label: 'Route de l\'Ourika' },
    { value: 'Targa', label: 'Targa' },
  ];

  const propertyTypes: { value: PropertyType | 'all'; label: string }[] = [
    { value: 'all', label: t.search.allTypes },
    { value: 'villa', label: t.search.villas },
    { value: 'riad', label: t.search.riads },
    { value: 'apartment', label: t.search.apartments },
    { value: 'hotel', label: t.search.hotels },
    { value: 'land', label: t.search.land },
    { value: 'commercial', label: t.search.commercial },
  ];

  const budgetOptions = [
    { value: '', label: t.search.noMax },
    { value: '5000000', label: formatPrice(5000000) },
    { value: '10000000', label: formatPrice(10000000) },
    { value: '20000000', label: formatPrice(20000000) },
    { value: '35000000', label: formatPrice(35000000) },
    { value: '50000000', label: formatPrice(50000000) },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (transaction) params.set('transaction', transaction);
    if (propertyType !== 'all') params.set('type', propertyType);
    if (neighborhood !== 'all') params.set('neighborhood', neighborhood);
    if (budgetMax) params.set('maxPrice', budgetMax);

    router.push(`/biens?${params.toString()}`);
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Top Transaction Segmented Tabs */}
      <div className="inline-flex items-center gap-1 bg-[#1A1918]/80 backdrop-blur-md p-1 border-t border-x border-[#E6E0D6]/20 rounded-t-[2px]">
        <button
          type="button"
          onClick={() => setTransaction('buy')}
          className={`px-5 py-2 text-xs uppercase tracking-[0.18em] font-medium transition-all rounded-[1px] ${
            transaction === 'buy'
              ? 'bg-[#FAF8F5] text-[#1A1918] shadow-xs'
              : 'text-white/80 hover:text-white'
          }`}
        >
          {t.search.buy}
        </button>
        <button
          type="button"
          onClick={() => setTransaction('rent')}
          className={`px-5 py-2 text-xs uppercase tracking-[0.18em] font-medium transition-all rounded-[1px] ${
            transaction === 'rent'
              ? 'bg-[#FAF8F5] text-[#1A1918] shadow-xs'
              : 'text-white/80 hover:text-white'
          }`}
        >
          {t.search.rent}
        </button>
        <button
          type="button"
          onClick={() => setTransaction('seasonal')}
          className={`px-5 py-2 text-xs uppercase tracking-[0.18em] font-medium transition-all rounded-[1px] ${
            transaction === 'seasonal'
              ? 'bg-[#FAF8F5] text-[#1A1918] shadow-xs'
              : 'text-white/80 hover:text-white'
          }`}
        >
          {t.search.seasonal}
        </button>
      </div>

      {/* Main Architectural Search Container */}
      <form
        onSubmit={handleSearch}
        className="bg-white border border-[#E6E0D6] shadow-[0_8px_30px_rgb(0,0,0,0.12)] p-3 md:p-4 rounded-b-[2px] rounded-tr-[2px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center"
      >
        {/* Field 1: Property Type */}
        <div className="relative group px-3 py-2 border border-[#E6E0D6]/70 rounded-[2px] hover:border-[#A65E44] transition-colors bg-[#FAF8F5]/30">
          <label className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-[#6E6A63] mb-1">
            {t.search.typeLabel}
          </label>
          <div className="relative flex items-center">
            <Building2 className="w-4 h-4 text-[#C5A880] mr-2 shrink-0" />
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value as PropertyType | 'all')}
              className="w-full bg-transparent text-xs text-[#1A1918] font-medium focus:outline-none appearance-none pr-5 cursor-pointer"
            >
              {propertyTypes.map((pt) => (
                <option key={pt.value} value={pt.value} className="text-[#1A1918] bg-white">
                  {pt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#6E6A63] absolute right-0 pointer-events-none" />
          </div>
        </div>

        {/* Field 2: Neighborhood */}
        <div className="relative group px-3 py-2 border border-[#E6E0D6]/70 rounded-[2px] hover:border-[#A65E44] transition-colors bg-[#FAF8F5]/30">
          <label className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-[#6E6A63] mb-1">
            {t.search.neighborhoodLabel}
          </label>
          <div className="relative flex items-center">
            <MapPin className="w-4 h-4 text-[#C5A880] mr-2 shrink-0" />
            <select
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              className="w-full bg-transparent text-xs text-[#1A1918] font-medium focus:outline-none appearance-none pr-5 cursor-pointer"
            >
              {neighborhoods.map((n) => (
                <option key={n.value} value={n.value} className="text-[#1A1918] bg-white">
                  {n.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#6E6A63] absolute right-0 pointer-events-none" />
          </div>
        </div>

        {/* Field 3: Max Budget */}
        <div className="relative group px-3 py-2 border border-[#E6E0D6]/70 rounded-[2px] hover:border-[#A65E44] transition-colors bg-[#FAF8F5]/30">
          <label className="block text-[10px] uppercase tracking-[0.2em] font-semibold text-[#6E6A63] mb-1">
            {t.search.budgetLabel}
          </label>
          <div className="relative flex items-center">
            <Coins className="w-4 h-4 text-[#C5A880] mr-2 shrink-0" />
            <select
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
              className="w-full bg-transparent text-xs text-[#1A1918] font-medium focus:outline-none appearance-none pr-5 cursor-pointer tabular-nums"
            >
              {budgetOptions.map((opt) => (
                <option key={opt.value} value={opt.value} className="text-[#1A1918] bg-white">
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#6E6A63] absolute right-0 pointer-events-none" />
          </div>
        </div>

        {/* Field 4: Search Button */}
        <div className="h-full flex items-center">
          <button
            type="submit"
            className="w-full h-11 bg-[#A65E44] hover:bg-[#8C4D36] active:scale-[0.99] text-white text-xs uppercase tracking-[0.2em] font-medium rounded-[2px] transition-all flex items-center justify-center gap-2 shadow-xs group"
          >
            <Search className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
            <span>{t.search.submit}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
