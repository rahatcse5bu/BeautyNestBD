'use client';

import Link from 'next/link';
import { Bundle } from '@/lib/types';
import { formatBDT, discountPercent } from '@/lib/format';
import { useCart } from '@/lib/cart-context';

function sumOfParts(bundle: Bundle): number {
  return bundle.items.reduce((s, it) => {
    const price = typeof it.product === 'object' ? it.product.price : 0;
    return s + price * it.qty;
  }, 0);
}

export default function BundleCard({ bundle }: { bundle: Bundle }) {
  const { addBundle } = useCart();
  const parts = sumOfParts(bundle);
  const discount = discountPercent(bundle.price, parts);
  const img = bundle.images?.[0] || 'https://via.placeholder.com/400x400?text=Combo';

  return (
    <div className="card group flex flex-col overflow-hidden transition hover:shadow-md">
      <Link href={`/bundle/${bundle.slug}`} className="relative block">
        <div className="aspect-square overflow-hidden bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt={bundle.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" />
        </div>
        <span className="absolute left-2 top-2 rounded-full bg-brand-600 px-2 py-0.5 text-xs font-bold text-white">
          🎁 COMBO
        </span>
        {discount && (
          <span className="absolute right-2 top-2 rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
            -{discount}%
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3">
        <Link href={`/bundle/${bundle.slug}`}>
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-medium text-gray-800 hover:text-brand-600">
            {bundle.name}
          </h3>
        </Link>
        <p className="mt-1 text-xs text-gray-400">{bundle.items.length} items · {bundle.sold} sold</p>

        <div className="mt-2 flex items-center gap-2">
          <span className="text-lg font-bold text-gray-900">{formatBDT(bundle.price)}</span>
          {discount && <span className="text-sm text-gray-400 line-through">{formatBDT(parts)}</span>}
        </div>

        <button onClick={() => addBundle(bundle)} className="btn-primary mt-3 w-full py-2 text-sm">
          Add Combo to Cart
        </button>
      </div>
    </div>
  );
}
