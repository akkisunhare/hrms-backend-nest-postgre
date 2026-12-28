import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { RoleScope } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service.js';
import { PERMISSION_CODES } from './rbac.constants.js';
import { RolesService } from './roles.service.js';

describe('RolesService', () => {
  let service: RolesService;
  let prismaMock: {
    role: {
      findFirst: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
    };
    permission: {
      findMany: ReturnType<typeof vi.fn>;
    };
    rolePermission: {
      findMany: ReturnType<typeof vi.fn>;
      deleteMany: ReturnType<typeof vi.fn>;
      createMany: ReturnType<typeof vi.fn>;
    };
    $transaction: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    prismaMock = {
      role: {
        findFirst: vi.fn(),
        findUnique: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
      permission: {
        findMany: vi.fn(),
      },
      rolePermission: {
        findMany: vi.fn(),
        deleteMany: vi.fn(),
        createMany: vi.fn(),
      },
      $transaction: vi.fn(async (cb: (tx: typeof prismaMock) => Promise<unknown>) =>
        cb(prismaMock),
      ),
    };

    service = new RolesService(prismaMock as unknown as PrismaService);
  });

  it('prevents modifying permissions on a system role', async () => {
    prismaMock.role.findUnique.mockResolvedValue({
      id: 'role-hr',
      code: 'HR',
      scope: RoleScope.ORGANIZATION,
      isSystem: true,
    });

    await expect(
      service.updateCustomRolePermissions('role-hr', [PERMISSION_CODES.USER_READ]),
    ).rejects.toThrow(ForbiddenException);
  });

  it('prevents deactivating a system role', async () => {
    prismaMock.role.findUnique.mockResolvedValue({
      id: 'role-emp',
      code: 'EMPLOYEE',
      scope: RoleScope.ORGANIZATION,
      isSystem: true,
    });

    await expect(service.deactivateCustomRole('role-emp')).rejects.toThrow(
      ForbiddenException,
    );
    expect(prismaMock.role.update).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when updating unknown role', async () => {
    prismaMock.role.findUnique.mockResolvedValue(null);

    await expect(
      service.updateCustomRolePermissions('missing-id', [
        PERMISSION_CODES.USER_READ,
      ]),
    ).rejects.toThrow(NotFoundException);
  });

  it('creates custom organization role when valid organization permissions are supplied', async () => {
    prismaMock.role.findFirst.mockResolvedValue(null);
    prismaMock.permission.findMany.mockResolvedValue([
      {
        id: 'perm-1',
        code: PERMISSION_CODES.EMPLOYEE_READ,
        scope: RoleScope.ORGANIZATION,
      },
    ]);
    prismaMock.role.create.mockResolvedValue({
      id: 'role-custom-1',
      name: 'Auditor',
      code: 'AUDITOR',
      description: 'Read-only auditor',
      scope: RoleScope.ORGANIZATION,
      isSystem: false,
      isActive: true,
    });

    const created = await service.createCustomOrganizationRole({
      name: 'Auditor',
      code: 'auditor',
      description: 'Read-only auditor',
      permissionCodes: [PERMISSION_CODES.EMPLOYEE_READ],
    });

    expect(created.code).toBe('AUDITOR');
    expect(created.isSystem).toBe(false);
    expect(created.permissions).toEqual([PERMISSION_CODES.EMPLOYEE_READ]);
  });

  it('rejects assigning PLATFORM-scoped permission to custom ORGANIZATION role', async () => {
    prismaMock.role.findFirst.mockResolvedValue(null);
    prismaMock.permission.findMany.mockResolvedValue([
      {
        id: 'perm-plat',
        code: PERMISSION_CODES.ORGANIZATION_CREATE,
        scope: RoleScope.PLATFORM,
      },
    ]);

    await expect(
      service.createCustomOrganizationRole({
        name: 'Bad Role',
        code: 'BAD_ROLE',
        permissionCodes: [PERMISSION_CODES.ORGANIZATION_CREATE],
      }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('rejects unknown permission codes cleanly', async () => {
    prismaMock.role.findFirst.mockResolvedValue(null);
    prismaMock.permission.findMany.mockResolvedValue([]);

    await expect(
      service.createCustomOrganizationRole({
        name: 'Bad Role',
        code: 'BAD_ROLE',
        permissionCodes: ['nonexistent.permission'],
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
