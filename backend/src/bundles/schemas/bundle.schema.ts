import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type BundleDocument = HydratedDocument<Bundle>;

@Schema({ _id: false })
export class BundleItem {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  product: Types.ObjectId;

  @Prop({ required: true, min: 1, default: 1 })
  qty: number;
}
const BundleItemSchema = SchemaFactory.createForClass(BundleItem);

@Schema({ timestamps: true })
export class Bundle {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  // the products included in this combo and how many of each
  @Prop({ type: [BundleItemSchema], default: [] })
  items: BundleItem[];

  // the special combo price in BDT (usually less than the sum of parts)
  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ default: 0 })
  sold: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isFeatured: boolean;
}

export const BundleSchema = SchemaFactory.createForClass(Bundle);
