import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { MongooseModule } from '@nestjs/mongoose';
import { CoreModule, POST_REPOSITORY } from '@seo-core/api-core';
import { PostEntity, PostSchema, MongoosePostRepository } from '@seo-core/repo-mongoose';

const PUBLIC_DIR = join(process.cwd(), 'public');

// Fallback an toàn nếu .env chưa nạp
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/seo-core-demo';
const SITE_URL = process.env.SITE_URL || 'http://localhost:3000';
const SITE_NAME = process.env.SITE_NAME || 'Demo';

@Module({
  imports: [
    // Phục vụ file tĩnh /posts/*.html
    ServeStaticModule.forRoot({
      rootPath: PUBLIC_DIR,
      serveRoot: '/', // http://localhost:3000/...
    }),

    // Kết nối MongoDB (với fallback)
    MongooseModule.forRoot(MONGODB_URI),

    // Đăng ký schema Post cho repository mongoose
    MongooseModule.forFeature([{ name: PostEntity.name, schema: PostSchema }]),

    // Module core có HTML generator/sitemap/robots
    CoreModule.forRoot({
      siteUrl: SITE_URL,
      siteName: SITE_NAME,
      publicDir: PUBLIC_DIR,
      // postRepository sẽ được override bằng provider bên dưới
    }),
  ],
  providers: [
    // Gán token repository sang impl Mongoose
    { provide: POST_REPOSITORY, useClass: MongoosePostRepository },
  ],
})
export class AppModule {}
