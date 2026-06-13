'use client';

import Link from 'next/link';
import { Product } from '@/lib/types';
import { formatBDT, discountPercent } from '@/lib/format';
import { useCart } from '@/lib/cart-context';

export default function ProductCard({ product }: { product: Product }) {
  const { addProduct } = useCart();
  const discount = discountPercent(product.price, product.comparePrice);
  const hasTiers = product.tiers && product.tiers.length > 0;
  const img = product.images?.[0] || 'https://via.placeholder.com/400x400?text=BeautyNestBD';

  return (
    <div className="card group flex flex-col overflow-hidden transition hover:shadow-md">
      <Link href={`/product/${product.slug}`} className="relative block">
        <div className="aspect-square overflow-hidden bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={img}
            alt={product.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </div>
        {discount && (
          <span className="absolute left-2 top-2 rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
            -{discount}%
          </span>
        )}
        {product.stock === 0 && (
          <span className="absolute right-2 top-2 rounded-full bg-gray-800 px-2 py-0.5 text-xs font-semibold text-white">
            Stock out
          </span>
        )}
        {hasTiers && product.stock > 0 && (
          <span className="absolute bottom-2 left-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
            Buy more, save more
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3">
        {product.brand && (
          <span className="text-xs font-medium uppercase tracking-wide text-brand-600">
            {product.brand}
          </span>
        )}
        <Link href={`/product/${product.slug}`}>
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-medium text-gray-800 hover:text-brand-600">
            {product.name}
          </h3>
        </Link>

        <div className="mt-1 flex items-center gap-1 text-xs text-amber-500">
          <span>★ {product.rating || 0}</span>
          <span className="text-gray-400">({product.numReviews})</span>
          <span className="ml-auto text-gray-400">{product.sold} sold</span>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <span className="text-lg font-bold text-gray-900">{formatBDT(product.price)}</span>
          {discount && (
            <span className="text-sm text-gray-400 line-through">
              {formatBDT(product.comparePrice)}
            </span>
          )}
        </div>

        <button
          onClick={() => addProduct(product)}
          disabled={product.stock === 0}
          className="btn-primary mt-3 w-full py-2 text-sm"
        >
          {product.stock === 0 ? 'Unavailable' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
