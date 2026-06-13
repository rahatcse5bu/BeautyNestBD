import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import slugify from 'slugify';
import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

@Injectable()
export class CategoriesService {
  constructor(@InjectModel(Category.name) private model: Model<CategoryDocument>) {}

  private async uniqueSlug(name: string, given?: string) {
    const base = slugify(given || name, { lower: true, strict: true });
    let slug = base;
    let i = 1;
    while (await this.model.exists({ slug })) slug = `${base}-${i++}`;
    return slug;
  }

  async create(dto: CreateCategoryDto) {
    const slug = await this.uniqueSlug(dto.name, dto.slug);
    return this.model.create({ ...dto, slug, parent: dto.parent || null });
  }

  // returns top-level categories with their sub-categories nested
  async tree(): Promise<any[]> {
    const all = await this.model.find({ isActive: true }).sort({ order: 1, name: 1 }).lean();
    const parents = all.filter((c) => !c.parent);
    return parents.map((p) => ({
      ...p,
      children: all.filter((c) => String(c.parent) === String(p._id)),
    }));
  }

  async findAll() {
    return this.model.find().populate('parent', 'name slug').sort({ order: 1, name: 1 }).lean();
  }

  async findBySlug(slug: string) {
    const cat = await this.model.findOne({ slug }).lean();
    if (!cat) throw new NotFoundException('Category not found');
    return cat;
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const update: any = { ...dto };
    if (dto.slug) update.slug = await this.uniqueSlug(dto.slug);
    if (dto.parent === undefined) delete update.parent;
    const cat = await this.model.findByIdAndUpdate(id, update, { new: true });
    if (!cat) throw new NotFoundException('Category not found');
    return cat;
  }

  async remove(id: string) {
    const cat = await this.model.findByIdAndDelete(id);
    if (!cat) throw new NotFoundException('Category not found');
    // also remove sub-categories
    await this.model.deleteMany({ parent: id });
    return { deleted: true };
  }
}
