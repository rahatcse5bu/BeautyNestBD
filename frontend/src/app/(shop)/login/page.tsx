'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';

export default function LoginPage() {
  const { login, register } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register(form.name, form.email, form.password, form.phone);
      router.push(user.role === 'admin' ? '/admin' : '/');
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="card p-6">
        <h1 className="text-center text-2xl font-bold text-gray-900">
          {mode === 'login' ? 'Welcome Back' : 'Create Account'}
        </h1>
        <p className="mt-1 text-center text-sm text-gray-500">
          {mode === 'login' ? 'Login to your BeautyNestBD account' : 'Join BeautyNestBD today'}
        </p>

        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

        <form onSubmit={submit} className="mt-5 space-y-3">
          {mode === 'register' && (
            <>
              <input required value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Full Name" className="input" />
              <input value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="Phone (01XXXXXXXXX)" className="input" />
            </>
          )}
          <input required type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="Email" className="input" />
          <input required type="password" value={form.password} onChange={(e) => update('password', e.target.value)} placeholder="Password" className="input" />
          <button disabled={loading} className="btn-primary w-full">
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
            className="font-medium text-brand-600 hover:underline"
          >
            {mode === 'login' ? 'Register' : 'Login'}
          </button>
        </p>
        <p className="mt-3 text-center text-xs text-gray-400">
          <Link href="/shop" className="hover:underline">← Continue as guest</Link>
        </p>
      </div>
    </div>
  );
}
