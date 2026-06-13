'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Bundle, Product } from '@/lib/types';
import { formatBDT } from '@/lib/format';
import ImageUploader from '@/components/ImageUploader';

interface ItemRow {
  product: string;
  qty: number;
}

const EMPTY = {
  name: '',
  description: '',
  images: [] as string[],
  items: [] as ItemRow[],
  price: '',
  isFeatured: false,
  isActive: true,
};

export default function AdminBundles() {
  const { token } = useAuth();
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<typeof EMPTY>(EMPTY);
  const [error, setError] = useState('');

  function load() {
    if (!token) return;
    api.get<Bundle[]>('/bundles/admin/all', token).then(setBundles).catch(() => {});
    api.get<Product[]>('/products/admin/all', token).then(setProducts).catch(() => {});
  }
  useEffect(load, [token]);

  const productById = (id: string) => products.find((p) => p._id === id);

  // sum of parts for the current form, to show savings hint
  const partsSum = form.items.reduce((s, it) => {
    const p = productById(it.product);
    return s + (p ? p.price * it.qty : 0);
  }, 0);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setError('');
    setShowForm(true);
  }

  function openEdit(b: Bundle) {
    setEditing(b._id);
    setForm({
      name: b.name,
      description: b.description || '',
      images: b.images || [],
      items: b.items.map((it) => ({
        product: typeof it.product === 'object' ? it.product._id : it.product,
        qty: it.qty,
      })),
      price: String(b.price),
      isFeatured: b.isFeatured,
      isActive: b.isActive ?? true,
    });
    setError('');
    setShowForm(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const items = form.items.filter((it) => it.product && it.qty > 0);
    if (items.length === 0) {
      setError('Add at least one product to the combo');
      return;
    }
    const payload: any = {
      name: form.name,
      description: form.description || undefined,
      images: form.images,
      items,
      price: Number(form.price),
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    };
    try {
      if (editing) await api.patch(`/bundles/${editing}`, payload, token!);
      else await api.post('/bundles', payload, token!);
      setShowForm(false);
      load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this combo?')) return;
    await api.del(`/bundles/${id}`, token!);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Combo Bundles</h1>
        <button onClick={openCreate} className="btn-primary">+ Add Combo</button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {bundles.map((b) => (
          <div key={b._id} className="card overflow-hidden">
            <div className="aspect-video bg-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.images?.[0]} alt={b.name} className="h-full w-full object-cover" />
            </div>
            <div className="p-3">
              <p className="font-medium text-gray-800">{b.name}</p>
              <p className="text-sm text-gray-400">{b.items.length} items · {formatBDT(b.price)}</p>
              <div className="mt-2 flex gap-3 text-sm">
                <button onClick={() => openEdit(b)} className="text-blue-600 hover:underline">Edit</button>
                <button onClick={() => remove(b._id)} className="text-red-600 hover:underline">Delete</button>
                {b.isFeatured && <span className="ml-auto rounded bg-brand-100 px-1.5 py-0.5 text-xs text-brand-700">Featured</span>}
              </div>
            </div>
          </div>
        ))}
        {bundles.length === 0 && <p className="text-gray-400">No combos yet.</p>}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
          <form onSubmit={save} className="my-8 w-full max-w-2xl rounded-xl bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">{editing ? 'Edit' : 'Add'} Combo</h2>
              <button type="button" onClick={() => setShowForm(false)} className="text-2xl text-gray-400">×</button>
            </div>
            {error && <p className="mt-2 rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-sm text-gray-600">Combo Name *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input mt-1" placeholder="e.g. Glow Up Skincare Combo" />
              </div>

              <div>
                <label className="text-sm text-gray-600">Combo Image</label>
                <div className="mt-1">
                  <ImageUploader value={form.images} onChange={(urls) => setForm({ ...form, images: urls })} multiple max={4} />
                </div>
              </div>

              {/* products in combo */}
              <div>
                <label className="text-sm text-gray-600">Products in this Combo *</label>
                <div className="mt-1 space-y-2">
                  {form.items.map((it, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <select
                        value={it.product}
                        onChange={(e) => {
                          const items = [...form.items];
                          items[i] = { ...items[i], product: e.target.value };
                          setForm({ ...form, items });
                        }}
                        className="input flex-1 py-1.5 text-sm"
                      >
                        <option value="">Select product</option>
                        {products.map((p) => (
                          <option key={p._id} value={p._id}>{p.name} — {formatBDT(p.price)}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        value={it.qty}
                        onChange={(e) => {
                          const items = [...form.items];
                          items[i] = { ...items[i], qty: Number(e.target.value) };
                          setForm({ ...form, items });
                        }}
                        className="input w-16 py-1.5 text-sm"
                      />
                      <button type="button" onClick={() => setForm({ ...form, items: form.items.filter((_, x) => x !== i) })} className="text-red-500 hover:underline text-sm">
                        ×
                      </button>
                    </div>
                  ))}
                  <button type="button" onClick={() => setForm({ ...form, items: [...form.items, { product: '', qty: 1 }] })} className="text-sm font-medium text-brand-600 hover:underline">
                    + Add product
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-gray-600">Combo Price (৳) *</label>
                  <input required type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input mt-1" />
                </div>
                <div className="flex items-end text-sm text-gray-500">
                  {partsSum > 0 && (
                    <span>
                      Parts total: <b>{formatBDT(partsSum)}</b>
                      {Number(form.price) > 0 && Number(form.price) < partsSum && (
                        <span className="text-emerald-600"> · saves {formatBDT(partsSum - Number(form.price))}</span>
                      )}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="text-sm text-gray-600">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input mt-1" rows={2} />
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} className="accent-brand-600" />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-brand-600" />
                  Active
                </label>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-outline">Cancel</button>
              <button className="btn-primary">{editing ? 'Update' : 'Create'} Combo</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
