export interface Tier {
  minQty: number;
  price: number; // per-unit price when qty >= minQty
}

/**
 * Returns the effective per-unit price for a given quantity, honouring
 * tiered/quantity discounts. Picks the tier with the highest minQty that
 * the quantity satisfies; falls back to the base price.
 */
export function unitPriceForQty(basePrice: number, tiers: Tier[] | undefined, qty: number): number {
  if (!tiers || tiers.length === 0) return basePrice;
  const applicable = tiers
    .filter((t) => t && qty >= t.minQty)
    .sort((a, b) => b.minQty - a.minQty)[0];
  return applicable ? applicable.price : basePrice;
}
