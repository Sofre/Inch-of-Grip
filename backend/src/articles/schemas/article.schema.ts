import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { ArticleStatus } from '../article-status.enum';
import { ArticleType } from '../article-type.enum';
import { ArticlePresentationDto } from '../dto/article-presentation.dto';

export type ArticleDocument = HydratedDocument<Article>;

@Schema({ collection: 'articles', versionKey: false })
export class Article {
  @Prop({ required: true, trim: true, maxlength: 180 })
  title!: string;

  @Prop({
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  })
  slug!: string;

  @Prop({ type: [MongooseSchema.Types.Mixed], default: [] })
  content!: Record<string, unknown>[];

  @Prop({ required: true, trim: true })
  coverImage!: string;

  @Prop({ trim: true, maxlength: 300, default: '' })
  coverImageCredit!: string;

  @Prop({ trim: true, maxlength: 500, default: '' })
  summary!: string;

  @Prop({ required: true, trim: true })
  category!: string;

  @Prop({ type: String, enum: ArticleType, default: ArticleType.Formula1 })
  type!: ArticleType;

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  presentation!: ArticlePresentationDto;

  @Prop({ type: [String], default: [] })
  tags!: string[];

  @Prop({ type: String, enum: ArticleStatus, default: ArticleStatus.Draft })
  status!: ArticleStatus;

  @Prop({ required: true, trim: true })
  author!: string;

  @Prop({ type: Date, default: Date.now, required: true })
  createdAt!: Date;

  @Prop({ type: Date, default: null })
  publishedAt!: Date | null;
}

export const ArticleSchema = SchemaFactory.createForClass(Article);
