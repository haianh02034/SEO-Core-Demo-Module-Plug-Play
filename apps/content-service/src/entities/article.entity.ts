import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Category } from './category.entity';
import { Project } from './project.entity';
import { ContentBlock } from './content-block.entity';
import { Activity } from './activity.entity';

@Entity('articles')
export class Article {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ unique: true })
  slug: string;

  @Column({
    type: 'enum',
    enum: ['draft', 'pending', 'published'],
    default: 'draft'
  })
  status: 'draft' | 'pending' | 'published';

  @Column({ nullable: true })
  categoryId: string;

  @ManyToOne(() => Category, category => category.articles)
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  @Column({ nullable: true })
  projectId: string;

  @ManyToOne(() => Project, project => project.articles)
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @OneToMany(() => ContentBlock, block => block.article, {
    cascade: true,
    eager: true
  })
  blocks: ContentBlock[];

  @Column('jsonb')
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
  };

  @Column()
  author: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  publishedAt: Date;

  @OneToMany(() => Activity, activity => activity.article)
  activities: Activity[];
}