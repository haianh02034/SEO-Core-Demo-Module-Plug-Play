import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PostRepository } from '@seo-core/api-core/src/posts/post.repository';
import { PostModel } from '@seo-core/api-core/src/posts/post.model';
import { PostEntity, PostDocument } from './post.schema';

function toModel(doc: PostDocument): PostModel {
  return {
    id: doc._id.toString(),                   // ✅ _id giờ có kiểu đúng
    title: doc.title,
    slug: doc.slug,
    content: doc.content,
    metaTitle: doc.metaTitle,
    metaDescription: doc.metaDescription,
    keywords: doc.keywords,
    status: doc.status as any,
    htmlPath: doc.htmlPath,
    isIndexed: doc.isIndexed,
    indexedAt: doc.indexedAt?.toISOString(),
    createdAt: doc.createdAt?.toISOString() || new Date().toISOString(), // ✅
    updatedAt: doc.updatedAt?.toISOString() || new Date().toISOString(), // ✅
  };
}

export class MongoosePostRepository implements PostRepository {
  constructor(@InjectModel(PostEntity.name) private model: Model<PostDocument>) {}

  async create(data: Partial<PostModel>): Promise<PostModel> {
    const created = await this.model.create({
      title: data.title, slug: data.slug, content: data.content,
      metaTitle: data.metaTitle, metaDescription: data.metaDescription,
      keywords: data.keywords, status: data.status || 'draft', htmlPath: data.htmlPath
    } as any);
    return toModel(created);
  }

  async findAll(): Promise<PostModel[]> {
    const docs = await this.model.find().sort({ createdAt: -1 }).exec();
    return docs.map(toModel);
  }

  async findById(id: string): Promise<PostModel | null> {
    const doc = await this.model.findById(id).exec(); return doc ? toModel(doc) : null;
  }

  async findBySlug(slug: string): Promise<PostModel | null> {
    const doc = await this.model.findOne({ slug }).exec(); return doc ? toModel(doc) : null;
  }

  async update(id: string, data: Partial<PostModel>): Promise<PostModel | null> {
    const doc = await this.model.findByIdAndUpdate(id, data as any, { new: true }).exec();
    return doc ? toModel(doc) : null;
  }

  async remove(id: string): Promise<void> {
    await this.model.findByIdAndDelete(id).exec();
  }
}
