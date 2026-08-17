import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRE_OWNERSHIP_KEY } from 'src/auth/decorators/ownership.decorator';
import { DataSource } from 'typeorm';

@Injectable()
export class OwnershipGuard implements CanActivate {
  constructor(private reflector: Reflector, private dataSource: DataSource) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const resourceName = this.reflector.getAllAndOverride<string>(REQUIRE_OWNERSHIP_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!resourceName) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const resourceId = request.params.id;

    if (!user || !resourceId) {
      throw new ForbiddenException('Thiếu thông tin người dùng hoặc tài nguyên');
    }

    const repository = this.dataSource.getRepository(resourceName);

    const rawData = await repository.createQueryBuilder("entity")
        .where("entity.id = :id", { id: resourceId })
        .getRawOne();

    if (!rawData) {
      throw new ForbiddenException('Tài nguyên không tồn tại');
    }

    let ownerIdInDb = null;
    for (const key in rawData) {
      if (key.endsWith('ownerId') || key.endsWith('userId')) {
        ownerIdInDb = rawData[key];
        break;
      }
    }

    console.log('Dữ liệu thô từ DB:', rawData);
    console.log('ID Chủ sở hữu (từ DB):', ownerIdInDb);
    console.log('ID User (từ Token):', user.id);

    if (Number(ownerIdInDb) !== Number(user.id)) {
      throw new ForbiddenException('Bạn không phải chủ sở hữu tài nguyên này');
    }

    return true;
  }
}