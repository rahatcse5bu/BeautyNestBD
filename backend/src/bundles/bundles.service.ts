import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import slugify from 'slugify';
import { Bundle, BundleDocument } from './schemas/bundle.schema';
import { CreateBundleDto, UpdateBundleDto } from './dto/bundle.dto';

const POPULATE = {
  path: 'items.product',
  select: 'name slug price images stock isActive',
};

@Injectable()
export class BundlesService {
  constructor(@InjectModel(Bundle.name) private model: Model<BundleDocument>) {}

  private async uniqueSlug(name: string, given?: string) {
    const base = slugify(given || name, { lower: true, strict: true });
    let slug = base;
    let i = 1;
    while (await this.model.exists({ slug })) slug = `${base}-${i++}`;
    return slug;
  }

  async create(dto: CreateBundleDto) {
    const slug = await this.uniqueSlug(dto.name, dto.slug);
    return this.model.create({ ...dto, slug });
  }

  async findAll(featured?: string): Promise<any[]> {
    const filter: any = { isActive: true };
    if (featured === 'true') filter.isFeatured = true;
    return this.model.find(filter).populate(POPULATE).sort({ createdAt: -1 }).lean();
  }

  async findBySlug(slug: string) {
    const bundle = await this.model.findOne({ slug }).populate(POPULATE).lean();
    if (!bundle) throw new NotFoundException('Bundle not found');
    return bundle;
  }

  // admin
  async adminFindAll(): Promise<any[]> {
    return this.model.find().populate(POPULATE).sort({ createdAt: -1 }).lean();
  }

  async update(id: string, dto: UpdateBundleDto) {
    const update: any = { ...dto };
    if (dto.slug) update.slug = await this.uniqueSlug(dto.slug);
    const bundle = await this.model.findByIdAndUpdate(id, update, { new: true });
    if (!bundle) throw new NotFoundException('Bundle not found');
    return bundle;
  }

  async remove(id: string) {
    const bundle = await this.model.findByIdAndDelete(id);
    if (!bundle) throw new NotFoundException('Bundle not found');
    return { deleted: true };
  }
}
