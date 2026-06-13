import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import slugify from 'slugify';
import { Product, ProductDocument } from './schemas/product.schema';
import { Category, CategoryDocument } from '../categories/schemas/category.schema';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';

export interface ProductQuery {
  category?: string; // slug
  subCategory?: string; // slug
  search?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular';
  featured?: string;
  page?: string;
  limit?: string;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private model: Model<ProductDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  private async uniqueSlug(name: string, given?: string) {
    const base = slugify(given || name, { lower: true, strict: true });
    let slug = base;
    let i = 1;
    while (await this.model.exists({ slug })) slug = `${base}-${i++}`;
    return slug;
  }

  async create(dto: CreateProductDto) {
    const slug = await this.uniqueSlug(dto.name, dto.slug);
    return this.model.create({ ...dto, slug, subCategory: dto.subCategory || null });
  }

  async findAll(q: ProductQuery) {
    const filter: any = { isActive: true };

    if (q.category) {
      const cat = await this.categoryModel.findOne({ slug: q.category }).lean();
      if (cat) filter.category = cat._id;
    }
    if (q.subCategory) {
      const sub = await this.categoryModel.findOne({ slug: q.subCategory }).lean();
      if (sub) filter.subCategory = sub._id;
    }
    if (q.featured === 'true') filter.isFeatured = true;
    if (q.search) filter.$text = { $search: q.search };
    if (q.minPrice || q.maxPrice) {
      filter.price = {};
      if (q.minPrice) filter.price.$gte = Number(q.minPrice);
      if (q.maxPrice) filter.price.$lte = Number(q.maxPrice);
    }

    const sortMap: Record<string, any> = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      popular: { sold: -1 },
    };
    const sort = sortMap[q.sort || 'newest'] || { createdAt: -1 };

    const page = Math.max(1, Number(q.page) || 1);
    const limit = Math.min(60, Math.max(1, Number(q.limit) || 12));
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.model
        .find(filter)
        .populate('category', 'name slug')
        .populate('subCategory', 'name slug')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      this.model.countDocuments(filter),
    ]);

    return { items, total, page, pages: Math.ceil(total / limit), limit };
  }

  async findBySlug(slug: string) {
    const product = await this.model
      .findOne({ slug })
      .populate('category', 'name slug')
      .populate('subCategory', 'name slug')
      .lean();
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async related(slug: string) {
    const product = await this.model.findOne({ slug }).lean();
    if (!product) return [];
    return this.model
      .find({ category: product.category, _id: { $ne: product._id }, isActive: true })
      .limit(8)
      .lean();
  }

  // admin
  async adminFindAll() {
    return this.model
      .find()
      .populate('category', 'name slug')
      .populate('subCategory', 'name slug')
      .sort({ createdAt: -1 })
      .lean();
  }

  async findById(id: string) {
    const product = await this.model.findById(id).lean();
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async update(id: string, dto: UpdateProductDto) {
    const update: any = { ...dto };
    if (dto.slug) update.slug = await this.uniqueSlug(dto.slug);
    const product = await this.model.findByIdAndUpdate(id, update, { new: true });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async remove(id: string) {
    const product = await this.model.findByIdAndDelete(id);
    if (!product) throw new NotFoundException('Product not found');
    return { deleted: true };
  }
}
