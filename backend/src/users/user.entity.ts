import { Field, HideField, ID, ObjectType } from '@nestjs/graphql';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BlogPost } from '../blogs/blog-post.entity';

@ObjectType()
@Entity({ name: 'users' })
@Index(['email'], { unique: true })
export class User {
  @Field(() => ID)
  @PrimaryGeneratedColumn()
  id: number;

  @Field()
  @Column({ length: 120 })
  name: string;

  @Field()
  @Column({ length: 160, unique: true })
  email: string;

  @HideField()
  @Column()
  passwordHash: string;

  @HideField()
  @OneToMany(() => BlogPost, (post) => post.author)
  posts: BlogPost[];

  @Field()
  @CreateDateColumn()
  createdAt: Date;

  @Field()
  @UpdateDateColumn()
  updatedAt: Date;
}
