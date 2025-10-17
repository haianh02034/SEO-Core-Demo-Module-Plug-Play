import { DynamicModule, Module, ValueProvider } from '@nestjs/common';
import { CoreModuleOptions } from './core.options';
import { PostsController } from './posts/posts.controller';
import { PostsService } from './posts/posts.service';
import { POST_REPOSITORY } from './posts/post.repository';
import { InMemoryPostRepository } from './posts/post.memory.repo';
import { HtmlService } from './seo/html.service';
import { SitemapService } from './seo/sitemap.service';
import { RobotsService } from './seo/robots.service';

@Module({})
export class CoreModule {
  static forRoot(opts: CoreModuleOptions): DynamicModule {
    const repoProvider: ValueProvider = {
      provide: POST_REPOSITORY,
      useValue: opts.postRepository ?? new InMemoryPostRepository(),
    };
    const htmlProvider: ValueProvider = { provide: HtmlService, useValue: new HtmlService({ publicDir: opts.publicDir || `${process.cwd()}/public`, siteUrl: opts.siteUrl, siteName: opts.siteName }) };
    const sitemapProvider: ValueProvider = { provide: SitemapService, useValue: new SitemapService({ publicDir: opts.publicDir || `${process.cwd()}/public`, siteUrl: opts.siteUrl }) };
    const robotsProvider: ValueProvider = { provide: RobotsService, useValue: new RobotsService({ publicDir: opts.publicDir || `${process.cwd()}/public`, siteUrl: opts.siteUrl }) };

    return {
      module: CoreModule,
      controllers: [PostsController],
      providers: [repoProvider, htmlProvider, sitemapProvider, robotsProvider, PostsService],
      exports: [PostsService, HtmlService, SitemapService, RobotsService]
    };
  }
}
