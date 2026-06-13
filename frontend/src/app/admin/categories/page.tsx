'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Category } from '@/lib/types';
import ImageUploader from '@/components/ImageUploader';

interface AdminCategory extends Category {
  parent?: any;
}

export default function AdminCategories() {
  const { token } = useAuth();
  const [cats, setCats] = useState<AdminCategory[]>([]);
  const [form, setForm] = useState({ name: '', parent: '', image: '', description: '' });
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');

  function load() {
    api.get<AdminCategory[]>('/categories').then(setCats).catch(() => {});
  }
  useEffect(load, []);

  const parents = cats.filter((c) => !c.parent);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const payload: any = {
        name: form.name,
        image: form.image || undefined,
        description: form.description || undefined,
        parent: form.parent || undefined,
      };
      if (editing) {
        await api.patch(`/categories/${editing}`, payload, token!);
      } else {
        await api.post('/categories', payload, token!);
      }
      setForm({ name: '', parent: '', image: '', description: '' });
      setEditing(null);
      load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  function edit(c: AdminCategory) {
    setEditing(c._id);
    setForm({
      name: c.name,
      parent: c.parent?._id || c.parent || '',
      image: c.image || '',
      description: c.description || '',
    });
  }

  async function remove(id: string) {
    if (!confirm('Delete this category (and its sub-categories)?')) return;
    await api.del(`/categories/${id}`, token!);
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Categories</h1>

      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        {/* form */}
        <form onSubmit={save} className="card h-fit space-y-3 p-4">
          <h2 className="font-semibold text-gray-800">{editing ? 'Edit' : 'Add'} Category</h2>
          {error && <p className="rounded bg-red-50 p-2 text-sm text-red-600">{error}</p>}
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Category name" className="input" />
          <select value={form.parent} onChange={(e) => setForm({ ...form, parent: e.target.value })} className="input">
            <option value="">— Top-level category —</option>
            {parents.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
          <div>
            <label className="text-sm text-gray-600">Category Image</label>
            <div className="mt-1">
              <ImageUploader
                value={form.image ? [form.image] : []}
                onChange={(urls) => setForm({ ...form, image: urls[0] || '' })}
                multiple={false}
              />
            </div>
          </div>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="input" rows={2} />
          <div className="flex gap-2">
            <button className="btn-primary flex-1">{editing ? 'Update' : 'Add'}</button>
            {editing && (
              <button type="button" onClick={() => { setEditing(null); setForm({ name: '', parent: '', image: '', description: '' }); }} className="btn-outline">
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* list */}
        <div className="card p-4 lg:col-span-2">
          <h2 className="mb-3 font-semibold text-gray-800">All Categories</h2>
          <div className="space-y-3">
            {parents.map((parent) => (
              <div key={parent._id}>
                <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
                  <span className="font-semibold text-gray-800">{parent.name}</span>
                  <div className="flex gap-2 text-sm">
                    <button onClick={() => edit(parent)} className="text-blue-600 hover:underline">Edit</button>
                    <button onClick={() => remove(parent._id)} className="text-red-600 hover:underline">Delete</button>
                  </div>
                </div>
                <div className="ml-4 mt-1 space-y-1">
                  {cats.filter((c) => (c.parent?._id || c.parent) === parent._id).map((sub) => (
                    <div key={sub._id} className="flex items-center justify-between px-3 py-1 text-sm">
                      <span className="text-gray-600">↳ {sub.name}</span>
                      <div className="flex gap-2">
                        <button onClick={() => edit(sub)} className="text-blue-600 hover:underline">Edit</button>
                        <button onClick={() => remove(sub._id)} className="text-red-600 hover:underline">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
