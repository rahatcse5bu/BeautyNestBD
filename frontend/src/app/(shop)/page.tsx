import Link from 'next/link';
import { api } from '@/lib/api';
import { Bundle, Category, Product, ProductListResponse } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import BundleCard from '@/components/BundleCard';

async function getData() {
  const [tree, featured, popular, newest, bundles] = await Promise.all([
    api.get<Category[]>('/categories/tree').catch(() => []),
    api.get<ProductListResponse>('/products?featured=true&limit=8').catch(() => null),
    api.get<ProductListResponse>('/products?sort=popular&limit=10').catch(() => null),
    api.get<ProductListResponse>('/products?sort=newest&limit=10').catch(() => null),
    api.get<Bundle[]>('/bundles?featured=true').catch(() => []),
  ]);
  return {
    tree,
    featured: featured?.items || [],
    popular: popular?.items || [],
    newest: newest?.items || [],
    bundles: bundles || [],
  };
}

function Section({ title, href, products }: { title: string; href: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
        <Link href={href} className="text-sm font-medium text-brand-600 hover:underline">
          View all →
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {products.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const { tree, featured, popular, newest, bundles } = await getData();

  return (
    <div>
      {/* hero */}
      <section className="bg-gradient-to-r from-brand-500 to-brand-700 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-12 md:flex-row md:py-16">
          <div className="flex-1 text-center md:text-left">
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
              🇨🇳 Imported from China · 🇧🇩 Delivered in Bangladesh
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight md:text-5xl">
              Authentic Beauty,<br />Delivered to Your Door
            </h1>
            <p className="mt-3 text-white/90">
              Skincare, makeup, haircare & more from top brands. Cash on Delivery available across
              all 64 districts.
            </p>
            <div className="mt-6 flex justify-center gap-3 md:justify-start">
              <Link href="/shop" className="rounded-lg bg-white px-6 py-3 font-semibold text-brand-700 hover:bg-gray-100">
                Shop Now
              </Link>
              <Link href="/shop?sort=popular" className="rounded-lg border border-white px-6 py-3 font-semibold text-white hover:bg-white/10">
                Best Sellers
              </Link>
            </div>
          </div>
          <div className="flex-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800"
              alt="Beauty products"
              className="mx-auto max-h-72 rounded-2xl object-cover shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* trust badges */}
      <section className="border-b border-gray-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 text-center text-sm md:grid-cols-4">
          <div>🚚 <b>Cash on Delivery</b><p className="text-gray-500">Pay when you receive</p></div>
          <div>✅ <b>100% Authentic</b><p className="text-gray-500">Genuine imported products</p></div>
          <div>💳 <b>bKash / Nagad</b><p className="text-gray-500">Mobile banking accepted</p></div>
          <div>↩️ <b>Easy Returns</b><p className="text-gray-500">7-day return policy</p></div>
        </div>
      </section>

      {/* categories */}
      <section className="mx-auto max-w-7xl px-4 py-8">
        <h2 className="mb-4 text-xl font-bold text-gray-900">Shop by Category</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {tree.map((cat) => (
            <Link
              key={cat._id}
              href={`/shop?category=${cat.slug}`}
              className="card group flex flex-col items-center overflow-hidden p-3 text-center transition hover:shadow-md"
            >
              <div className="h-16 w-16 overflow-hidden rounded-full bg-brand-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cat.image} alt={cat.name} className="h-full w-full object-cover" />
              </div>
              <span className="mt-2 text-sm font-medium text-gray-700 group-hover:text-brand-600">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* combo offers */}
      {bundles.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">🎁 Combo Offers</h2>
            <Link href="/bundles" className="text-sm font-medium text-brand-600 hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {bundles.map((b) => (
              <BundleCard key={b._id} bundle={b} />
            ))}
          </div>
        </section>
      )}

      <Section title="✨ Featured Products" href="/shop?featured=true" products={featured} />
      <Section title="🔥 Best Sellers" href="/shop?sort=popular" products={popular} />
      <Section title="🆕 New Arrivals" href="/shop?sort=newest" products={newest} />
    </div>
  );
}
