import { PostRepository } from './post.repository';
import { PostModel } from './post.model';

function uid(){ return Math.random().toString(36).slice(2,10); }
function now(){ return new Date().toISOString(); }

export class InMemoryPostRepository implements PostRepository {
  private store = new Map<string, PostModel>();

  async create(data: Partial<PostModel>): Promise<PostModel> {
    const id = uid();
    const created: PostModel = {
      id,
      title: data.title!,
      slug: data.slug!,
      content: data.content || '',
      metaTitle: data.metaTitle,
      metaDescription: data.metaDescription,
      keywords: data.keywords,
      status: (data.status as any) || 'draft',
      htmlPath: data.htmlPath,
      isIndexed: false,
      createdAt: now(),
      updatedAt: now(),
    };
    this.store.set(id, created);
    return created;
  }
  async findAll(){ return [...this.store.values()].sort((a,b)=> a.createdAt < b.createdAt ? 1 : -1); }
  async findById(id: string){ return this.store.get(id) || null; }
  async findBySlug(slug: string){ return [...this.store.values()].find(x=>x.slug===slug) || null; }
  async update(id: string, data: Partial<PostModel>){
    const cur = this.store.get(id); if(!cur) return null;
    const next: PostModel = { ...cur, ...data, updatedAt: now() };
    this.store.set(id, next); return next;
  }
  async remove(id: string){ this.store.delete(id); }
}
