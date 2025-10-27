import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Headers,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { LoggingInterceptor } from '../common/interceptors/logging.interceptor';
import { HttpProxyService } from '../common/services/http-proxy.service';
import { servicesConfig } from '../../config/services.config';
import FormData from 'form-data';

@Controller('media')
@UseGuards(JwtAuthGuard)
@UseInterceptors(LoggingInterceptor)
export class MediaController {
  constructor(private readonly proxyService: HttpProxyService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Headers('authorization') auth: string,
  ) {
    // Forward file to media service
    const formData = new FormData();
    formData.append('file', file.buffer, {
      filename: file.originalname,
      contentType: file.mimetype,
    });

    return this.proxyService.post(servicesConfig.media.url, '/api/v1/upload', formData, {
      Authorization: auth,
      ...formData.getHeaders(),
    });
  }

  @Get(':id')
  async getFile(@Param('id') id: string, @Headers('authorization') auth: string) {
    return this.proxyService.get(servicesConfig.media.url, `/api/v1/media/${id}`, {
      Authorization: auth,
    });
  }

  @Delete(':id')
  async deleteFile(@Param('id') id: string, @Headers('authorization') auth: string) {
    return this.proxyService.delete(servicesConfig.media.url, `/api/v1/media/${id}`, {
      Authorization: auth,
    });
  }
}
