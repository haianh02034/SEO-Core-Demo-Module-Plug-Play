import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Controller('api/core/posts')
export class PostsController {
  constructor(private s: PostsService){}
  @Post() create(@Body() dto: CreatePostDto){ return this.s.create(dto); }
  @Get() all(){ return this.s.findAll(); }
  @Get(':id') one(@Param('id') id: string){ return this.s.findOne(id); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdatePostDto){ return this.s.update(id, dto); }
  @Put(':id/publish') publish(@Param('id') id: string){ return this.s.publish(id); }
  @Delete(':id') del(@Param('id') id: string){ return this.s.remove(id); }
}
