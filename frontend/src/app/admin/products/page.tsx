'use client';

import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Category, Product } from '@/lib/types';
import { formatBDT } from '@/lib/format';
import ImageUploader from '@/components/ImageUploader';

const EMPTY = {
  name: '',
  brand: '',
  description: '',
  price: '',
  comparePrice: '',
  stock: '',
  category: '',
  subCategory: '',
  images: [] as string[],
  tiers: [] as { minQty: number; price: number }[],
  isFeatured: false,
  isActive: true,
};

export default function AdminProducts() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<typeof EMPTY>(EMPTY);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  function load() {
    if (!token) return;
    api.get<Product[]>('/products/admin/all', token).then(setProducts).catch(() => {});
  }
  useEffect(load, [token]);
  useEffect(() => {
    api.get<Category[]>('/categories').then(setCats).catch(() => {});
  }, []);

  const parents = cats.filter((c) => !c.parent);
  const subs = useMemo(
    () => cats.filter((c) => (c.parent?._id || c.parent) === form.category),
    [cats, form.category],
  );

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setError('');
    setShowForm(true);
  }

  function openEdit(p: Product) {
    setEditing(p._id);
    setForm({
      name: p.name,
      brand: p.brand || '',
      description: p.description,
      price: String(p.price),
      comparePrice: p.comparePrice ? String(p.comparePrice) : '',
      stock: String(p.stock),
      category: typeof p.category === 'object' ? p.category._id : p.category,
      subCategory: p.subCategory ? (typeof p.subCategory === 'object' ? p.subCategory._id : p.subCategory) : '',
      images: p.images,
      tiers: p.tiers || [],
      isFeatured: p.isFeatured,
      isActive: (p as any).isActive ?? true,
    });
    setError('');
    setShowForm(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const payload: any = {
      name: form.name,
      brand: form.brand || undefined,
      description: form.description,
      price: Number(form.price),
      comparePrice: form.comparePrice ? Number(form.comparePrice) : 0,
      stock: Number(form.stock),
      category: form.category,
      subCategory: form.subCategory || undefined,
      images: form.images,
      tiers: form.tiers
        .filter((t) => Number(t.minQty) >= 2 && Number(t.price) > 0)
        .map((t) => ({ minQty: Number(t.minQty), price: Number(t.price) })),
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    };
    try {
      if (editing) await api.patch(`/products/${editing}`, payload, token!);
      else await api.post('/products', payload, token!);
      setShowForm(false);
      load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this product?')) return;
    await api.del(`/products/${id}`, token!);
    load();
  }

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <button onClick={openCreate} className="btn-primary">+ Add Product</button>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search products..."
        className="input mt-4 max-w-sm"
      />

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50 text-gray-500">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p._id} className="border-b border-gray-50">
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.images?.[0]} alt="" className="h-10 w-10 rounded object-cover" />
                    <div>
                      <p className="line-clamp-1 font-medium text-gray-800">{p.name}</p>
                      <p className="text-xs text-gray-400">{p.brand}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3 font-medium">{formatBDT(p.price)}</td>
                <td className="p-3">
                  <span className={p.stock <= 5 ? 'text-red-600' : ''}>{p.stock}</span>
                </td>
                <td className="p-3">
                  {p.isFeatured && <span className="mr-1 rounded bg-brand-100 px-1.5 py-0.5 text-xs text-brand-700">Featured</span>}
                  <span className={`rounded px-1.5 py-0.5 text-xs ${(p as any).isActive !== false ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {(p as any).isActive !== false ? 'Active' : 'Hidden'}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button onClick={() => openEdit(p)} className="mr-2 text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => remove(p._id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="p-6 text-center text-gray-400">No products found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
          <form onSubmit={save} className="my-8 w-full max-w-2xl rounded-xl bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">{editing ? 'Edit' : 'Add'} Product</h2>
              <button type="button" onClick={() => setShowForm(false)} className="text-2xl text-gray-400">×</button>
            </div>
            {error && <p className="mt-2 rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-sm text-gray-600">Product Name *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input mt-1" />
              </div>
              <div>
                <label className="text-sm text-gray-600">Brand</label>
                <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input mt-1" />
              </div>
              <div>
                <label className="text-sm text-gray-600">Category *</label>
                <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value, subCategory: '' })} className="input mt-1">
                  <option value="">Select category</option>
                  {parents.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600">Sub-category</label>
                <select value={form.subCategory} onChange={(e) => setForm({ ...form, subCategory: e.target.value })} className="input mt-1" disabled={!form.category}>
                  <option value="">None</option>
                  {subs.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600">Price (৳) *</label>
                <input required type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input mt-1" />
              </div>
              <div>
                <label className="text-sm text-gray-600">Compare Price (৳)</label>
                <input type="number" value={form.comparePrice} onChange={(e) => setForm({ ...form, comparePrice: e.target.value })} className="input mt-1" />
              </div>
              <div>
                <label className="text-sm text-gray-600">Stock *</label>
                <input required type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input mt-1" />
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm text-gray-600">Product Images</label>
                <div className="mt-1">
                  <ImageUploader
                    value={form.images}
                    onChange={(urls) => setForm({ ...form, images: urls })}
                    multiple
                    max={6}
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm text-gray-600">Quantity Discounts (buy more, save more)</label>
                <div className="mt-1 space-y-2">
                  {form.tiers.map((t, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <span className="text-gray-500">Buy</span>
                      <input
                        type="number"
                        min={2}
                        value={t.minQty || ''}
                        onChange={(e) => {
                          const tiers = [...form.tiers];
                          tiers[i] = { ...tiers[i], minQty: Number(e.target.value) };
                          setForm({ ...form, tiers });
                        }}
                        className="input w-20 py-1.5"
                        placeholder="qty"
                      />
                      <span className="text-gray-500">+ pcs → ৳</span>
                      <input
                        type="number"
                        min={0}
                        value={t.price || ''}
                        onChange={(e) => {
                          const tiers = [...form.tiers];
                          tiers[i] = { ...tiers[i], price: Number(e.target.value) };
                          setForm({ ...form, tiers });
                        }}
                        className="input w-28 py-1.5"
                        placeholder="price/pc"
                      />
                      <span className="text-gray-400">each</span>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, tiers: form.tiers.filter((_, x) => x !== i) })}
                        className="text-red-500 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, tiers: [...form.tiers, { minQty: 2, price: 0 }] })}
                    className="text-sm font-medium text-brand-600 hover:underline"
                  >
                    + Add discount tier
                  </button>
                  <p className="text-xs text-gray-400">Example: Buy 2+ → ৳405 each, Buy 3+ → ৳382 each. Leave empty for no quantity discount.</p>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="text-sm text-gray-600">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input mt-1" rows={3} />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} className="accent-brand-600" />
                Featured product
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-brand-600" />
                Active (visible in store)
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="btn-outline">Cancel</button>
              <button className="btn-primary">{editing ? 'Update' : 'Create'} Product</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
