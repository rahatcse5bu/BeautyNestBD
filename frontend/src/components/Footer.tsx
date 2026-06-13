import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-gray-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="text-lg font-bold text-brand-600">BeautyNest<span className="text-gray-800">BD</span></h3>
          <p className="mt-2 text-sm text-gray-500">
            Authentic beauty & cosmetics imported from China. Delivered across all 64 districts of
            Bangladesh.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-gray-800">Shop</h4>
          <ul className="mt-3 space-y-2 text-sm text-gray-500">
            <li><Link href="/shop" className="hover:text-brand-600">All Products</Link></li>
            <li><Link href="/shop?sort=popular" className="hover:text-brand-600">Best Sellers</Link></li>
            <li><Link href="/shop?featured=true" className="hover:text-brand-600">Featured</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-gray-800">Help</h4>
          <ul className="mt-3 space-y-2 text-sm text-gray-500">
            <li><Link href="/track" className="hover:text-brand-600">Track Order</Link></li>
            <li><span>Cash on Delivery</span></li>
            <li><span>bKash / Nagad accepted</span></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-gray-800">Contact</h4>
          <ul className="mt-3 space-y-2 text-sm text-gray-500">
            <li>📞 +880 1XXX-XXXXXX</li>
            <li>✉️ support@beautynestbd.com</li>
            <li>📍 Dhaka, Bangladesh</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-100 py-4 text-center text-sm text-gray-400">
        © {new Date().getFullYear()} BeautyNestBD. All rights reserved.
      </div>
    </footer>
  );
}
