'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function SuccessContent() {
  const params = useSearchParams();
  const orderNumber = params.get('order');

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl">
        ✓
      </div>
      <h1 className="mt-4 text-2xl font-bold text-gray-900">Order Placed Successfully!</h1>
      <p className="mt-2 text-gray-500">
        Thank you for shopping with BeautyNestBD. We&apos;ll call you shortly to confirm your order.
      </p>
      {orderNumber && (
        <div className="card mx-auto mt-6 max-w-sm p-4">
          <p className="text-sm text-gray-500">Your Order Number</p>
          <p className="text-2xl font-bold text-brand-600">{orderNumber}</p>
        </div>
      )}
      <div className="mt-6 flex justify-center gap-3">
        {orderNumber && (
          <Link href={`/track?order=${orderNumber}`} className="btn-outline">Track Order</Link>
        )}
        <Link href="/shop" className="btn-primary">Continue Shopping</Link>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
