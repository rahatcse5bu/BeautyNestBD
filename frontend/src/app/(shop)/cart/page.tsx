'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cart-context';
import { formatBDT } from '@/lib/format';

export default function CartPage() {
  const { items, subtotal, updateQty, removeItem, unitPrice, lineTotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-6xl">🛒</p>
        <h1 className="mt-4 text-xl font-bold text-gray-800">Your cart is empty</h1>
        <p className="mt-1 text-gray-500">Browse our collection and add your favourite products.</p>
        <Link href="/shop" className="btn-primary mt-6">Start Shopping</Link>
      </div>
    );
  }

  const shippingNote = subtotal >= 2000 ? 'Free' : 'Calculated at checkout';

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Shopping Cart</h1>
      <div className="grid gap-6 lg:grid-cols-3">
        {/* items */}
        <div className="space-y-3 lg:col-span-2">
          {items.map((item) => {
            const href = item.kind === 'bundle' ? `/bundle/${item.slug}` : `/product/${item.slug}`;
            const unit = unitPrice(item);
            const discounted = unit < item.price;
            return (
              <div key={item.id} className="card flex gap-3 p-3">
                <Link href={href} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  {item.kind === 'bundle' && (
                    <span className="absolute left-0 top-0 bg-brand-600 px-1 text-[9px] font-bold text-white">COMBO</span>
                  )}
                </Link>
                <div className="flex flex-1 flex-col">
                  <Link href={href} className="line-clamp-2 font-medium text-gray-800 hover:text-brand-600">
                    {item.name}
                  </Link>
                  {item.kind === 'bundle' && item.components && item.components.length > 0 && (
                    <ul className="mt-0.5 text-xs text-gray-500">
                      {item.components.map((c, idx) => (
                        <li key={idx} className="line-clamp-1">• {c.name} × {c.qty}</li>
                      ))}
                    </ul>
                  )}
                  <span className="mt-1 flex items-center gap-2">
                    <span className="font-bold text-gray-900">{formatBDT(unit)}</span>
                    {discounted && <span className="text-xs text-gray-400 line-through">{formatBDT(item.price)}</span>}
                    {discounted && <span className="text-xs font-medium text-emerald-600">bulk price</span>}
                  </span>
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center rounded-lg border border-gray-300">
                      <button onClick={() => updateQty(item.id, item.qty - 1)} className="px-3 py-1">−</button>
                      <span className="w-8 text-center text-sm">{item.qty}</span>
                      <button onClick={() => updateQty(item.id, item.qty + 1)} className="px-3 py-1">+</button>
                    </div>
                    <button onClick={() => removeItem(item.id)} className="text-sm text-red-500 hover:underline">
                      Remove
                    </button>
                  </div>
                </div>
                <div className="text-right font-bold text-gray-900">{formatBDT(lineTotal(item))}</div>
              </div>
            );
          })}
        </div>

        {/* summary */}
        <div className="card h-fit p-4">
          <h2 className="font-semibold text-gray-800">Order Summary</h2>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-medium">{formatBDT(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Delivery</span>
              <span className="font-medium">{shippingNote}</span>
            </div>
            {subtotal < 2000 && (
              <p className="rounded-lg bg-brand-50 p-2 text-xs text-brand-700">
                Add {formatBDT(2000 - subtotal)} more for <b>free delivery</b>!
              </p>
            )}
          </div>
          <Link href="/checkout" className="btn-primary mt-4 w-full">Proceed to Checkout</Link>
          <Link href="/shop" className="mt-2 block text-center text-sm text-brand-600 hover:underline">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
