import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";
import { ROLES_KEY } from "src/auth/decorators/roles.decorator";
import { Role } from "src/entities/enums/role.enum";


@Injectable()
export class RolesGuard implements CanActivate {

    constructor(private reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!requiredRoles || requiredRoles.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user) {
            throw new ForbiddenException('Không tìm thấy thông tin xác thực người dùng');
        }

        const hasRole = requiredRoles.some((role) => {
            if (Array.isArray(user.roles)) {
                return user.roles.includes(role); 
            }
            
            return user.role === role;
        });
        
        if (!hasRole) {
            throw new ForbiddenException('Bạn không có quyền truy cập tài nguyên này');
        }

        return true;
    }
}