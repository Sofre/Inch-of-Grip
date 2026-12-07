import { IsEnum, IsOptional } from 'class-validator';
import { ArticleStatus } from '../article-status.enum';
import { ArticleType } from '../article-type.enum';

export class ListArticlesQueryDto {
  @IsOptional()
  @IsEnum(ArticleStatus)
  status?: ArticleStatus;

  @IsOptional()
  @IsEnum(ArticleType)
  type?: ArticleType;
}
