import { PrismaClient } from '@prisma/client';
import {
  PERMISSIONS,
  ROLE_PERMISSION_MAP,
  SYSTEM_ROLES,
} from './rbac.constants.js';

export interface RbacSeedResult {
  rolesUpserted: number;
  permissionsUpserted: number;
  mappingsSynced: number;
}

export async function seedDefaultRolesAndPermissions(
  prisma: PrismaClient,
): Promise<RbacSeedResult> {
  return prisma.$transaction(async (tx) => {
    const permissionByCode = new Map<
      string,
      { id: string; scope: (typeof PERMISSIONS)[number]['scope'] }
    >();

    for (const permission of PERMISSIONS) {
      const upserted = await tx.permission.upsert({
        where: { code: permission.code },
        update: {
          name: permission.name,
          description: permission.description,
          module: permission.module,
          scope: permission.scope,
        },
        create: {
          code: permission.code,
          name: permission.name,
          description: permission.description,
          module: permission.module,
          scope: permission.scope,
        },
      });
      permissionByCode.set(upserted.code, {
        id: upserted.id,
        scope: upserted.scope,
      });
    }

    let mappingsSynced = 0;

    for (const roleDef of SYSTEM_ROLES) {
      const role = await tx.role.upsert({
        where: { code: roleDef.code },
        update: {
          name: roleDef.name,
          description: roleDef.description,
          scope: roleDef.scope,
          isSystem: roleDef.isSystem,
          isActive: true,
        },
        create: {
          code: roleDef.code,
          name: roleDef.name,
          description: roleDef.description,
          scope: roleDef.scope,
          isSystem: roleDef.isSystem,
          isActive: true,
        },
      });

      const mappedCodes = ROLE_PERMISSION_MAP[roleDef.code];
      const targetPermissionIds: string[] = [];

      for (const permCode of mappedCodes) {
        const permRecord = permissionByCode.get(permCode);
        if (!permRecord) {
          throw new Error(
            `RBAC seed configuration error: permission "${permCode}" is not defined.`,
          );
        }
        if (permRecord.scope !== role.scope) {
          throw new Error(
            `RBAC seed scope mismatch: cannot map "${permCode}" (${permRecord.scope}) to role "${role.code}" (${role.scope}).`,
          );
        }
        targetPermissionIds.push(permRecord.id);

        await tx.rolePermission.upsert({
          where: {
            roleId_permissionId: {
              roleId: role.id,
              permissionId: permRecord.id,
            },
          },
          update: {},
          create: {
            roleId: role.id,
            permissionId: permRecord.id,
          },
        });
        mappingsSynced += 1;
      }

      // Keep seeded system-role mappings centrally synchronized without duplicating records
      await tx.rolePermission.deleteMany({
        where: {
          roleId: role.id,
          permissionId: { notIn: targetPermissionIds },
        },
      });
    }

    return {
      rolesUpserted: SYSTEM_ROLES.length,
      permissionsUpserted: PERMISSIONS.length,
      mappingsSynced,
    };
  });
}
