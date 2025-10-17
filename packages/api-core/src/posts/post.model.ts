export type PostStatus = 'draft' | 'published';

export interface PostModel {
  id: string;
  title: string;
  slug: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  status: PostStatus;
  htmlPath?: string;
  isIndexed?: boolean;
  indexedAt?: string;
  createdAt: string;
  updatedAt: string;
}
