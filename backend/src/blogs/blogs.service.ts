import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { BlogPost } from './blog-post.entity';

@Injectable()
export class BlogsService {
  constructor(
    @InjectRepository(BlogPost)
    private readonly blogPostsRepository: Repository<BlogPost>,
  ) {}

  findAll(): Promise<BlogPost[]> {
    return this.blogPostsRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async create(content: string, author: User): Promise<BlogPost> {
    const trimmedContent = content.trim();

    if (!trimmedContent) {
      throw new BadRequestException('Blog post content is required');
    }

    const post = this.blogPostsRepository.create({
      content: trimmedContent,
      author,
      authorId: author.id,
    });

    return this.blogPostsRepository.save(post);
  }
}
