import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { LoggingInterceptor } from '../common/interceptors/logging.interceptor';
import { HttpProxyService } from '../common/services/http-proxy.service';
import { servicesConfig } from '../../config/services.config';

@Controller('chat')
@UseGuards(JwtAuthGuard)
@UseInterceptors(LoggingInterceptor)
export class ChatController {
  constructor(private readonly proxyService: HttpProxyService) {}

  // Conversations
  @Get('conversations')
  async getConversations(@Headers('authorization') auth: string, @Query() query: any) {
    return this.proxyService.get(
      servicesConfig.chat.url,
      `/api/v1/conversations?${new URLSearchParams(query).toString()}`,
      { Authorization: auth }
    );
  }

  @Post('conversations')
  async createConversation(@Body() body: any, @Headers('authorization') auth: string) {
    return this.proxyService.post(
      servicesConfig.chat.url,
      '/api/v1/conversations',
      body,
      { Authorization: auth }
    );
  }

  @Get('conversations/:id')
  async getConversation(@Param('id') id: string, @Headers('authorization') auth: string) {
    return this.proxyService.get(
      servicesConfig.chat.url,
      `/api/v1/conversations/${id}`,
      { Authorization: auth }
    );
  }

  @Put('conversations/:id')
  async updateConversation(
    @Param('id') id: string,
    @Body() body: any,
    @Headers('authorization') auth: string,
  ) {
    return this.proxyService.put(
      servicesConfig.chat.url,
      `/api/v1/conversations/${id}`,
      body,
      { Authorization: auth }
    );
  }

  @Delete('conversations/:id')
  async deleteConversation(@Param('id') id: string, @Headers('authorization') auth: string) {
    return this.proxyService.delete(
      servicesConfig.chat.url,
      `/api/v1/conversations/${id}`,
      { Authorization: auth }
    );
  }

  // Messages
  @Get('conversations/:id/messages')
  async getMessages(
    @Param('id') id: string,
    @Query() query: any,
    @Headers('authorization') auth: string,
  ) {
    return this.proxyService.get(
      servicesConfig.chat.url,
      `/api/v1/conversations/${id}/messages?${new URLSearchParams(query).toString()}`,
      { Authorization: auth }
    );
  }

  @Post('conversations/:id/messages')
  async sendMessage(
    @Param('id') id: string,
    @Body() body: any,
    @Headers('authorization') auth: string,
  ) {
    return this.proxyService.post(
      servicesConfig.chat.url,
      `/api/v1/conversations/${id}/messages`,
      body,
      { Authorization: auth }
    );
  }
}
