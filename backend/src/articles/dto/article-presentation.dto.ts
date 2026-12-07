import { Type } from 'class-transformer';
import {
  IsEnum,
  IsBoolean,
  IsDefined,
  IsHexColor,
  IsString,
  MaxLength,
  IsObject,
  ValidateNested,
} from 'class-validator';
import { ArticleLayout } from '../article-layout.enum';
import { ArticlePalette } from '../article-palette.enum';
import { ArticleThemeMode } from '../article-theme-mode.enum';
import { ArticleTypography } from '../article-typography.enum';
import { MagazineHeroImageSide } from '../magazine-hero-image-side.enum';
import { MagazineHeroProportion } from '../magazine-hero-proportion.enum';

export class MagazinePresentationDto {
  @IsBoolean()
  coverEnabled!: boolean;

  @IsEnum(MagazineHeroImageSide)
  heroImageSide!: MagazineHeroImageSide;

  @IsEnum(MagazineHeroProportion)
  heroProportion!: MagazineHeroProportion;

  @IsString()
  @MaxLength(16)
  issueNumber!: string;
}

export class ArticleColorsDto {
  @IsHexColor()
  accent!: string;

  @IsHexColor()
  background!: string;

  @IsHexColor()
  surface!: string;

  @IsHexColor()
  text!: string;

  @IsHexColor()
  secondaryText!: string;

  @IsHexColor()
  technical!: string;
}

export class ArticlePresentationDto {
  @IsEnum(ArticleLayout)
  layout!: ArticleLayout;

  @IsEnum(ArticlePalette)
  palette!: ArticlePalette;

  @IsEnum(ArticleThemeMode)
  mode!: ArticleThemeMode;

  @IsEnum(ArticleTypography)
  typography!: ArticleTypography;

  @IsObject()
  @IsDefined()
  @ValidateNested()
  @Type(() => ArticleColorsDto)
  colors!: ArticleColorsDto;

  @IsDefined()
  @ValidateNested()
  @Type(() => MagazinePresentationDto)
  magazine!: MagazinePresentationDto;
}
