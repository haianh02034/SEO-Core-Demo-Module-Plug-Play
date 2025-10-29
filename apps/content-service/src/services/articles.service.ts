import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Article } from '../entities/article.entity';
import { Activity } from '../entities/activity.entity';
import { CreateArticleDto, UpdateArticleDto } from '../dto';
import slugify from 'slugify';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Article)
    private readonly articlesRepository: Repository<Article>,
    @InjectRepository(Activity)
    private readonly activitiesRepository: Repository<Activity>,
  ) {}

  async findAll(options: {
    page: number;
    limit: number;
    status?: string;
    categoryId?: string;
    projectId?: string;
    search?: string;
  }) {
    const { page, limit, status, categoryId, projectId, search } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.articlesRepository.createQueryBuilder('article');

    if (status) {
      queryBuilder.andWhere('article.status = :status', { status });
    }

    if (categoryId) {
      queryBuilder.andWhere('article.categoryId = :categoryId', { categoryId });
    }

    if (projectId) {
      queryBuilder.andWhere('article.projectId = :projectId', { projectId });
    }

    if (search) {
      queryBuilder.andWhere('article.title ILIKE :search', { search: `%${search}%` });
    }

    const [articles, total] = await queryBuilder
      .orderBy('article.updatedAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data: articles,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const article = await this.articlesRepository.findOne({
      where: { id },
      relations: ['category', 'project'],
    });

    if (!article) {
      throw new NotFoundException(`Article with ID "${id}" not found`);
    }

    return article;
  }

  async create(createArticleDto: CreateArticleDto) {
    const article = this.articlesRepository.create({
      ...createArticleDto,
      slug: slugify(createArticleDto.title, { lower: true }),
    });

    const savedArticle = await this.articlesRepository.save(article);

    // Create activity
    await this.activitiesRepository.save({
      type: 'created',
      articleId: savedArticle.id,
      articleTitle: savedArticle.title,
      author: savedArticle.author,
    });

    return savedArticle;
  }

  async update(id: string, updateArticleDto: UpdateArticleDto) {
    const article = await this.findOne(id);
    const wasPublished = article.status !== 'published' && updateArticleDto.status === 'published';

    Object.assign(article, {
      ...updateArticleDto,
      slug: updateArticleDto.title ? slugify(updateArticleDto.title, { lower: true }) : article.slug,
      publishedAt: wasPublished ? new Date() : article.publishedAt,
    });

    const updatedArticle = await this.articlesRepository.save(article);

    // Create activity
    await this.activitiesRepository.save({
      type: wasPublished ? 'published' : 'updated',
      articleId: updatedArticle.id,
      articleTitle: updatedArticle.title,
      author: updatedArticle.author,
    });

    return updatedArticle;
  }

  async remove(id: string) {
    const article = await this.findOne(id);
    await this.articlesRepository.remove(article);
    return { message: 'Article deleted successfully' };
  }
}