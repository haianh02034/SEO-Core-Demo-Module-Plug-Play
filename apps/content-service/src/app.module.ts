import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';
import { ContentModule } from './content.module';
import { AuthModule } from './modules/auth/auth.module';
import { Article } from './entities/article.entity';
import { Category } from './entities/category.entity';
import { Project } from './entities/project.entity';
import { ContentBlock } from './entities/content-block.entity';
import { Activity } from './entities/activity.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.example'],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD', 'postgres'),
        database: configService.get('DB_NAME', 'content'),
        entities: [Article, Category, Project, ContentBlock, Activity],
        synchronize: configService.get('NODE_ENV', 'development') === 'development',
        logging: configService.get('NODE_ENV', 'development') === 'development',
      }),
    }),
    ContentModule,
    AuthModule,
    HttpModule,
  ],
})
export class AppModule {}