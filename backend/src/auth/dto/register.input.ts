import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsString, Length } from 'class-validator';

@InputType()
export class RegisterInput {
  @Field()
  @IsString()
  @Length(2, 120)
  name: string;

  @Field()
  @IsEmail()
  @Length(5, 160)
  email: string;

  @Field()
  @IsString()
  @Length(8, 72)
  password: string;
}
