'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Currency = 'MAD' | 'EUR';

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatPrice: (priceInMad: number) => string;
  rate: number;
}

const DEFAULT_RATE = 0.092;

const CurrencyContext = createContext<CurrencyContextType>({
  currency: 'MAD',
  setCurrency: () => {},
  formatPrice: (price) => `${price.toLocaleString('fr-FR')} MAD`,
  rate: DEFAULT_RATE,
});

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  // SSR default is strictly 'MAD' to guarantee zero hydration mismatch
  const [currency, setCurrencyState] = useState<Currency>('MAD');
  const rate = Number(process.env.NEXT_PUBLIC_MAD_TO_EUR_RATE) || DEFAULT_RATE;

  useEffect(() => {
    try {
      const stored = localStorage.getItem('nourlina_currency') as Currency | null;
      if (stored === 'MAD' || stored === 'EUR') {
        setCurrencyState(stored);
      }
    } catch {
      // Ignore localStorage read errors
    }
  }, []);

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
    try {
      localStorage.setItem('nourlina_currency', c);
    } catch {
      // Ignore storage write error
    }
  };

  const formatPrice = (priceInMad: number): string => {
    if (currency === 'EUR') {
      const eur = Math.round(priceInMad * rate);
      return `${eur.toLocaleString('fr-FR')} €`;
    }
    return `${priceInMad.toLocaleString('fr-FR')} MAD`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, rate }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}
