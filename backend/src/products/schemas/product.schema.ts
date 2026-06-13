import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ trim: true })
  brand: string;

  @Prop({ default: '' })
  description: string;

  // price in BDT (Taka)
  @Prop({ required: true, min: 0 })
  price: number;

  // optional original price for "discount" display
  @Prop({ min: 0, default: 0 })
  comparePrice: number;

  // quantity/tiered discount: per-unit price once qty >= minQty
  // e.g. [{ minQty: 2, price: 405 }, { minQty: 3, price: 382 }]
  @Prop({ type: [{ minQty: Number, price: Number, _id: false }], default: [] })
  tiers: { minQty: number; price: number }[];

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true, index: true })
  category: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Category', default: null, index: true })
  subCategory: Types.ObjectId | null;

  @Prop({ default: 0, min: 0 })
  stock: number;

  @Prop({ default: 'China' })
  origin: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ default: 0 })
  rating: number;

  @Prop({ default: 0 })
  numReviews: number;

  @Prop({ default: 0 })
  sold: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isFeatured: boolean;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
ProductSchema.index({ name: 'text', description: 'text', brand: 'text', tags: 'text' });
