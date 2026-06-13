import type { Metadata } from 'next';
import { Hind_Siliguri } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/lib/cart-context';
import { AuthProvider } from '@/lib/auth-context';

const hind = Hind_Siliguri({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin', 'bengali'],
  variable: '--font-hind',
});

export const metadata: Metadata = {
  title: 'BeautyNestBD — Imported Beauty Products in Bangladesh',
  description:
    'Authentic beauty & cosmetics imported from China. Skincare, makeup, haircare & more. Cash on Delivery across Bangladesh.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={hind.variable}>
      <body>
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
