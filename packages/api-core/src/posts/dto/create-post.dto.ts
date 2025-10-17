import { IsOptional, IsString, IsNotEmpty } from 'class-validator';
export class CreatePostDto {
  @IsString() @IsNotEmpty() title!: string;
  @IsString() @IsOptional() slug?: string;
  @IsString() @IsNotEmpty() content!: string;
  @IsString() @IsOptional() metaTitle?: string;
  @IsString() @IsOptional() metaDescription?: string;
  @IsString() @IsOptional() keywords?: string;
  @IsString() @IsOptional() status?: 'draft'|'published';
}
