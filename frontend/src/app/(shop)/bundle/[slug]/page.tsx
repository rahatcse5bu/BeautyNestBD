import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { Bundle } from '@/lib/types';
import BundleDetail from '@/components/BundleDetail';

export const dynamic = 'force-dynamic';

export default async function BundlePage({ params }: { params: { slug: string } }) {
  let bundle: Bundle;
  try {
    bundle = await api.get<Bundle>(`/bundles/${params.slug}`);
  } catch {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-4 text-sm text-gray-500">
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <span className="mx-1">/</span>
        <Link href="/bundles" className="hover:text-brand-600">Combo Offers</Link>
      </div>

      <div className="card p-4 md:p-6">
        <BundleDetail bundle={bundle!} />
      </div>
    </div>
  );
}
