'use client';

import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { Bundle, CartItem, Product } from './types';
import { tierUnitPrice } from './format';

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  addProduct: (product: Product, qty?: number) => void;
  addBundle: (bundle: Bundle, qty?: number) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  unitPrice: (item: CartItem) => number;
  lineTotal: (item: CartItem) => number;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'beautynestbd_cart';

// effective per-unit price for a cart line (tier discount for products)
function effectiveUnit(item: CartItem): number {
  if (item.kind === 'product') return tierUnitPrice(item.price, item.tiers, item.qty);
  return item.price;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  function addProduct(product: Product, qty = 1) {
    setItems((prev) => {
      const existing = prev.find((i) => i.kind === 'product' && i.id === product._id);
      if (existing) {
        return prev.map((i) =>
          i.kind === 'product' && i.id === product._id
            ? { ...i, qty: Math.min(i.qty + qty, product.stock) }
            : i,
        );
      }
      return [
        ...prev,
        {
          kind: 'product',
          id: product._id,
          slug: product.slug,
          name: product.name,
          image: product.images?.[0] || '',
          price: product.price,
          stock: product.stock,
          qty: Math.min(qty, product.stock),
          tiers: product.tiers || [],
        },
      ];
    });
  }

  function addBundle(bundle: Bundle, qty = 1) {
    // max combos purchasable = min over components of floor(stock / componentQty)
    const maxStock = bundle.items.reduce((min, it) => {
      const stock = typeof it.product === 'object' ? it.product.stock : 0;
      const per = Math.floor(stock / it.qty);
      return Math.min(min, per);
    }, Infinity);
    const cap = Number.isFinite(maxStock) ? maxStock : 99;

    const components = bundle.items.map((it) => {
      const p = typeof it.product === 'object' ? it.product : null;
      return {
        name: p?.name || 'Item',
        qty: it.qty,
        image: p?.images?.[0] || '',
        slug: p?.slug,
        price: p?.price,
      };
    });

    setItems((prev) => {
      const existing = prev.find((i) => i.kind === 'bundle' && i.id === bundle._id);
      if (existing) {
        return prev.map((i) =>
          i.kind === 'bundle' && i.id === bundle._id
            ? { ...i, qty: Math.min(i.qty + qty, cap) }
            : i,
        );
      }
      return [
        ...prev,
        {
          kind: 'bundle',
          id: bundle._id,
          slug: bundle.slug,
          name: bundle.name,
          image: bundle.images?.[0] || '',
          price: bundle.price,
          stock: cap,
          qty: Math.min(qty, cap),
          components,
        },
      ];
    });
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function updateQty(id: string, qty: number) {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(qty, i.stock)) } : i)),
    );
  }

  function clear() {
    setItems([]);
  }

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((s, i) => s + i.qty, 0);
    const subtotal = items.reduce((s, i) => s + effectiveUnit(i) * i.qty, 0);
    return {
      items,
      count,
      subtotal,
      addProduct,
      addBundle,
      removeItem,
      updateQty,
      unitPrice: effectiveUnit,
      lineTotal: (i) => effectiveUnit(i) * i.qty,
      clear,
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
