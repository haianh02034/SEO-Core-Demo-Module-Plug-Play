import { ModuleMetadata } from '@nestjs/common';
import { PostRepository } from './posts/post.repository';

export interface CoreModuleOptions {
  siteUrl: string;
  siteName?: string;
  publicDir?: string;
  postRepository?: PostRepository; // optional; can be provided externally via DI
}

export interface CoreModuleAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  useFactory: (...args: any[]) => Promise<CoreModuleOptions> | CoreModuleOptions;
  inject?: any[];
}
