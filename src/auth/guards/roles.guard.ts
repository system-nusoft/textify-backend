import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { ROLES_KEY } from '../decorators'
import { ROLE } from '../../roles/enum'

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  public canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<ROLE[]>(ROLES_KEY, [
      context.getHandler(), // Method Roles
      context.getClass(), // Controller Roles
    ])

    if (!roles) {
      return true
    }

    const { user } = context.switchToHttp().getRequest()

    if (user && roles.some((role: ROLE) => user.jwtPayload?.role === role)) {
      return true
    }

    throw new ForbiddenException(
      `You don't have permission to access this resource`,
    )
  }
}
