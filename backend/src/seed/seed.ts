/* eslint-disable no-console */
import 'dotenv/config';
import mongoose from 'mongoose';
import * as bcrypt from 'bcryptjs';
import slugify from 'slugify';
import { UserSchema, UserRole } from '../users/schemas/user.schema';
import { CategorySchema } from '../categories/schemas/category.schema';
import { ProductSchema } from '../products/schemas/product.schema';
import { BundleSchema } from '../bundles/schemas/bundle.schema';

// Beauty categories (products imported from China) with sub-categories
const CATEGORY_TREE: Array<{
  name: string;
  image: string;
  children: string[];
}> = [
  {
    name: 'Skincare',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600',
    children: ['Face Wash & Cleanser', 'Moisturizer', 'Sunscreen', 'Serum & Essence', 'Face Mask'],
  },
  {
    name: 'Makeup',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600',
    children: ['Lipstick', 'Foundation', 'Eyeliner & Mascara', 'Blush & Highlighter', 'Compact Powder'],
  },
  {
    name: 'Haircare',
    image: 'https://images.unsplash.com/photo-1526045478516-99145907023c?w=600',
    children: ['Shampoo', 'Conditioner', 'Hair Oil', 'Hair Color', 'Hair Styling'],
  },
  {
    name: 'Fragrance',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600',
    children: ['Perfume', 'Body Mist', 'Deodorant'],
  },
  {
    name: 'Personal Care',
    image: 'https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=600',
    children: ['Body Lotion', 'Body Wash', 'Hand & Foot Care', 'Oral Care'],
  },
  {
    name: 'Beauty Tools',
    image: 'https://images.unsplash.com/photo-1583241800698-9c1d8f2c7be0?w=600',
    children: ['Makeup Brushes', 'Sponges & Puffs', 'Facial Roller', 'Mirror & Tweezers'],
  },
];

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600',
  'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600',
  'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600',
  'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600',
  'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600',
];

const BRANDS = ['Florasis', 'Perfect Diary', 'Judydoll', 'Zeesea', 'Joocyee', 'Colorkey', 'Pinkflash'];

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set in .env');

  await mongoose.connect(uri);
  console.log('✅ Connected to MongoDB');

  const User = mongoose.model('User', UserSchema);
  const Category = mongoose.model('Category', CategorySchema);
  const Product = mongoose.model('Product', ProductSchema);

  // wipe
  await Promise.all([User.deleteMany({}), Category.deleteMany({}), Product.deleteMany({})]);
  console.log('🧹 Cleared old data');

  // admin
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@beautynestbd.com';
  const adminPass = process.env.ADMIN_PASSWORD || 'admin1234';
  await User.create({
    name: 'BeautyNest Admin',
    email: adminEmail,
    password: await bcrypt.hash(adminPass, 10),
    role: UserRole.ADMIN,
  });
  console.log(`👤 Admin created -> ${adminEmail} / ${adminPass}`);

  // categories + subcategories
  let order = 0;
  const subCategories: any[] = [];
  for (const cat of CATEGORY_TREE) {
    const parent = await Category.create({
      name: cat.name,
      slug: slugify(cat.name, { lower: true, strict: true }),
      image: cat.image,
      order: order++,
      isActive: true,
    });
    for (const childName of cat.children) {
      const child = await Category.create({
        name: childName,
        slug: slugify(`${cat.name}-${childName}`, { lower: true, strict: true }),
        parent: parent._id,
        isActive: true,
      });
      subCategories.push({ child, parent });
    }
  }
  console.log(`📂 Created ${CATEGORY_TREE.length} categories + ${subCategories.length} sub-categories`);

  // products: a few per sub-category
  let productCount = 0;
  const createdProducts: any[] = [];
  for (const { child, parent } of subCategories) {
    const n = 3 + Math.floor(Math.random() * 2); // 3-4 products
    for (let i = 1; i <= n; i++) {
      const brand = rand(BRANDS);
      const name = `${brand} ${child.name} ${i}`;
      const price = 250 + Math.floor(Math.random() * 30) * 50; // 250 - 1750
      const hasDiscount = Math.random() > 0.5;
      // give ~35% of products a quantity/tiered discount
      const tiers =
        Math.random() > 0.65
          ? [
              { minQty: 2, price: Math.round(price * 0.9) },
              { minQty: 3, price: Math.round(price * 0.85) },
            ]
          : [];
      const product = await Product.create({
        name,
        slug: slugify(`${name}-${productCount}`, { lower: true, strict: true }),
        brand,
        description: `Premium quality ${child.name.toLowerCase()} imported directly from China. Authentic ${brand} product, suitable for all skin types. 100% genuine with cash on delivery available across Bangladesh.`,
        price,
        comparePrice: hasDiscount ? price + Math.floor(Math.random() * 6) * 50 + 100 : 0,
        tiers,
        images: [rand(SAMPLE_IMAGES), rand(SAMPLE_IMAGES)],
        category: parent._id,
        subCategory: child._id,
        stock: 10 + Math.floor(Math.random() * 90),
        origin: 'China',
        tags: [parent.name, child.name, brand, 'imported'],
        rating: +(3.5 + Math.random() * 1.5).toFixed(1),
        numReviews: Math.floor(Math.random() * 200),
        sold: Math.floor(Math.random() * 500),
        isActive: true,
        isFeatured: Math.random() > 0.8,
      });
      createdProducts.push(product);
      productCount++;
    }
  }
  console.log(`🛍️  Created ${productCount} products (some with quantity discounts)`);

  // combo bundles: pick 3 random products each, price at ~80% of the sum
  const Bundle = mongoose.model('Bundle', BundleSchema);
  await Bundle.deleteMany({});
  const COMBOS = [
    { name: 'Glow Up Skincare Combo', img: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600' },
    { name: 'Everyday Makeup Kit', img: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600' },
    { name: 'Hair Care Essentials Pack', img: 'https://images.unsplash.com/photo-1526045478516-99145907023c?w=600' },
    { name: 'Beauty Starter Bundle', img: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600' },
  ];
  let bundleCount = 0;
  for (const combo of COMBOS) {
    const picks = [...createdProducts].sort(() => Math.random() - 0.5).slice(0, 3);
    const sum = picks.reduce((s, p) => s + p.price, 0);
    await Bundle.create({
      name: combo.name,
      slug: slugify(`${combo.name}-${bundleCount}`, { lower: true, strict: true }),
      description: `A specially curated combo of ${picks.length} bestselling products at a discounted price. Imported from China, delivered across Bangladesh with cash on delivery.`,
      images: [combo.img],
      items: picks.map((p) => ({ product: p._id, qty: 1 })),
      price: Math.round((sum * 0.8) / 10) * 10, // ~20% off, rounded
      isActive: true,
      isFeatured: bundleCount < 2,
    });
    bundleCount++;
  }
  console.log(`🎁 Created ${bundleCount} combo bundles`);

  await mongoose.disconnect();
  console.log('🎉 Seeding complete!');
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
