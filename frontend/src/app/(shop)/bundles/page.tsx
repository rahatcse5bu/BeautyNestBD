import Link from 'next/link';
import { api } from '@/lib/api';
import { Bundle } from '@/lib/types';
import BundleCard from '@/components/BundleCard';

export const dynamic = 'force-dynamic';

export default async function BundlesPage() {
  const bundles = await api.get<Bundle[]>('/bundles').catch(() => []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-4 text-sm text-gray-500">
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <span className="mx-1">/</span>
        <span className="text-gray-700">Combo Offers</span>
      </div>

      <div className="mb-6 rounded-xl bg-gradient-to-r from-brand-500 to-brand-700 p-6 text-white">
        <h1 className="text-2xl font-bold">🎁 Combo Offers</h1>
        <p className="mt-1 text-white/90">Curated beauty bundles at special prices — buy together and save.</p>
      </div>

      {bundles.length === 0 ? (
        <div className="py-20 text-center text-gray-500">No combos available right now.</div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {bundles.map((b) => (
            <BundleCard key={b._id} bundle={b} />
          ))}
        </div>
      )}
    </div>
  );
}
