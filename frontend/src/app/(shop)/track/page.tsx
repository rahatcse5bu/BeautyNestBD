'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { Order, OrderStatus } from '@/lib/types';
import { formatBDT } from '@/lib/format';

const STEPS: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
const LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

function TrackContent() {
  const params = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get('order') || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function track(num: string) {
    if (!num.trim()) return;
    setLoading(true);
    setError('');
    try {
      const o = await api.get<Order>(`/orders/track/${num.trim()}`);
      setOrder(o);
    } catch (e: any) {
      setOrder(null);
      setError(e.message || 'Order not found');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (params.get('order')) track(params.get('order')!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentStep = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Track Your Order</h1>
      <form
        onSubmit={(e) => { e.preventDefault(); track(orderNumber); }}
        className="flex gap-2"
      >
        <input
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Enter order number e.g. BN1234567..."
          className="input"
        />
        <button className="btn-primary shrink-0">{loading ? '...' : 'Track'}</button>
      </form>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

      {order && (
        <div className="card mt-6 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Order Number</p>
              <p className="font-bold text-brand-600">{order.orderNumber}</p>
            </div>
            <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
              {LABELS[order.status]}
            </span>
          </div>

          {order.status !== 'cancelled' ? (
            <div className="mt-6 flex justify-between">
              {STEPS.map((step, i) => (
                <div key={step} className="flex flex-1 flex-col items-center text-center">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${i <= currentStep ? 'bg-brand-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
                    {i <= currentStep ? '✓' : i + 1}
                  </div>
                  <span className="mt-1 text-[10px] text-gray-500">{LABELS[step]}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">This order was cancelled.</p>
          )}

          <hr className="my-4" />
          <div className="space-y-2 text-sm">
            {order.items.map((i, idx) => (
              <div key={idx}>
                <div className="flex justify-between">
                  <span className="text-gray-600">{i.kind === 'bundle' && '🎁 '}{i.name} × {i.qty}</span>
                  <span>{formatBDT(i.price * i.qty)}</span>
                </div>
                {i.kind === 'bundle' && i.components && i.components.length > 0 && (
                  <ul className="ml-3 text-xs text-gray-400">
                    {i.components.map((c, x) => (
                      <li key={x}>• {c.name} × {c.qty * i.qty}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            <div className="flex justify-between border-t pt-2 font-bold">
              <span>Total</span><span>{formatBDT(order.grandTotal)}</span>
            </div>
          </div>
          <p className="mt-3 text-sm text-gray-500">
            Delivery to: {order.shipping.fullName}, {order.shipping.area}, {order.shipping.district}, {order.shipping.division}
          </p>
        </div>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading...</div>}>
      <TrackContent />
    </Suspense>
  );
}
