import { SetMetadata } from '@nestjs/common';

export const REQUIRE_OWNERSHIP_KEY = 'require_ownership';

export const RequireOwnership = (resourceName: string) => SetMetadata(REQUIRE_OWNERSHIP_KEY, resourceName);