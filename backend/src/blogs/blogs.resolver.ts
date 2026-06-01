import { Inject, UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver, Subscription } from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';
import { CurrentUser } from '../auth/current-user.decorator';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import {
  BLOG_PUBLISHED_EVENT,
  PUB_SUB,
  PubSubEvents,
} from '../common/pubsub.provider';
import { User } from '../users/user.entity';
import { BlogPost } from './blog-post.entity';
import { BlogsService } from './blogs.service';
import { CreateBlogPostInput } from './dto/create-blog-post.input';

@Resolver(() => BlogPost)
export class BlogsResolver {
  constructor(
    private readonly blogsService: BlogsService,
    @Inject(PUB_SUB)
    private readonly pubSub: PubSub<PubSubEvents>,
  ) {}

  @Query(() => [BlogPost])
  blogPosts(): Promise<BlogPost[]> {
    return this.blogsService.findAll();
  }

  @Mutation(() => BlogPost)
  @UseGuards(GqlAuthGuard)
  async createBlogPost(
    @Args('input') input: CreateBlogPostInput,
    @CurrentUser() user: User,
  ): Promise<BlogPost> {
    const post = await this.blogsService.create(input.content, user);

    await this.pubSub.publish(BLOG_PUBLISHED_EVENT, {
      blogPublished: post,
    });

    return post;
  }

  @Subscription(() => BlogPost, {
    name: BLOG_PUBLISHED_EVENT,
  })
  blogPublished() {
    return this.pubSub.asyncIterableIterator<BlogPost>(BLOG_PUBLISHED_EVENT);
  }
}
