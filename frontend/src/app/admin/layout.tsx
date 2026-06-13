'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/products', label: 'Products', icon: '🛍️' },
  { href: '/admin/bundles', label: 'Combos', icon: '🎁' },
  { href: '/admin/categories', label: 'Categories', icon: '📂' },
  { href: '/admin/orders', label: 'Orders', icon: '📦' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading || !user || user.role !== 'admin') {
    return <div className="flex min-h-screen items-center justify-center text-gray-500">Checking access...</div>;
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col bg-gray-900 text-gray-300 md:flex">
        <div className="p-5 text-xl font-bold text-white">
          BeautyNest<span className="text-brand-400">BD</span>
          <p className="text-xs font-normal text-gray-500">Admin Panel</p>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                  active ? 'bg-brand-600 text-white' : 'hover:bg-gray-800'
                }`}
              >
                <span>{item.icon}</span> {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3">
          <Link href="/" className="block rounded-lg px-3 py-2 text-sm hover:bg-gray-800">🏬 View Store</Link>
          <button onClick={logout} className="mt-1 w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-800">
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* mobile top nav */}
      <div className="flex flex-1 flex-col">
        <header className="flex items-center gap-3 overflow-x-auto bg-gray-900 px-4 py-3 text-sm text-gray-300 md:hidden">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={`whitespace-nowrap ${pathname === item.href ? 'text-brand-400' : ''}`}>
              {item.icon} {item.label}
            </Link>
          ))}
          <button onClick={logout} className="ml-auto whitespace-nowrap">Logout</button>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
