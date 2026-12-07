import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { MongoServerError } from 'mongodb';
import { Model } from 'mongoose';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { ArticleType } from './article-type.enum';
import { Article } from './schemas/article.schema';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectModel(Article.name)
    private readonly articleModel: Model<Article>,
  ) {}

  async create(createArticleDto: CreateArticleDto): Promise<Article> {
    return this.withSlugConflict(() =>
      new this.articleModel(createArticleDto).save(),
    );
  }

  findAll(type?: ArticleType): Promise<Article[]> {
    const filter = type ? { type } : {};
    return this.articleModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  findPublished(type?: ArticleType): Promise<Article[]> {
    const filter = type ? { status: 'published', type } : { status: 'published' };
    return this.articleModel
      .find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .exec();
  }

  async findOne(slug: string): Promise<Article> {
    const article = await this.articleModel.findOne({ slug }).exec();
    if (!article) {
      throw new NotFoundException(`Article "${slug}" was not found`);
    }
    return article;
  }

  async update(
    slug: string,
    updateArticleDto: UpdateArticleDto,
  ): Promise<Article> {
    const article = await this.withSlugConflict(() =>
      this.articleModel
        .findOneAndUpdate({ slug }, updateArticleDto, {
          new: true,
          runValidators: true,
        })
        .exec(),
    );

    if (!article) {
      throw new NotFoundException(`Article "${slug}" was not found`);
    }
    return article;
  }

  async remove(slug: string): Promise<void> {
    const article = await this.articleModel.findOneAndDelete({ slug }).exec();
    if (!article) {
      throw new NotFoundException(`Article "${slug}" was not found`);
    }
  }

  private async withSlugConflict<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        throw new ConflictException('An article with this slug already exists');
      }
      throw error;
    }
  }
}
