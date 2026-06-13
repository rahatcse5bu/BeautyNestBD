import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument, PaymentMethod } from './schemas/order.schema';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { Bundle, BundleDocument } from '../bundles/schemas/bundle.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto/order.dto';
import { MailService } from '../mail/mail.service';
import { unitPriceForQty } from '../common/pricing';

// Inside Dhaka: 60 BDT, outside Dhaka: 120 BDT. Free over 2000 BDT.
const DHAKA = 'dhaka';
function shippingFeeFor(division: string, itemsTotal: number) {
  if (itemsTotal >= 2000) return 0;
  return (division || '').toLowerCase().includes(DHAKA) ? 60 : 120;
}

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private model: Model<OrderDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Bundle.name) private bundleModel: Model<BundleDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private mail: MailService,
  ) {}

  /** Resolve the best email for an order: explicit shipping email, else the account email. */
  private async resolveEmail(order: OrderDocument): Promise<string | undefined> {
    if (order.shipping?.email) return order.shipping.email;
    if (order.user) {
      const user = await this.userModel.findById(order.user).select('email').lean();
      return user?.email;
    }
    return undefined;
  }

  private genOrderNumber() {
    const rand = Math.floor(100000 + Math.random() * 900000);
    return `BN${Date.now().toString().slice(-7)}${rand}`;
  }

  async create(dto: CreateOrderDto, userId?: string) {
    if (!dto.items?.length) throw new BadRequestException('Cart is empty');

    // build line items from DB prices (never trust client price).
    // accumulate the stock we need to decrement per product across all lines.
    const items: any[] = [];
    let itemsTotal = 0;
    const stockDec = new Map<string, number>(); // productId -> total qty to remove

    const needStock = (id: any, qty: number) =>
      stockDec.set(String(id), (stockDec.get(String(id)) || 0) + qty);

    for (const line of dto.items) {
      if (line.bundle) {
        // ---- combo / bundle line ----
        const bundle = await this.bundleModel.findById(line.bundle);
        if (!bundle || !bundle.isActive) {
          throw new BadRequestException(`Bundle unavailable: ${line.bundle}`);
        }
        const components: { name: string; qty: number }[] = [];
        for (const comp of bundle.items) {
          const product = await this.productModel.findById(comp.product);
          if (!product || !product.isActive) {
            throw new BadRequestException(`A product in "${bundle.name}" is unavailable`);
          }
          const needed = comp.qty * line.qty;
          if (product.stock < needed) {
            throw new BadRequestException(`Not enough stock for ${product.name} (in ${bundle.name})`);
          }
          needStock(product._id, needed);
          components.push({ name: product.name, qty: comp.qty });
        }
        itemsTotal += bundle.price * line.qty;
        items.push({
          kind: 'bundle',
          bundle: bundle._id,
          product: null,
          name: bundle.name,
          image: bundle.images?.[0] || '',
          price: bundle.price,
          qty: line.qty,
          components,
        });
        await this.bundleModel.updateOne({ _id: bundle._id }, { $inc: { sold: line.qty } });
      } else if (line.product) {
        // ---- single product line (with tiered pricing) ----
        const product = await this.productModel.findById(line.product);
        if (!product || !product.isActive) {
          throw new BadRequestException(`Product unavailable: ${line.product}`);
        }
        if (product.stock < line.qty) {
          throw new BadRequestException(`Not enough stock for ${product.name}`);
        }
        const unit = unitPriceForQty(product.price, product.tiers, line.qty);
        itemsTotal += unit * line.qty;
        needStock(product._id, line.qty);
        items.push({
          kind: 'product',
          product: product._id,
          bundle: null,
          name: product.name,
          image: product.images?.[0] || '',
          price: unit,
          qty: line.qty,
          components: [],
        });
      } else {
        throw new BadRequestException('Each item must reference a product or a bundle');
      }
    }

    if (dto.paymentMethod !== PaymentMethod.COD && !dto.paymentTxnId) {
      throw new BadRequestException('Transaction ID required for mobile banking payment');
    }

    const shippingFee = shippingFeeFor(dto.shipping.division, itemsTotal);
    const grandTotal = itemsTotal + shippingFee;

    const order = await this.model.create({
      orderNumber: this.genOrderNumber(),
      user: userId || null,
      items,
      shipping: dto.shipping,
      paymentMethod: dto.paymentMethod,
      paymentTxnId: dto.paymentTxnId || '',
      isPaid: dto.paymentMethod !== PaymentMethod.COD ? true : false,
      itemsTotal,
      shippingFee,
      grandTotal,
    });

    // decrement stock + bump sold counts (aggregated across product & bundle lines)
    for (const [productId, qty] of stockDec) {
      await this.productModel.updateOne(
        { _id: productId },
        { $inc: { stock: -qty, sold: qty } },
      );
    }

    // notify customer + admin (non-blocking, never throws)
    const email = await this.resolveEmail(order);
    this.mail.notifyOrderPlaced(order, email);

    return order;
  }

  async myOrders(userId: string) {
    return this.model.find({ user: userId }).sort({ createdAt: -1 }).lean();
  }

  async findByNumber(orderNumber: string) {
    const order = await this.model.findOne({ orderNumber }).lean();
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  // admin
  async findAll(status?: string) {
    const filter: any = {};
    if (status) filter.status = status;
    return this.model.find(filter).sort({ createdAt: -1 }).lean();
  }

  async findById(id: string) {
    const order = await this.model.findById(id).lean();
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto) {
    const order = await this.model.findByIdAndUpdate(id, { status: dto.status }, { new: true });
    if (!order) throw new NotFoundException('Order not found');

    // notify customer of the status change (non-blocking, never throws)
    const email = await this.resolveEmail(order);
    this.mail.notifyStatusChanged(order, email);

    return order;
  }

  async stats() {
    const [totalOrders, pending, revenueAgg] = await Promise.all([
      this.model.countDocuments(),
      this.model.countDocuments({ status: 'pending' }),
      this.model.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$grandTotal' } } },
      ]),
    ]);
    return {
      totalOrders,
      pendingOrders: pending,
      revenue: revenueAgg[0]?.total || 0,
    };
  }
}
