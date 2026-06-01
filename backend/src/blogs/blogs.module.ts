import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { PubSubModule } from '../common/pubsub.module';
import { UsersModule } from '../users/users.module';
import { BlogPost } from './blog-post.entity';
import { BlogsResolver } from './blogs.resolver';
import { BlogsService } from './blogs.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([BlogPost]),
    AuthModule,
    PubSubModule,
    UsersModule,
  ],
  providers: [BlogsResolver, BlogsService],
})
export class BlogsModule {}
