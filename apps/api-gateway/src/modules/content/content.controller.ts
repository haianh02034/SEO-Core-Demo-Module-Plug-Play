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

@Controller('content')
@UseInterceptors(LoggingInterceptor) 
@UseGuards(JwtAuthGuard)
export class ContentController {
  constructor(private readonly proxyService: HttpProxyService) {}

  // Articles
  @Get('articles')
  async getArticles(@Query() query: any, @Headers('authorization') auth: string) {
    return this.proxyService.get(
      servicesConfig.content.url,
      '/api/v1/articles',
      { Authorization: auth },
      query
    );
  }

  @Get('articles/:id')
  async getArticle(@Param('id') id: string, @Headers('authorization') auth: string) {
    return this.proxyService.get(
      servicesConfig.content.url,
      `/api/v1/articles/${id}`,
      { Authorization: auth }
    );
  }

  @Post('articles')
  async createArticle(@Body() body: any, @Headers('authorization') auth: string) {
    return this.proxyService.post(
      servicesConfig.content.url,
      '/api/v1/articles',
      body,
      { Authorization: auth }
    );
  }

  @Put('articles/:id')
  async updateArticle(
    @Param('id') id: string,
    @Body() body: any,
    @Headers('authorization') auth: string
  ) {
    return this.proxyService.put(
      servicesConfig.content.url,
      `/api/v1/articles/${id}`,
      body,
      { Authorization: auth }
    );
  }

  @Delete('articles/:id')
  async deleteArticle(@Param('id') id: string, @Headers('authorization') auth: string) {
    return this.proxyService.delete(
      servicesConfig.content.url,
      `/api/v1/articles/${id}`,
      { Authorization: auth }
    );
  }

  // Categories
  @Get('categories')
  async getCategories(@Headers('authorization') auth: string) {
    return this.proxyService.get(
      servicesConfig.content.url,
      '/api/v1/categories',
      { Authorization: auth }
    );
  }

  @Post('categories')
  async createCategory(@Body() body: any, @Headers('authorization') auth: string) {
    return this.proxyService.post(
      servicesConfig.content.url,
      '/api/v1/categories',
      body,
      { Authorization: auth }
    );
  }

  @Put('categories/:id')
  async updateCategory(
    @Param('id') id: string,
    @Body() body: any,
    @Headers('authorization') auth: string
  ) {
    return this.proxyService.put(
      servicesConfig.content.url,
      `/api/v1/categories/${id}`,
      body,
      { Authorization: auth }
    );
  }

  @Delete('categories/:id')
  async deleteCategory(@Param('id') id: string, @Headers('authorization') auth: string) {
    return this.proxyService.delete(
      servicesConfig.content.url,
      `/api/v1/categories/${id}`,
      { Authorization: auth }
    );
  }

  // Projects
  @Get('projects')
  async getProjects(@Headers('authorization') auth: string) {
    return this.proxyService.get(
      servicesConfig.content.url,
      '/api/v1/projects',
      { Authorization: auth }
    );
  }

  @Post('projects')
  async createProject(@Body() body: any, @Headers('authorization') auth: string) {
    return this.proxyService.post(
      servicesConfig.content.url,
      '/api/v1/projects',
      body,
      { Authorization: auth }
    );
  }

  @Put('projects/:id')
  async updateProject(
    @Param('id') id: string,
    @Body() body: any,
    @Headers('authorization') auth: string
  ) {
    return this.proxyService.put(
      servicesConfig.content.url,
      `/api/v1/projects/${id}`,
      body,
      { Authorization: auth }
    );
  }

  @Delete('projects/:id')
  async deleteProject(@Param('id') id: string, @Headers('authorization') auth: string) {
    return this.proxyService.delete(
      servicesConfig.content.url,
      `/api/v1/projects/${id}`,
      { Authorization: auth }
    );
  }

  // Activities
  @Get('activities')
  async getActivities(@Query() query: any, @Headers('authorization') auth: string) {
    return this.proxyService.get(
      servicesConfig.content.url,
      '/api/v1/activities',
      { Authorization: auth },
      query
    );
  }

  // Stats
  @Get('stats')
  async getStats(@Headers('authorization') auth: string) {
    return this.proxyService.get(
      servicesConfig.content.url,
      '/api/v1/stats',
      { Authorization: auth }
    );
  }
}