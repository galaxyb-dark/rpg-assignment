import { Field, InputType } from '@nestjs/graphql';
import { IsString, Length } from 'class-validator';

@InputType()
export class CreateBlogPostInput {
  @Field()
  @IsString()
  @Length(1, 2000)
  content: string;
}
