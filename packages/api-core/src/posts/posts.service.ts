import { Injectable, NotFoundException, Inject, Optional } from '@nestjs/common';
import { POST_REPOSITORY, PostRepository } from './post.repository';
import { PostModel } from './post.model';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { HtmlService } from '../seo/html.service';

function slugify(t:string){ return t.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''); }

@Injectable()
export class PostsService {
  constructor(
    @Inject(POST_REPOSITORY) private repo: PostRepository,
    private html: HtmlService
  ){}

  async create(dto: CreatePostDto){
    const slug = dto.slug?.trim() || slugify(dto.title);
    const created = await this.repo.create({ ...dto, slug, status: (dto.status as any)||'draft' });
    if(created.status==='published') await this.publish(created.id);
    return created;
  }

  findAll(){ return this.repo.findAll(); }

  async findOne(id: string){
    const p = await this.repo.findById(id);
    if(!p) throw new NotFoundException('Post not found');
    return p;
  }

  async update(id: string, dto: UpdatePostDto){
    const upd = await this.repo.update(id, { ...dto, slug: dto.slug ? dto.slug : undefined });
    if(!upd) throw new NotFoundException('Post not found');
    if(upd.status==='published') await this.publish(upd.id);
    return upd;
  }

  async remove(id: string){ await this.repo.remove(id); }

  async publish(id: string){
    const p = await this.findOne(id);
    const htmlPath = this.html.save(p);
    await this.repo.update(id, { htmlPath, status: 'published' });
    return this.findOne(id);
  }
}
