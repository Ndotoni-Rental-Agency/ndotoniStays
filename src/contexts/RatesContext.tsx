'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { Rates } from '@/lib/dailyRates';

const RatesContext = createContext<Rates | null>(null);

export function RatesProvider({ rates, children }: { rates: Rates | null; children: ReactNode }) {
  return <RatesContext.Provider value={rates}>{children}</RatesContext.Provider>;
}

export const useRates = () => useContext(RatesContext);
