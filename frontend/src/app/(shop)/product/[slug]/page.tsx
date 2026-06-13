import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { Product } from '@/lib/types';
import ProductDetail from '@/components/ProductDetail';
import ProductCard from '@/components/ProductCard';

export default async function ProductPage({ params }: { params: { slug: string } }) {
  let product: Product;
  try {
    product = await api.get<Product>(`/products/${params.slug}`);
  } catch {
    notFound();
  }

  const related = await api.get<Product[]>(`/products/${params.slug}/related`).catch(() => []);
  const cat = typeof product!.category === 'object' ? product!.category : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-4 text-sm text-gray-500">
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <span className="mx-1">/</span>
        <Link href="/shop" className="hover:text-brand-600">Shop</Link>
        {cat && (
          <>
            <span className="mx-1">/</span>
            <Link href={`/shop?category=${cat.slug}`} className="hover:text-brand-600">{cat.name}</Link>
          </>
        )}
      </div>

      <div className="card p-4 md:p-6">
        <ProductDetail product={product!} />
      </div>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold text-gray-900">You may also like</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
