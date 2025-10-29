import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Article } from './article.entity';

@Entity('activities')
export class Activity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: ['created', 'updated', 'published']
  })
  type: 'created' | 'updated' | 'published';

  @Column()
  articleTitle: string;

  @Column()
  author: string;

  @Column()
  articleId: string;

  @ManyToOne(() => Article, article => article.activities)
  @JoinColumn({ name: 'articleId' })
  article: Article;

  @CreateDateColumn()
  timestamp: Date;
}