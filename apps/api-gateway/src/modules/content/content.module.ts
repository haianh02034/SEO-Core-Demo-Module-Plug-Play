import { Module } from '@nestjs/common';
import { ContentController } from './content.controller';
import { HttpProxyService } from '../common/services/http-proxy.service';

@Module({
  controllers: [ContentController],
  providers: [HttpProxyService],
})
export class ContentModule {}