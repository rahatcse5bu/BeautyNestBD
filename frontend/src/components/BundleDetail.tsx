'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Bundle, Product } from '@/lib/types';
import { formatBDT, discountPercent } from '@/lib/format';
import { useCart } from '@/lib/cart-context';

export default function BundleDetail({ bundle }: { bundle: Bundle }) {
  const { addBundle } = useCart();
  const router = useRouter();
  const [activeImg, setActiveImg] = useState(0);
  const [added, setAdded] = useState(false);

  const images = bundle.images?.length ? bundle.images : ['https://via.placeholder.com/600'];
  const parts = bundle.items.reduce((s, it) => {
    const price = typeof it.product === 'object' ? it.product.price : 0;
    return s + price * it.qty;
  }, 0);
  const discount = discountPercent(bundle.price, parts);
  const saving = parts - bundle.price;

  function add() {
    addBundle(bundle);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }
  function buyNow() {
    addBundle(bundle);
    router.push('/checkout');
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      {/* gallery */}
      <div>
        <div className="card aspect-square overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[activeImg]} alt={bundle.name} className="h-full w-full object-cover" />
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex gap-2">
            {images.map((img, i) => (
              <button key={i} onClick={() => setActiveImg(i)} className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${activeImg === i ? 'border-brand-600' : 'border-transparent'}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* info */}
      <div>
        <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-700">🎁 COMBO OFFER</span>
        <h1 className="mt-2 text-2xl font-bold text-gray-900">{bundle.name}</h1>

        <div className="mt-4 flex items-center gap-3">
          <span className="text-3xl font-extrabold text-gray-900">{formatBDT(bundle.price)}</span>
          {discount && (
            <>
              <span className="text-lg text-gray-400 line-through">{formatBDT(parts)}</span>
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-sm font-bold text-red-600">Save {discount}%</span>
            </>
          )}
        </div>
        {saving > 0 && (
          <p className="mt-1 text-sm font-medium text-emerald-700">You save {formatBDT(saving)} vs buying separately!</p>
        )}

        {/* what's inside */}
        <div className="card mt-5 p-4">
          <h2 className="font-semibold text-gray-800">What&apos;s inside ({bundle.items.length} items)</h2>
          <div className="mt-3 space-y-3">
            {bundle.items.map((it, idx) => {
              const p = it.product as Product;
              if (typeof p !== 'object') return null;
              return (
                <div key={idx} className="flex items-center gap-3">
                  <Link href={`/product/${p.slug}`} className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.images?.[0]} alt={p.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex-1">
                    <Link href={`/product/${p.slug}`} className="line-clamp-1 text-sm font-medium text-gray-800 hover:text-brand-600">
                      {p.name}
                    </Link>
                    <p className="text-xs text-gray-400">Qty {it.qty} · {formatBDT(p.price)} each</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button onClick={add} className="btn-outline flex-1">{added ? '✓ Added!' : 'Add Combo to Cart'}</button>
          <button onClick={buyNow} className="btn-primary flex-1">Buy Now</button>
        </div>

        <div className="card mt-6 space-y-2 p-4 text-sm text-gray-600">
          <p>🚚 <b>Cash on Delivery</b> available across Bangladesh</p>
          <p>📦 Free delivery on orders over ৳2000</p>
          <p>✅ All items 100% authentic, imported from China</p>
        </div>

        {bundle.description && (
          <div className="mt-6">
            <h2 className="font-semibold text-gray-800">Description</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-600">{bundle.description}</p>
          </div>
        )}
      </div>
    </div>
  );
}
