import {
  Controller,
  Post,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';

const MAX = 5 * 1024 * 1024; // 5MB

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('upload')
export class UploadController {
  constructor(private service: UploadService) {}

  @Post('image')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX } }))
  async single(@UploadedFile() file: Express.Multer.File) {
    const url = await this.service.uploadImage(file);
    return { url };
  }

  @Post('images')
  @UseInterceptors(FilesInterceptor('files', 6, { limits: { fileSize: MAX } }))
  async multiple(@UploadedFiles() files: Express.Multer.File[]) {
    const urls = await this.service.uploadMany(files);
    return { urls };
  }
}
