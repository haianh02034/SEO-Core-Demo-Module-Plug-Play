import { IsString, IsEnum, IsOptional, IsUUID, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class ContentBlockMetadataDto {
  @IsOptional()
  level?: number;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  altText?: string;

  @IsOptional()
  @IsEnum(['ordered', 'unordered'])
  listType?: 'ordered' | 'unordered';
}

export class CreateContentBlockDto {
  @IsEnum(['heading', 'paragraph', 'image', 'list', 'quote', 'code'])
  type: 'heading' | 'paragraph' | 'image' | 'list' | 'quote' | 'code';

  @IsString()
  content: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => ContentBlockMetadataDto)
  metadata?: ContentBlockMetadataDto;
}

export class SeoMetadataDto {
  @IsString()
  metaTitle: string;

  @IsString()
  metaDescription: string;

  @IsArray()
  @IsString({ each: true })
  keywords: string[];
}

export class CreateArticleDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsUUID()
  projectId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateContentBlockDto)
  blocks: CreateContentBlockDto[];

  @ValidateNested()
  @Type(() => SeoMetadataDto)
  seo: SeoMetadataDto;

  @IsString()
  author: string;
}

export class UpdateArticleDto extends CreateArticleDto {
  @IsOptional()
  @IsEnum(['draft', 'pending', 'published'])
  status?: 'draft' | 'pending' | 'published';
}

export class CreateCategoryDto {
  @IsString()
  name: string;

  @IsString()
  description: string;
}

export class UpdateCategoryDto extends CreateCategoryDto {}

export class CreateProjectDto {
  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsString()
  color: string;
}

export class UpdateProjectDto extends CreateProjectDto {}