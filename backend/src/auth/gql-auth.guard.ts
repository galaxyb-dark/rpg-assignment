import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { GqlExecutionContext } from '@nestjs/graphql';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';

type GraphQLContext = {
  req?: {
    headers?: {
      authorization?: string;
    };
    user?: User;
  };
  connectionParams?: Record<string, unknown>;
  user?: User;
};

type JwtPayload = {
  sub: number;
  email: string;
};

@Injectable()
export class GqlAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const graphQLContext =
      GqlExecutionContext.create(context).getContext<GraphQLContext>();
    const token = this.extractToken(graphQLContext);

    if (!token) {
      throw new UnauthorizedException('Authentication required');
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      const user = await this.usersService.findById(payload.sub);

      if (!user) {
        throw new UnauthorizedException('User no longer exists');
      }

      if (graphQLContext.req) {
        graphQLContext.req.user = user;
      }
      graphQLContext.user = user;

      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  private extractToken(context: GraphQLContext): string | undefined {
    const headerToken = this.extractBearerToken(
      context.req?.headers?.authorization,
    );

    if (headerToken) {
      return headerToken;
    }

    const connectionAuthorization = context.connectionParams?.authorization;

    if (typeof connectionAuthorization === 'string') {
      return this.extractBearerToken(connectionAuthorization);
    }

    return undefined;
  }

  private extractBearerToken(value?: string): string | undefined {
    const [scheme, token] = value?.split(' ') ?? [];
    return scheme?.toLowerCase() === 'bearer' ? token : undefined;
  }
}
