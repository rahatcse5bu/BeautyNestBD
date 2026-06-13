'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Product } from '@/lib/types';
import { formatBDT, discountPercent, tierUnitPrice } from '@/lib/format';
import { useCart } from '@/lib/cart-context';

export default function ProductDetail({ product }: { product: Product }) {
  const { addProduct } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [added, setAdded] = useState(false);

  const images = product.images?.length ? product.images : ['https://via.placeholder.com/600'];
  const discount = discountPercent(product.price, product.comparePrice);
  const tiers = product.tiers || [];
  const currentUnit = tierUnitPrice(product.price, tiers, qty);
  const tierSaving = product.price - currentUnit;

  function add() {
    addProduct(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  function buyNow() {
    addProduct(product, qty);
    router.push('/checkout');
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      {/* gallery */}
      <div>
        <div className="card aspect-square overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[activeImg]} alt={product.name} className="h-full w-full object-cover" />
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex gap-2">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${
                  activeImg === i ? 'border-brand-600' : 'border-transparent'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* info */}
      <div>
        {product.brand && (
          <span className="text-sm font-medium uppercase tracking-wide text-brand-600">
            {product.brand}
          </span>
        )}
        <h1 className="mt-1 text-2xl font-bold text-gray-900">{product.name}</h1>

        <div className="mt-2 flex items-center gap-3 text-sm">
          <span className="text-amber-500">★ {product.rating || 0}</span>
          <span className="text-gray-400">({product.numReviews} reviews)</span>
          <span className="text-gray-400">· {product.sold} sold</span>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <span className="text-3xl font-extrabold text-gray-900">{formatBDT(product.price)}</span>
          {discount && (
            <>
              <span className="text-lg text-gray-400 line-through">{formatBDT(product.comparePrice)}</span>
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-sm font-bold text-red-600">
                Save {discount}%
              </span>
            </>
          )}
        </div>

        {/* quantity / bulk discount tiers */}
        {tiers.length > 0 && (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
            <p className="text-sm font-semibold text-emerald-800">💰 Buy more, save more</p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-md bg-white p-2">
                <div className="text-gray-500">1 pc</div>
                <div className="font-bold text-gray-900">{formatBDT(product.price)}</div>
              </div>
              {tiers
                .slice()
                .sort((a, b) => a.minQty - b.minQty)
                .map((t) => (
                  <div key={t.minQty} className="rounded-md bg-white p-2">
                    <div className="text-gray-500">{t.minQty}+ pcs</div>
                    <div className="font-bold text-emerald-700">{formatBDT(t.price)}</div>
                  </div>
                ))}
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-gray-100 px-3 py-1">🇨🇳 Origin: {product.origin}</span>
          {product.stock > 0 ? (
            <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">
              In stock ({product.stock})
            </span>
          ) : (
            <span className="rounded-full bg-red-100 px-3 py-1 text-red-700">Out of stock</span>
          )}
        </div>

        {/* quantity */}
        <div className="mt-5 flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">Quantity</span>
          <div className="flex items-center rounded-lg border border-gray-300">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-1.5 text-lg">−</button>
            <span className="w-10 text-center">{qty}</span>
            <button
              onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
              className="px-3 py-1.5 text-lg"
            >
              +
            </button>
          </div>
          {tierSaving > 0 && (
            <span className="text-sm font-medium text-emerald-700">
              {formatBDT(currentUnit)}/pc · save {formatBDT(tierSaving * qty)}
            </span>
          )}
        </div>
        {qty > 1 && (
          <p className="mt-2 text-sm text-gray-600">
            Subtotal: <span className="font-bold text-gray-900">{formatBDT(currentUnit * qty)}</span>
          </p>
        )}

        {/* actions */}
        <div className="mt-6 flex gap-3">
          <button onClick={add} disabled={product.stock === 0} className="btn-outline flex-1">
            {added ? '✓ Added!' : 'Add to Cart'}
          </button>
          <button onClick={buyNow} disabled={product.stock === 0} className="btn-primary flex-1">
            Buy Now
          </button>
        </div>

        {/* delivery info */}
        <div className="card mt-6 space-y-2 p-4 text-sm text-gray-600">
          <p>🚚 <b>Cash on Delivery</b> available across Bangladesh</p>
          <p>📦 Delivery: Inside Dhaka ৳60 · Outside Dhaka ৳120 · <b>Free over ৳2000</b></p>
          <p>💳 Pay with bKash / Nagad or cash on delivery</p>
          <p>↩️ 7-day easy return policy</p>
        </div>

        {/* description */}
        <div className="mt-6">
          <h2 className="font-semibold text-gray-800">Description</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-600">
            {product.description}
          </p>
        </div>
      </div>
    </div>
  );
}
