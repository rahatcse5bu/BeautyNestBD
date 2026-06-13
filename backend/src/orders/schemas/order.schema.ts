import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type OrderDocument = HydratedDocument<Order>;

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

export enum PaymentMethod {
  COD = 'cod',
  BKASH = 'bkash',
  NAGAD = 'nagad',
}

@Schema({ _id: false })
export class OrderItem {
  // 'product' = a single product line, 'bundle' = a combo pack line
  @Prop({ type: String, enum: ['product', 'bundle'], default: 'product' })
  kind: 'product' | 'bundle';

  @Prop({ type: Types.ObjectId, ref: 'Product', default: null })
  product: Types.ObjectId | null;

  @Prop({ type: Types.ObjectId, ref: 'Bundle', default: null })
  bundle: Types.ObjectId | null;

  @Prop({ required: true })
  name: string;

  @Prop()
  image: string;

  // effective per-unit price charged (after tier discount, or the combo price)
  @Prop({ required: true })
  price: number;

  @Prop({ required: true, min: 1 })
  qty: number;

  // for bundle lines: snapshot of what's inside the combo
  @Prop({
    type: [{ name: String, qty: Number, _id: false }],
    default: [],
  })
  components: { name: string; qty: number }[];
}
const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

@Schema({ timestamps: true })
export class Order {
  @Prop({ required: true, unique: true })
  orderNumber: string;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null, index: true })
  user: Types.ObjectId | null;

  @Prop({ type: [OrderItemSchema], default: [] })
  items: OrderItem[];

  @Prop({
    type: {
      fullName: String,
      phone: String,
      email: String,
      division: String,
      district: String,
      area: String,
      address: String,
      note: String,
    },
    required: true,
  })
  shipping: {
    fullName: string;
    phone: string;
    email?: string;
    division: string;
    district: string;
    area: string;
    address: string;
    note?: string;
  };

  @Prop({ type: String, enum: PaymentMethod, default: PaymentMethod.COD })
  paymentMethod: PaymentMethod;

  // mobile-banking transaction id (for bKash/Nagad)
  @Prop({ default: '' })
  paymentTxnId: string;

  @Prop({ default: false })
  isPaid: boolean;

  @Prop({ required: true })
  itemsTotal: number;

  @Prop({ required: true, default: 0 })
  shippingFee: number;

  @Prop({ required: true })
  grandTotal: number;

  @Prop({ type: String, enum: OrderStatus, default: OrderStatus.PENDING, index: true })
  status: OrderStatus;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
