import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { User } from '../users/user.entity';

type GraphQLContext = {
  req?: {
    user?: User;
  };
  user?: User;
};

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): User => {
    const graphQLContext =
      GqlExecutionContext.create(context).getContext<GraphQLContext>();
    const user = graphQLContext.req?.user ?? graphQLContext.user;

    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    return user;
  },
);
