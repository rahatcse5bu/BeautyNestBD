import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class UploadService {
  private folder: string;

  constructor(private config: ConfigService) {
    cloudinary.config({
      cloud_name: this.config.get<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: this.config.get<string>('CLOUDINARY_API_KEY'),
      api_secret: this.config.get<string>('CLOUDINARY_API_SECRET'),
    });
    this.folder = this.config.get<string>('CLOUDINARY_FOLDER') || 'beautynestbd';
  }

  private get configured() {
    return (
      !!this.config.get<string>('CLOUDINARY_CLOUD_NAME') &&
      !!this.config.get<string>('CLOUDINARY_API_KEY') &&
      !!this.config.get<string>('CLOUDINARY_API_SECRET')
    );
  }

  async uploadImage(file: Express.Multer.File): Promise<string> {
    if (!this.configured) {
      throw new InternalServerErrorException(
        'Cloudinary is not configured. Set CLOUDINARY_* keys in backend/.env',
      );
    }
    if (!file) throw new BadRequestException('No file provided');
    if (!file.mimetype?.startsWith('image/')) {
      throw new BadRequestException('Only image files are allowed');
    }

    const dataUri = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    try {
      const result = await cloudinary.uploader.upload(dataUri, {
        folder: this.folder,
        resource_type: 'image',
        transformation: [{ width: 1000, height: 1000, crop: 'limit' }, { quality: 'auto' }],
      });
      return result.secure_url;
    } catch (err: any) {
      throw new InternalServerErrorException(err?.message || 'Image upload failed');
    }
  }

  async uploadMany(files: Express.Multer.File[]): Promise<string[]> {
    if (!files?.length) throw new BadRequestException('No files provided');
    return Promise.all(files.map((f) => this.uploadImage(f)));
  }
}
