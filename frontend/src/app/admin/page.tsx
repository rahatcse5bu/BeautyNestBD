'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Order, Product } from '@/lib/types';
import { formatBDT } from '@/lib/format';

interface Stats {
  totalOrders: number;
  pendingOrders: number;
  revenue: number;
}

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!token) return;
    api.get<Stats>('/orders/admin/stats', token).then(setStats).catch(() => {});
    api.get<Order[]>('/orders/admin/all', token).then((o) => setOrders(o.slice(0, 5))).catch(() => {});
    api.get<Product[]>('/products/admin/all', token).then(setProducts).catch(() => {});
  }, [token]);

  const lowStock = products.filter((p) => p.stock <= 5);

  const cards = [
    { label: 'Total Orders', value: stats?.totalOrders ?? '—', icon: '📦', color: 'bg-blue-500' },
    { label: 'Pending Orders', value: stats?.pendingOrders ?? '—', icon: '⏳', color: 'bg-amber-500' },
    { label: 'Total Revenue', value: stats ? formatBDT(stats.revenue) : '—', icon: '💰', color: 'bg-green-500' },
    { label: 'Total Products', value: products.length || '—', icon: '🛍️', color: 'bg-brand-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card flex items-center gap-4 p-4">
            <div className={`flex h-12 w-12 items-center justify-center rounded-lg text-2xl text-white ${c.color}`}>
              {c.icon}
            </div>
            <div>
              <p className="text-sm text-gray-500">{c.label}</p>
              <p className="text-xl font-bold text-gray-900">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* recent orders */}
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Recent Orders</h2>
            <Link href="/admin/orders" className="text-sm text-brand-600 hover:underline">View all</Link>
          </div>
          <div className="mt-3 space-y-2">
            {orders.length === 0 && <p className="text-sm text-gray-400">No orders yet.</p>}
            {orders.map((o) => (
              <div key={o._id} className="flex items-center justify-between border-b border-gray-50 pb-2 text-sm">
                <div>
                  <p className="font-medium text-gray-800">{o.orderNumber}</p>
                  <p className="text-xs text-gray-400">{o.shipping.fullName}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatBDT(o.grandTotal)}</p>
                  <span className="text-xs capitalize text-brand-600">{o.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* low stock */}
        <div className="card p-4">
          <h2 className="font-semibold text-gray-800">⚠️ Low Stock Alert</h2>
          <div className="mt-3 space-y-2">
            {lowStock.length === 0 && <p className="text-sm text-gray-400">All products well stocked.</p>}
            {lowStock.map((p) => (
              <div key={p._id} className="flex items-center justify-between text-sm">
                <span className="line-clamp-1 text-gray-700">{p.name}</span>
                <span className={`font-medium ${p.stock === 0 ? 'text-red-600' : 'text-amber-600'}`}>
                  {p.stock} left
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
