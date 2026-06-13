'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Category, ProductListResponse } from '@/lib/types';
import ProductCard from '@/components/ProductCard';

function ShopContent() {
  const router = useRouter();
  const params = useSearchParams();

  const category = params.get('category') || '';
  const subCategory = params.get('subCategory') || '';
  const search = params.get('search') || '';
  const sort = params.get('sort') || 'newest';
  const page = Number(params.get('page') || 1);
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const featured = params.get('featured') || '';

  const [tree, setTree] = useState<Category[]>([]);
  const [data, setData] = useState<ProductListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [priceMin, setPriceMin] = useState(minPrice);
  const [priceMax, setPriceMax] = useState(maxPrice);

  useEffect(() => {
    api.get<Category[]>('/categories/tree').then(setTree).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (category) qs.set('category', category);
    if (subCategory) qs.set('subCategory', subCategory);
    if (search) qs.set('search', search);
    if (sort) qs.set('sort', sort);
    if (minPrice) qs.set('minPrice', minPrice);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    if (featured) qs.set('featured', featured);
    qs.set('page', String(page));
    qs.set('limit', '12');
    api
      .get<ProductListResponse>(`/products?${qs.toString()}`)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [category, subCategory, search, sort, page, minPrice, maxPrice, featured]);

  function setParam(updates: Record<string, string | null>) {
    const qs = new URLSearchParams(params.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v === null || v === '') qs.delete(k);
      else qs.set(k, v);
    });
    if (!('page' in updates)) qs.set('page', '1');
    router.push(`/shop?${qs.toString()}`);
  }

  const activeCat = tree.find((c) => c.slug === category);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* breadcrumb */}
      <div className="mb-4 text-sm text-gray-500">
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <span className="mx-1">/</span>
        <Link href="/shop" className="hover:text-brand-600">Shop</Link>
        {activeCat && <><span className="mx-1">/</span><span className="text-gray-700">{activeCat.name}</span></>}
        {search && <><span className="mx-1">/</span><span className="text-gray-700">“{search}”</span></>}
      </div>

      <div className="flex gap-6">
        {/* sidebar filters */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="card p-4">
            <h3 className="font-semibold text-gray-800">Categories</h3>
            <ul className="mt-2 space-y-1 text-sm">
              <li>
                <Link href="/shop" className={!category ? 'font-semibold text-brand-600' : 'text-gray-600 hover:text-brand-600'}>
                  All Products
                </Link>
              </li>
              {tree.map((cat) => (
                <li key={cat._id}>
                  <Link
                    href={`/shop?category=${cat.slug}`}
                    className={category === cat.slug && !subCategory ? 'font-semibold text-brand-600' : 'text-gray-600 hover:text-brand-600'}
                  >
                    {cat.name}
                  </Link>
                  {category === cat.slug && cat.children && (
                    <ul className="ml-3 mt-1 space-y-1 border-l border-gray-100 pl-3">
                      {cat.children.map((sub) => (
                        <li key={sub._id}>
                          <Link
                            href={`/shop?category=${cat.slug}&subCategory=${sub.slug}`}
                            className={subCategory === sub.slug ? 'font-semibold text-brand-600' : 'text-gray-500 hover:text-brand-600'}
                          >
                            {sub.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>

            <h3 className="mt-5 font-semibold text-gray-800">Price Range (৳)</h3>
            <div className="mt-2 flex items-center gap-2">
              <input
                type="number"
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                placeholder="Min"
                className="input py-1.5 text-sm"
              />
              <span>–</span>
              <input
                type="number"
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                placeholder="Max"
                className="input py-1.5 text-sm"
              />
            </div>
            <button
              onClick={() => setParam({ minPrice: priceMin, maxPrice: priceMax })}
              className="btn-outline mt-2 w-full py-1.5 text-sm"
            >
              Apply
            </button>
          </div>
        </aside>

        {/* products */}
        <div className="flex-1">
          <div className="mb-4 flex items-center justify-between gap-2">
            <p className="text-sm text-gray-500">
              {data ? `${data.total} products` : 'Loading...'}
            </p>
            <select
              value={sort}
              onChange={(e) => setParam({ sort: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="newest">Newest</option>
              <option value="popular">Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="card h-72 animate-pulse bg-gray-100" />
              ))}
            </div>
          ) : data && data.items.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {data.items.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              {/* pagination */}
              {data.pages > 1 && (
                <div className="mt-8 flex justify-center gap-1">
                  {Array.from({ length: data.pages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setParam({ page: String(i + 1) })}
                      className={`h-9 w-9 rounded-lg text-sm ${
                        page === i + 1
                          ? 'bg-brand-600 text-white'
                          : 'border border-gray-300 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="py-20 text-center text-gray-500">
              <p className="text-4xl">🔍</p>
              <p className="mt-2">No products found. Try a different filter.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-gray-500">Loading shop...</div>}>
      <ShopContent />
    </Suspense>
  );
}
