import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role, RoleScope } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';

export interface RoleWithPermissionsDto {
  id: string;
  name: string;
  code: string;
  description: string | null;
  scope: RoleScope;
  isSystem: boolean;
  isActive: boolean;
  permissions: string[];
}

export interface CreateCustomRoleInput {
  name: string;
  code: string;
  description?: string;
  permissionCodes: string[];
}

@Injectable()
export class RolesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllRoles(scope?: RoleScope): Promise<RoleWithPermissionsDto[]> {
    const roles = await this.prisma.role.findMany({
      where: {
        isActive: true,
        ...(scope ? { scope } : {}),
      },
      include: {
        rolePermissions: {
          include: {
            permission: {
              select: { code: true },
            },
          },
        },
      },
      orderBy: [{ scope: 'asc' }, { name: 'asc' }],
    });

    return roles.map((role) => ({
      id: role.id,
      name: role.name,
      code: role.code,
      description: role.description,
      scope: role.scope,
      isSystem: role.isSystem,
      isActive: role.isActive,
      permissions: role.rolePermissions.map((rp) => rp.permission.code).sort(),
    }));
  }

  async findAllPermissions(scope?: RoleScope) {
    return this.prisma.permission.findMany({
      where: scope ? { scope } : undefined,
      orderBy: [{ module: 'asc' }, { code: 'asc' }],
    });
  }

  async findRoleByCode(code: string, scope?: RoleScope): Promise<Role | null> {
    const normalizedCode = code.trim().toUpperCase();
    return this.prisma.role.findFirst({
      where: {
        code: normalizedCode,
        isActive: true,
        ...(scope ? { scope } : {}),
      },
    });
  }

  async getRolePermissionCodes(roleId: string): Promise<string[]> {
    const mappings = await this.prisma.rolePermission.findMany({
      where: { roleId },
      include: {
        permission: {
          select: { code: true },
        },
      },
    });
    return mappings.map((m) => m.permission.code);
  }

  async createCustomOrganizationRole(
    input: CreateCustomRoleInput,
  ): Promise<RoleWithPermissionsDto> {
    const normalizedCode = input.code.trim().toUpperCase();
    const normalizedName = input.name.trim();
    const uniquePermissionCodes = Array.from(
      new Set(input.permissionCodes.map((c) => c.trim())),
    );

    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.role.findFirst({
        where: {
          OR: [{ code: normalizedCode }, { name: normalizedName }],
        },
      });
      if (existing) {
        throw new ConflictException(
          'A role with the provided name or code already exists',
        );
      }

      const permissions = await this.resolvePermissionsForScope(
        tx,
        uniquePermissionCodes,
        RoleScope.ORGANIZATION,
      );

      const created = await tx.role.create({
        data: {
          name: normalizedName,
          code: normalizedCode,
          description: input.description?.trim() ?? null,
          scope: RoleScope.ORGANIZATION,
          isSystem: false,
          isActive: true,
        },
      });

      if (permissions.length > 0) {
        await tx.rolePermission.createMany({
          data: permissions.map((perm) => ({
            roleId: created.id,
            permissionId: perm.id,
          })),
          skipDuplicates: true,
        });
      }

      return {
        id: created.id,
        name: created.name,
        code: created.code,
        description: created.description,
        scope: created.scope,
        isSystem: created.isSystem,
        isActive: created.isActive,
        permissions: permissions.map((p) => p.code).sort(),
      };
    });
  }

  async updateCustomRolePermissions(
    roleId: string,
    permissionCodes: string[],
  ): Promise<RoleWithPermissionsDto> {
    const uniqueCodes = Array.from(new Set(permissionCodes.map((c) => c.trim())));

    return this.prisma.$transaction(async (tx) => {
      const role = await tx.role.findUnique({ where: { id: roleId } });
      if (!role) {
        throw new NotFoundException('Role not found');
      }
      if (role.isSystem) {
        throw new ForbiddenException('System roles cannot be modified');
      }

      const permissions = await this.resolvePermissionsForScope(
        tx,
        uniqueCodes,
        role.scope,
      );

      await tx.rolePermission.deleteMany({
        where: { roleId: role.id },
      });

      if (permissions.length > 0) {
        await tx.rolePermission.createMany({
          data: permissions.map((p) => ({
            roleId: role.id,
            permissionId: p.id,
          })),
          skipDuplicates: true,
        });
      }

      return {
        id: role.id,
        name: role.name,
        code: role.code,
        description: role.description,
        scope: role.scope,
        isSystem: role.isSystem,
        isActive: role.isActive,
        permissions: permissions.map((p) => p.code).sort(),
      };
    });
  }

  async deactivateCustomRole(roleId: string): Promise<void> {
    const role = await this.prisma.role.findUnique({ where: { id: roleId } });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    if (role.isSystem) {
      throw new ForbiddenException('System roles cannot be deactivated');
    }

    await this.prisma.role.update({
      where: { id: roleId },
      data: { isActive: false },
    });
  }

  private async resolvePermissionsForScope(
    tx: Prisma.TransactionClient,
    codes: string[],
    expectedScope: RoleScope,
  ) {
    if (codes.length === 0) {
      return [];
    }

    const permissions = await tx.permission.findMany({
      where: { code: { in: codes } },
    });

    if (permissions.length !== codes.length) {
      const found = new Set(permissions.map((p) => p.code));
      const missing = codes.filter((c) => !found.has(c));
      throw new BadRequestException(
        `Unknown permission code(s): ${missing.join(', ')}`,
      );
    }

    const mismatched = permissions.filter((p) => p.scope !== expectedScope);
    if (mismatched.length > 0) {
      throw new ForbiddenException(
        `Permission scope mismatch for: ${mismatched.map((m) => m.code).join(', ')}`,
      );
    }

    return permissions;
  }
}
