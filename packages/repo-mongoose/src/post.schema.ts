import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true, versionKey: false })
export class PostEntity {
  @Prop({ required: true }) title!: string;
  @Prop({ required: true, unique: true, index: true }) slug!: string;
  @Prop({ required: true }) content!: string;
  @Prop() metaTitle?: string;
  @Prop() metaDescription?: string;
  @Prop() keywords?: string;
  @Prop({ default: 'draft' }) status!: string;
  @Prop() htmlPath?: string;
  @Prop({ default: false }) isIndexed?: boolean;
  @Prop() indexedAt?: Date;

  // 🔽 Khai báo cho timestamps do { timestamps: true }
  createdAt?: Date;
  updatedAt?: Date;
}

export type PostDocument = HydratedDocument<PostEntity>;
export const PostSchema = SchemaFactory.createForClass(PostEntity);
