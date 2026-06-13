'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/lib/cart-context';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { formatBDT } from '@/lib/format';
import { BD_DIVISIONS } from '@/lib/bd-data';
import { Order } from '@/lib/types';

type Payment = 'cod' | 'bkash' | 'nagad';

export default function CheckoutPage() {
  const { items, subtotal, clear, lineTotal } = useCart();
  const { token, user } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    division: 'Dhaka',
    district: '',
    area: '',
    address: '',
    note: '',
  });
  const [payment, setPayment] = useState<Payment>('cod');
  const [txnId, setTxnId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // prefill name & email for logged-in customers
  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        fullName: f.fullName || user.name,
        email: f.email || user.email,
      }));
    }
  }, [user]);

  const shippingFee = useMemo(() => {
    if (subtotal >= 2000) return 0;
    return form.division.toLowerCase().includes('dhaka') ? 60 : 120;
  }, [subtotal, form.division]);

  const grandTotal = subtotal + shippingFee;

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!/^01[3-9]\d{8}$/.test(form.phone)) {
      setError('Please enter a valid Bangladeshi phone number (e.g. 01XXXXXXXXX)');
      return;
    }
    if (payment !== 'cod' && !txnId.trim()) {
      setError('Please enter your bKash/Nagad transaction ID');
      return;
    }

    setSubmitting(true);
    try {
      const order = await api.post<Order>(
        '/orders',
        {
          items: items.map((i) =>
            i.kind === 'bundle'
              ? { bundle: i.id, qty: i.qty }
              : { product: i.id, qty: i.qty },
          ),
          shipping: { ...form, email: form.email.trim() || undefined },
          paymentMethod: payment,
          paymentTxnId: payment !== 'cod' ? txnId : undefined,
        },
        token || undefined,
      );
      clear();
      router.push(`/order-success?order=${order.orderNumber}`);
    } catch (err: any) {
      setError(err.message || 'Failed to place order');
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-xl font-bold text-gray-800">Your cart is empty</h1>
        <Link href="/shop" className="btn-primary mt-6">Shop Now</Link>
      </div>
    );
  }

  return (
    <form onSubmit={placeOrder} className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Checkout</h1>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* shipping + payment */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-5">
            <h2 className="mb-3 font-semibold text-gray-800">📦 Delivery Information</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-sm text-gray-600">Full Name *</label>
                <input required value={form.fullName} onChange={(e) => update('fullName', e.target.value)} className="input mt-1" placeholder="আপনার নাম" />
              </div>
              <div>
                <label className="text-sm text-gray-600">Mobile Number *</label>
                <input required value={form.phone} onChange={(e) => update('phone', e.target.value)} className="input mt-1" placeholder="01XXXXXXXXX" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm text-gray-600">Email <span className="text-gray-400">(for order updates)</span></label>
                <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className="input mt-1" placeholder="you@example.com" />
              </div>
              <div>
                <label className="text-sm text-gray-600">Division *</label>
                <select required value={form.division} onChange={(e) => update('division', e.target.value)} className="input mt-1">
                  {BD_DIVISIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600">District / City *</label>
                <input required value={form.district} onChange={(e) => update('district', e.target.value)} className="input mt-1" placeholder="e.g. Gulshan, Mirpur" />
              </div>
              <div>
                <label className="text-sm text-gray-600">Area / Thana *</label>
                <input required value={form.area} onChange={(e) => update('area', e.target.value)} className="input mt-1" placeholder="e.g. Block C" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm text-gray-600">Full Address *</label>
                <textarea required value={form.address} onChange={(e) => update('address', e.target.value)} className="input mt-1" rows={2} placeholder="House, road, landmark..." />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm text-gray-600">Order Note (optional)</label>
                <input value={form.note} onChange={(e) => update('note', e.target.value)} className="input mt-1" placeholder="Any special instruction" />
              </div>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="mb-3 font-semibold text-gray-800">💳 Payment Method</h2>
            <div className="space-y-2">
              {([
                { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when you receive your order', icon: '💵' },
                { id: 'bkash', label: 'bKash', desc: 'Send money to 01XXX-XXXXXX (Personal)', icon: '📱' },
                { id: 'nagad', label: 'Nagad', desc: 'Send money to 01XXX-XXXXXX (Personal)', icon: '📲' },
              ] as const).map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 ${
                    payment === m.id ? 'border-brand-600 bg-brand-50' : 'border-gray-200'
                  }`}
                >
                  <input type="radio" name="payment" checked={payment === m.id} onChange={() => setPayment(m.id)} className="accent-brand-600" />
                  <span className="text-xl">{m.icon}</span>
                  <div>
                    <p className="font-medium text-gray-800">{m.label}</p>
                    <p className="text-xs text-gray-500">{m.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            {payment !== 'cod' && (
              <div className="mt-3">
                <label className="text-sm text-gray-600">{payment === 'bkash' ? 'bKash' : 'Nagad'} Transaction ID *</label>
                <input value={txnId} onChange={(e) => setTxnId(e.target.value)} className="input mt-1" placeholder="e.g. 9X7A1B2C3D" />
                <p className="mt-1 text-xs text-gray-500">
                  Send {formatBDT(grandTotal)} to our merchant number, then enter the TrxID here.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* summary */}
        <div className="card h-fit p-5">
          <h2 className="font-semibold text-gray-800">Your Order</h2>
          <div className="mt-3 max-h-60 space-y-2 overflow-y-auto">
            {items.map((i) => (
              <div key={i.id} className="text-sm">
                <div className="flex justify-between gap-2">
                  <span className="line-clamp-1 text-gray-700">
                    {i.kind === 'bundle' && '🎁 '}{i.name} × {i.qty}
                  </span>
                  <span className="shrink-0 font-medium">{formatBDT(lineTotal(i))}</span>
                </div>
                {i.kind === 'bundle' && i.components && i.components.length > 0 && (
                  <ul className="ml-4 mt-1 space-y-0.5 border-l border-gray-100 pl-2 text-xs text-gray-500">
                    {i.components.map((c, idx) => (
                      <li key={idx} className="flex justify-between gap-2">
                        <span className="line-clamp-1">• {c.name}</span>
                        <span className="shrink-0">× {c.qty * i.qty}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
          <hr className="my-3" />
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>{formatBDT(subtotal)}</span></div>
            <div className="flex justify-between">
              <span className="text-gray-500">Delivery ({form.division.toLowerCase().includes('dhaka') ? 'Inside Dhaka' : 'Outside Dhaka'})</span>
              <span>{shippingFee === 0 ? 'Free' : formatBDT(shippingFee)}</span>
            </div>
            <div className="flex justify-between border-t pt-2 text-lg font-bold">
              <span>Total</span><span className="text-brand-600">{formatBDT(grandTotal)}</span>
            </div>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary mt-4 w-full">
            {submitting ? 'Placing order...' : `Place Order · ${formatBDT(grandTotal)}`}
          </button>
          <p className="mt-2 text-center text-xs text-gray-400">
            By placing the order you agree to our terms.
          </p>
        </div>
      </div>
    </form>
  );
}
