'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Order, OrderStatus } from '@/lib/types';
import { formatBDT } from '@/lib/format';

const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-indigo-100 text-indigo-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>('');
  const [selected, setSelected] = useState<Order | null>(null);

  function load() {
    if (!token) return;
    const qs = filter ? `?status=${filter}` : '';
    api.get<Order[]>(`/orders/admin/all${qs}`, token).then(setOrders).catch(() => {});
  }
  useEffect(load, [token, filter]);

  async function changeStatus(id: string, status: OrderStatus) {
    const updated = await api.patch<Order>(`/orders/admin/${id}/status`, { status }, token!);
    setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status: updated.status } : o)));
    if (selected?._id === id) setSelected({ ...selected, status: updated.status });
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Orders</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => setFilter('')} className={`rounded-full px-3 py-1 text-sm ${!filter ? 'bg-brand-600 text-white' : 'bg-white border'}`}>
          All
        </button>
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-full px-3 py-1 text-sm capitalize ${filter === s ? 'bg-brand-600 text-white' : 'bg-white border'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50 text-gray-500">
            <tr>
              <th className="p-3">Order #</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Total</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Status</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id} className="border-b border-gray-50">
                <td className="p-3 font-medium text-brand-600">{o.orderNumber}</td>
                <td className="p-3">
                  <p className="text-gray-800">{o.shipping.fullName}</p>
                  <p className="text-xs text-gray-400">{o.shipping.phone}</p>
                </td>
                <td className="p-3 font-medium">{formatBDT(o.grandTotal)}</td>
                <td className="p-3 uppercase text-xs">
                  {o.paymentMethod}{o.isPaid ? ' ✓' : ''}
                </td>
                <td className="p-3">
                  <select
                    value={o.status}
                    onChange={(e) => changeStatus(o._id, e.target.value as OrderStatus)}
                    className={`rounded-full border-0 px-2 py-1 text-xs capitalize ${STATUS_COLORS[o.status]}`}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td className="p-3">
                  <button onClick={() => setSelected(o)} className="text-blue-600 hover:underline">View</button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center text-gray-400">No orders.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* detail drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={() => setSelected(null)}>
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{selected.orderNumber}</h2>
              <button onClick={() => setSelected(null)} className="text-2xl text-gray-400">×</button>
            </div>
            <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs capitalize ${STATUS_COLORS[selected.status]}`}>
              {selected.status}
            </span>

            <h3 className="mt-4 font-semibold text-gray-800">Items</h3>
            <div className="mt-2 space-y-2">
              {selected.items.map((i, idx) => (
                <div key={idx} className="text-sm">
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={i.image} alt="" className="h-10 w-10 rounded object-cover" />
                    <span className="flex-1 line-clamp-1">
                      {i.kind === 'bundle' && '🎁 '}{i.name} × {i.qty}
                    </span>
                    <span>{formatBDT(i.price * i.qty)}</span>
                  </div>
                  {i.kind === 'bundle' && i.components && i.components.length > 0 && (
                    <ul className="ml-12 mt-1 space-y-0.5 text-xs text-gray-500">
                      {i.components.map((c, x) => (
                        <li key={x}>• {c.name} × {c.qty * i.qty}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-3 space-y-1 border-t pt-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>{formatBDT(selected.itemsTotal)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Delivery</span><span>{formatBDT(selected.shippingFee)}</span></div>
              <div className="flex justify-between font-bold"><span>Total</span><span>{formatBDT(selected.grandTotal)}</span></div>
            </div>

            <h3 className="mt-4 font-semibold text-gray-800">Delivery Address</h3>
            <div className="mt-1 text-sm text-gray-600">
              <p>{selected.shipping.fullName} · {selected.shipping.phone}</p>
              <p>{selected.shipping.address}</p>
              <p>{selected.shipping.area}, {selected.shipping.district}, {selected.shipping.division}</p>
              {selected.shipping.note && <p className="mt-1 italic">Note: {selected.shipping.note}</p>}
            </div>

            <h3 className="mt-4 font-semibold text-gray-800">Payment</h3>
            <p className="text-sm uppercase text-gray-600">
              {selected.paymentMethod} {selected.isPaid ? '(Paid)' : '(Unpaid)'}
              {selected.paymentTxnId && <span className="block normal-case">TrxID: {selected.paymentTxnId}</span>}
            </p>

            <h3 className="mt-4 font-semibold text-gray-800">Update Status</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => changeStatus(selected._id, s)}
                  className={`rounded-full px-3 py-1 text-xs capitalize ${selected.status === s ? 'bg-brand-600 text-white' : 'border'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
