import { PostModel } from './post.model';

export const POST_REPOSITORY = Symbol('POST_REPOSITORY');

export interface PostRepository {
  create(data: Partial<PostModel>): Promise<PostModel>;
  findAll(): Promise<PostModel[]>;
  findById(id: string): Promise<PostModel | null>;
  findBySlug(slug: string): Promise<PostModel | null>;
  update(id: string, data: Partial<PostModel>): Promise<PostModel | null>;
  remove(id: string): Promise<void>;
}
