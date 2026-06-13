export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parent?: string | null;
  isActive: boolean;
  children?: Category[];
}

export interface Tier {
  minQty: number;
  price: number;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  brand?: string;
  description: string;
  price: number;
  comparePrice: number;
  tiers: Tier[];
  images: string[];
  category: Category | string;
  subCategory?: Category | string | null;
  stock: number;
  origin: string;
  tags: string[];
  rating: number;
  numReviews: number;
  sold: number;
  isFeatured: boolean;
}

export interface BundleItem {
  product: Product | string;
  qty: number;
}

export interface Bundle {
  _id: string;
  name: string;
  slug: string;
  description: string;
  images: string[];
  items: BundleItem[];
  price: number;
  sold: number;
  isFeatured: boolean;
  isActive?: boolean;
}

export interface ProductListResponse {
  items: Product[];
  total: number;
  page: number;
  pages: number;
  limit: number;
}

export interface CartItem {
  kind: 'product' | 'bundle';
  id: string; // product id or bundle id
  slug: string;
  name: string;
  image: string;
  price: number; // base unit price (product) or combo price (bundle)
  stock: number; // max purchasable units
  qty: number;
  tiers?: Tier[]; // product quantity-discount tiers
  components?: { name: string; qty: number; image?: string; slug?: string; price?: number }[]; // bundle contents
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface Order {
  _id: string;
  orderNumber: string;
  items: Array<{
    kind?: 'product' | 'bundle';
    product?: string | null;
    bundle?: string | null;
    name: string;
    image: string;
    price: number;
    qty: number;
    components?: { name: string; qty: number }[];
  }>;
  shipping: {
    fullName: string;
    phone: string;
    division: string;
    district: string;
    area: string;
    address: string;
    note?: string;
  };
  paymentMethod: 'cod' | 'bkash' | 'nagad';
  paymentTxnId?: string;
  isPaid: boolean;
  itemsTotal: number;
  shippingFee: number;
  grandTotal: number;
  status: OrderStatus;
  createdAt: string;
}
