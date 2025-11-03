import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/require-permission.decorator';
import { User } from '../../entities/user.entity';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ user?: Omit<User, 'password'> }>();
    const user = request.user;

    if (!user || !user.permission) {
      return false;
    }

    const permission = user.permission;

    return requiredPermissions.some((requiredPermission) => {
      switch (requiredPermission) {
        case 'canManageUsers':
          return permission.canManageUsers;
        case 'canReadUsers':
          return permission.canReadUsers;
        case 'canManageArticles':
          return permission.canManageArticles;
        case 'canReadArticles':
          return permission.canReadArticles;
        default:
          return false;
      }
    });
  }
}
