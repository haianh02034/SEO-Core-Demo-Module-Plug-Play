import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { ArticlesController } from './controllers/articles.controller';
import { CategoriesController } from './controllers/categories.controller';
import { ProjectsController } from './controllers/projects.controller';
import { ArticlesService } from './services/articles.service';
import { CategoriesService } from './services/categories.service';
import { ProjectsService } from './services/projects.service';
import { Article } from './entities/article.entity';
import { Category } from './entities/category.entity';
import { Project } from './entities/project.entity';
import { ContentBlock } from './entities/content-block.entity';
import { Activity } from './entities/activity.entity';
import { JwtAuthGuard } from './modules/auth/jwt-auth.guard';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Article, Category, Project, ContentBlock, Activity]),
    AuthModule,
  ],
  controllers: [
    ArticlesController,
    CategoriesController,
    ProjectsController,
  ],
  providers: [
    ArticlesService,
    CategoriesService,
    ProjectsService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class ContentModule {}