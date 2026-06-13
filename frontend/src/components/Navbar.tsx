'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Category } from '@/lib/types';
import { useCart } from '@/lib/cart-context';
import { useAuth } from '@/lib/auth-context';

export default function Navbar() {
  const router = useRouter();
  const { count } = useCart();
  const { user, logout } = useAuth();
  const [tree, setTree] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [openMenu, setOpenMenu] = useState(false);

  useEffect(() => {
    api.get<Category[]>('/categories/tree').then(setTree).catch(() => {});
  }, []);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    if (search.trim()) router.push(`/shop?search=${encodeURIComponent(search.trim())}`);
  }

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {/* top bar */}
      <div className="bg-brand-600 text-center text-xs text-white">
        <p className="py-1.5">
          🚚 ফ্রি ডেলিভারি ৳২০০০+ অর্ডারে · ক্যাশ অন ডেলিভারি সারা বাংলাদেশে
        </p>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        {/* mobile menu toggle */}
        <button
          className="lg:hidden"
          onClick={() => setOpenMenu((v) => !v)}
          aria-label="Menu"
        >
          <span className="text-2xl">☰</span>
        </button>

        <Link href="/" className="shrink-0 text-xl font-extrabold text-brand-600">
          BeautyNest<span className="text-gray-800">BD</span>
        </Link>

        {/* search */}
        <form onSubmit={onSearch} className="hidden flex-1 md:block">
          <div className="relative mx-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for products, brands..."
              className="input pr-12"
            />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md bg-brand-600 px-3 py-1.5 text-sm text-white"
            >
              🔍
            </button>
          </div>
        </form>

        <div className="ml-auto flex items-center gap-4">
          <Link href="/track" className="hidden text-sm text-gray-600 hover:text-brand-600 sm:block">
            Track Order
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 text-sm sm:flex">
              <span className="text-gray-600">Hi, {user.name.split(' ')[0]}</span>
              {user.role === 'admin' && (
                <Link href="/admin" className="text-brand-600 hover:underline">
                  Admin
                </Link>
              )}
              <button onClick={logout} className="text-gray-400 hover:text-brand-600">
                Logout
              </button>
            </div>
          ) : (
            <Link href="/login" className="hidden text-sm text-gray-600 hover:text-brand-600 sm:block">
              Login
            </Link>
          )}

          <Link href="/cart" className="relative">
            <span className="text-2xl">🛒</span>
            {count > 0 && (
              <span className="absolute -right-2 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* mobile search */}
      <form onSubmit={onSearch} className="px-4 pb-3 md:hidden">
        <div className="relative">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="input pr-12"
          />
          <button
            type="submit"
            className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md bg-brand-600 px-3 py-1.5 text-sm text-white"
          >
            🔍
          </button>
        </div>
      </form>

      {/* category strip */}
      <nav className="border-t border-gray-100 bg-white">
        <div className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4">
          <Link
            href="/shop"
            className="whitespace-nowrap px-3 py-2.5 text-sm font-medium text-gray-700 hover:text-brand-600"
          >
            All
          </Link>
          <Link
            href="/bundles"
            className="whitespace-nowrap px-3 py-2.5 text-sm font-bold text-brand-600 hover:text-brand-700"
          >
            🎁 Combos
          </Link>
          {tree.map((cat) => (
            <div key={cat._id} className="group relative">
              <Link
                href={`/shop?category=${cat.slug}`}
                className="block whitespace-nowrap px-3 py-2.5 text-sm font-medium text-gray-700 hover:text-brand-600"
              >
                {cat.name}
              </Link>
              {cat.children && cat.children.length > 0 && (
                <div className="absolute left-0 top-full z-50 hidden min-w-[200px] rounded-lg border border-gray-100 bg-white p-2 shadow-lg group-hover:block">
                  {cat.children.map((sub) => (
                    <Link
                      key={sub._id}
                      href={`/shop?category=${cat.slug}&subCategory=${sub.slug}`}
                      className="block rounded px-3 py-1.5 text-sm text-gray-600 hover:bg-brand-50 hover:text-brand-600"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </nav>

      {/* mobile drawer */}
      {openMenu && (
        <div className="border-t border-gray-100 bg-white lg:hidden">
          <div className="max-h-[60vh] overflow-y-auto p-4">
            {tree.map((cat) => (
              <div key={cat._id} className="mb-3">
                <Link
                  href={`/shop?category=${cat.slug}`}
                  onClick={() => setOpenMenu(false)}
                  className="font-semibold text-gray-800"
                >
                  {cat.name}
                </Link>
                <div className="mt-1 flex flex-wrap gap-2">
                  {cat.children?.map((sub) => (
                    <Link
                      key={sub._id}
                      href={`/shop?category=${cat.slug}&subCategory=${sub.slug}`}
                      onClick={() => setOpenMenu(false)}
                      className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
