import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ArticlesService } from '../services/articles.service';
import { CreateArticleDto, UpdateArticleDto } from '../dto';
import { JwtAuthGuard } from '../modules/auth/jwt-auth.guard';

@Controller('api/v1/articles')
@UseGuards(JwtAuthGuard)
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  async findAll(@Query() query: any) {
    const { page = 1, limit = 10, status, categoryId, projectId, search } = query;
    return this.articlesService.findAll({
      page: Number(page),
      limit: Number(limit),
      status,
      categoryId,
      projectId,
      search
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.articlesService.findOne(id);
  }

  @Post()
  async create(@Body() createArticleDto: CreateArticleDto) {
    return this.articlesService.create(createArticleDto);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateArticleDto: UpdateArticleDto) {
    return this.articlesService.update(id, updateArticleDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.articlesService.remove(id);
  }
}