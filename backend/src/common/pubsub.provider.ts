import { Provider } from '@nestjs/common';
import { PubSub } from 'graphql-subscriptions';
import { BlogPost } from '../blogs/blog-post.entity';

export const PUB_SUB = Symbol('PUB_SUB');
export const BLOG_PUBLISHED_EVENT = 'blogPublished';

export type PubSubEvents = {
  [BLOG_PUBLISHED_EVENT]: {
    blogPublished: BlogPost;
  };
};

export const pubSubProvider: Provider = {
  provide: PUB_SUB,
  useValue: new PubSub<PubSubEvents>(),
};
