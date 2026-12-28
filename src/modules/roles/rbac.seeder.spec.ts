import { PrismaClient, RoleScope } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import {
  PERMISSIONS,
  PERMISSION_CODES,
  ROLE_PERMISSION_MAP,
  SYSTEM_ROLES,
  SYSTEM_ROLE_CODES,
} from './rbac.constants.js';
import { seedDefaultRolesAndPermissions } from './rbac.seeder.js';

describe('RBAC Definitions & Seeder', () => {
  it('defines all 5 expected system roles with proper scopes', () => {
    expect(SYSTEM_ROLES.map((r) => r.code)).toEqual([
      SYSTEM_ROLE_CODES.SUPER_ADMIN,
      SYSTEM_ROLE_CODES.HR,
      SYSTEM_ROLE_CODES.MANAGER,
      SYSTEM_ROLE_CODES.TEAM_LEAD,
      SYSTEM_ROLE_CODES.EMPLOYEE,
    ]);

    const superAdmin = SYSTEM_ROLES.find(
      (r) => r.code === SYSTEM_ROLE_CODES.SUPER_ADMIN,
    );
    expect(superAdmin?.scope).toBe(RoleScope.PLATFORM);
    expect(superAdmin?.isSystem).toBe(true);

    for (const orgCode of [
      SYSTEM_ROLE_CODES.HR,
      SYSTEM_ROLE_CODES.MANAGER,
      SYSTEM_ROLE_CODES.TEAM_LEAD,
      SYSTEM_ROLE_CODES.EMPLOYEE,
    ]) {
      const role = SYSTEM_ROLES.find((r) => r.code === orgCode);
      expect(role?.scope).toBe(RoleScope.ORGANIZATION);
      expect(role?.isSystem).toBe(true);
    }
  });

  it('defines unique permission codes following resource.action naming', () => {
    const codes = PERMISSIONS.map((p) => p.code);
    expect(new Set(codes).size).toBe(codes.length);

    for (const code of codes) {
      expect(code).toMatch(/^[a-z]+(\.[a-z]+)+$/);
    }
  });

  it('enforces scope isolation and least-privilege across role mappings', () => {
    const permByCode = new Map(PERMISSIONS.map((p) => [p.code, p]));

    for (const role of SYSTEM_ROLES) {
      const mapped = ROLE_PERMISSION_MAP[role.code];
      expect(mapped.length).toBeGreaterThan(0);
      expect(new Set(mapped).size).toBe(mapped.length);

      for (const permCode of mapped) {
        const perm = permByCode.get(permCode);
        expect(perm).toBeDefined();
        expect(perm?.scope).toBe(role.scope);
      }
    }

    // SUPER_ADMIN gets platform permissions only
    expect(ROLE_PERMISSION_MAP.SUPER_ADMIN).toContain(
      PERMISSION_CODES.ORGANIZATION_CREATE,
    );
    expect(ROLE_PERMISSION_MAP.SUPER_ADMIN).not.toContain(
      PERMISSION_CODES.LEAVE_APPLY,
    );

    // HR administers org users, employees, attendance, leave, WFH, and roles
    expect(ROLE_PERMISSION_MAP.HR).toContain(PERMISSION_CODES.USER_CREATE);
    expect(ROLE_PERMISSION_MAP.HR).toContain(PERMISSION_CODES.ROLE_MANAGE);
    expect(ROLE_PERMISSION_MAP.HR).not.toContain(
      PERMISSION_CODES.PROJECT_DELETE,
    );

    // MANAGER cannot create/deactivate users or manage roles
    expect(ROLE_PERMISSION_MAP.MANAGER).toContain(
      PERMISSION_CODES.LEAVE_APPROVE,
    );
    expect(ROLE_PERMISSION_MAP.MANAGER).toContain(
      PERMISSION_CODES.PROJECT_CREATE,
    );
    expect(ROLE_PERMISSION_MAP.MANAGER).not.toContain(
      PERMISSION_CODES.USER_CREATE,
    );
    expect(ROLE_PERMISSION_MAP.MANAGER).not.toContain(
      PERMISSION_CODES.ROLE_MANAGE,
    );

    // TEAM_LEAD cannot approve leave/WFH or delete projects
    expect(ROLE_PERMISSION_MAP.TEAM_LEAD).toContain(
      PERMISSION_CODES.PROJECT_UPDATE,
    );
    expect(ROLE_PERMISSION_MAP.TEAM_LEAD).not.toContain(
      PERMISSION_CODES.LEAVE_APPROVE,
    );
    expect(ROLE_PERMISSION_MAP.TEAM_LEAD).not.toContain(
      PERMISSION_CODES.PROJECT_DELETE,
    );

    // EMPLOYEE only has self-service permissions
    expect(ROLE_PERMISSION_MAP.EMPLOYEE).toEqual([
      PERMISSION_CODES.DASHBOARD_VIEW,
      PERMISSION_CODES.EMPLOYEE_READ,
      PERMISSION_CODES.ATTENDANCE_CREATE,
      PERMISSION_CODES.ATTENDANCE_READ,
      PERMISSION_CODES.LEAVE_APPLY,
      PERMISSION_CODES.LEAVE_READ,
      PERMISSION_CODES.WFH_APPLY,
      PERMISSION_CODES.WFH_READ,
      PERMISSION_CODES.PROJECT_READ,
    ]);
  });

  it('upserts permissions, roles, and mappings idempotently inside a transaction', async () => {
    const roleMap = new Map<string, { id: string; code: string; scope: RoleScope }>();
    const permMap = new Map<string, { id: string; code: string; scope: RoleScope }>();
    const mappingSet = new Set<string>();

    const tx = {
      permission: {
        upsert: vi.fn(async ({ where, create }) => {
          const existing = permMap.get(where.code);
          if (existing) {
            return existing;
          }
          const created = {
            id: `perm-${permMap.size + 1}`,
            code: create.code,
            scope: create.scope,
          };
          permMap.set(create.code, created);
          return created;
        }),
      },
      role: {
        upsert: vi.fn(async ({ where, create }) => {
          const existing = roleMap.get(where.code);
          if (existing) {
            return existing;
          }
          const created = {
            id: `role-${roleMap.size + 1}`,
            code: create.code,
            scope: create.scope,
          };
          roleMap.set(create.code, created);
          return created;
        }),
      },
      rolePermission: {
        upsert: vi.fn(async ({ where }) => {
          const key = `${where.roleId_permissionId.roleId}:${where.roleId_permissionId.permissionId}`;
          mappingSet.add(key);
          return { id: key };
        }),
        deleteMany: vi.fn(async () => ({ count: 0 })),
      },
    };

    const mockPrisma = {
      $transaction: vi.fn(async (cb: (client: typeof tx) => Promise<unknown>) =>
        cb(tx),
      ),
    } as unknown as PrismaClient;

    const firstRun = await seedDefaultRolesAndPermissions(mockPrisma);
    const countAfterFirst = {
      roles: roleMap.size,
      permissions: permMap.size,
      mappings: mappingSet.size,
    };

    const secondRun = await seedDefaultRolesAndPermissions(mockPrisma);
    const countAfterSecond = {
      roles: roleMap.size,
      permissions: permMap.size,
      mappings: mappingSet.size,
    };

    expect(firstRun).toEqual(secondRun);
    expect(countAfterFirst).toEqual(countAfterSecond);
    expect(countAfterSecond.roles).toBe(SYSTEM_ROLES.length);
    expect(countAfterSecond.permissions).toBe(PERMISSIONS.length);
  });
});
