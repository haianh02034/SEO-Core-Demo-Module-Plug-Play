import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Article } from './article.entity';

@Entity('content_blocks')
export class ContentBlock {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: ['heading', 'paragraph', 'image', 'list', 'quote', 'code']
  })
  type: 'heading' | 'paragraph' | 'image' | 'list' | 'quote' | 'code';

  @Column('text')
  content: string;

  @Column()
  order: number;

  @Column('jsonb', { nullable: true })
  metadata: {
    level?: number;
    imageUrl?: string;
    altText?: string;
    listType?: 'ordered' | 'unordered';
  };

  @Column()
  articleId: string;

  @ManyToOne(() => Article, article => article.blocks)
  @JoinColumn({ name: 'articleId' })
  article: Article;

  @CreateDateColumn()
  createdAt: Date;
}