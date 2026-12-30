'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { useRates } from '@/contexts/RatesContext';
import { isShillings, toShillings } from '@/lib/dailyRates';
import { formatPrice } from '@/lib/utils';

/** "TZS 280,000": what guests compare and pay. */
export function GuestPrice({ amount, currency }: { amount: number; currency?: string }) {
  const converted = toShillings(amount, currency, useRates());
  return <>{converted === null ? formatPrice(amount, currency) : formatPrice(converted, 'TZS')}</>;
}

/** "Listed at $100": the price the host set. Nothing for homes already listed in shillings. */
export function ListedPrice({ amount, currency, className = 'text-xs text-ink-500' }: { amount: number; currency?: string; className?: string }) {
  const { language } = useLanguage();
  const converted = toShillings(amount, currency, useRates());
  if (isShillings(currency) || converted === null) return null;
  return <span className={className}>{language === 'sw' ? 'Bei ya mwenyeji' : 'Listed at'} {formatPrice(amount, currency)}</span>;
}
