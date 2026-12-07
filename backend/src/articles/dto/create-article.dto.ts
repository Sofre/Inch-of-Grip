import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsDefined,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ArticleStatus } from '../article-status.enum';
import { ArticleType } from '../article-type.enum';
import { ArticlePresentationDto } from './article-presentation.dto';

export class CreateArticleDto {
  @IsString()
  @MaxLength(180)
  title!: string;

  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug!: string;

  @IsArray()
  @IsObject({ each: true })
  content!: Record<string, unknown>[];

  @IsString()
  @IsUrl({ require_protocol: true })
  coverImage!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  coverImageCredit?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  summary?: string;

  @IsString()
  category!: string;

  @IsOptional()
  @IsEnum(ArticleType)
  type?: ArticleType;

  @IsDefined()
  @ValidateNested()
  @Type(() => ArticlePresentationDto)
  presentation!: ArticlePresentationDto;

  @IsArray()
  @IsString({ each: true })
  tags!: string[];

  @IsEnum(ArticleStatus)
  status!: ArticleStatus;

  @IsString()
  author!: string;

  @IsOptional()
  @IsDateString()
  createdAt?: string;

  @IsOptional()
  @IsDateString()
  publishedAt?: string | null;
}
