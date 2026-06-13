// BDT (Bangladeshi Taka) formatting helpers

export function formatBDT(amount: number): string {
  // Bangladeshi numbering with ৳ symbol, e.g. ৳1,250
  return `৳${Math.round(amount).toLocaleString('en-BD')}`;
}

export function discountPercent(price: number, comparePrice: number): number | null {
  if (!comparePrice || comparePrice <= price) return null;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
}

import type { Tier } from './types';

// Effective per-unit price for a quantity, honouring quantity/tier discounts.
export function tierUnitPrice(basePrice: number, tiers: Tier[] | undefined, qty: number): number {
  if (!tiers || tiers.length === 0) return basePrice;
  const applicable = [...tiers]
    .filter((t) => qty >= t.minQty)
    .sort((a, b) => b.minQty - a.minQty)[0];
  return applicable ? applicable.price : basePrice;
}
