import { RoleScope } from '@prisma/client';

export const SYSTEM_ROLE_CODES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  HR: 'HR',
  MANAGER: 'MANAGER',
  TEAM_LEAD: 'TEAM_LEAD',
  EMPLOYEE: 'EMPLOYEE',
} as const;

export type SystemRoleCode =
  (typeof SYSTEM_ROLE_CODES)[keyof typeof SYSTEM_ROLE_CODES];

export interface RoleDefinition {
  code: SystemRoleCode;
  name: string;
  description: string;
  scope: RoleScope;
  isSystem: boolean;
}

export interface PermissionDefinition {
  code: string;
  name: string;
  description: string;
  module: string;
  scope: RoleScope;
}

export const PERMISSION_CODES = {
  // Platform-scoped permissions (SUPER_ADMIN)
  PLATFORM_DASHBOARD_VIEW: 'platform.dashboard.view',
  ORGANIZATION_CREATE: 'organization.create',
  ORGANIZATION_READ: 'organization.read',
  ORGANIZATION_UPDATE: 'organization.update',
  ORGANIZATION_DEACTIVATE: 'organization.deactivate',
  PLATFORM_USER_CREATE: 'platform.user.create',
  PLATFORM_USER_READ: 'platform.user.read',
  PLATFORM_USER_UPDATE: 'platform.user.update',
  PLATFORM_USER_DEACTIVATE: 'platform.user.deactivate',
  PLATFORM_ROLE_READ: 'platform.role.read',
  PLATFORM_ROLE_MANAGE: 'platform.role.manage',
  PLATFORM_AUDIT_READ: 'platform.audit.read',

  // Organization-scoped permissions
  USER_CREATE: 'user.create',
  USER_READ: 'user.read',
  USER_UPDATE: 'user.update',
  USER_DEACTIVATE: 'user.deactivate',

  EMPLOYEE_CREATE: 'employee.create',
  EMPLOYEE_READ: 'employee.read',
  EMPLOYEE_UPDATE: 'employee.update',
  EMPLOYEE_DELETE: 'employee.delete',

  ATTENDANCE_CREATE: 'attendance.create',
  ATTENDANCE_READ: 'attendance.read',
  ATTENDANCE_UPDATE: 'attendance.update',
  ATTENDANCE_APPROVE: 'attendance.approve',

  LEAVE_APPLY: 'leave.apply',
  LEAVE_READ: 'leave.read',
  LEAVE_APPROVE: 'leave.approve',
  LEAVE_REJECT: 'leave.reject',

  WFH_APPLY: 'wfh.apply',
  WFH_READ: 'wfh.read',
  WFH_APPROVE: 'wfh.approve',
  WFH_REJECT: 'wfh.reject',

  PROJECT_CREATE: 'project.create',
  PROJECT_READ: 'project.read',
  PROJECT_UPDATE: 'project.update',
  PROJECT_DELETE: 'project.delete',

  DASHBOARD_VIEW: 'dashboard.view',

  ROLE_READ: 'role.read',
  ROLE_MANAGE: 'role.manage',
} as const;

export const SYSTEM_ROLES: readonly RoleDefinition[] = [
  {
    code: SYSTEM_ROLE_CODES.SUPER_ADMIN,
    name: 'Super Admin',
    description: 'Platform-level administrator with full platform access',
    scope: RoleScope.PLATFORM,
    isSystem: true,
  },
  {
    code: SYSTEM_ROLE_CODES.HR,
    name: 'HR',
    description:
      'Organization HR administrator managing users, employees, attendance, leave, and HR operations',
    scope: RoleScope.ORGANIZATION,
    isSystem: true,
  },
  {
    code: SYSTEM_ROLE_CODES.MANAGER,
    name: 'Manager',
    description:
      'Organization manager with team management, project management, and approval permissions',
    scope: RoleScope.ORGANIZATION,
    isSystem: true,
  },
  {
    code: SYSTEM_ROLE_CODES.TEAM_LEAD,
    name: 'Team Lead',
    description: 'Team-level lead with team oversight and project execution permissions',
    scope: RoleScope.ORGANIZATION,
    isSystem: true,
  },
  {
    code: SYSTEM_ROLE_CODES.EMPLOYEE,
    name: 'Employee',
    description:
      'Organization employee with self-service profile, attendance, leave, and WFH permissions',
    scope: RoleScope.ORGANIZATION,
    isSystem: true,
  },
];

export const PERMISSIONS: readonly PermissionDefinition[] = [
  // Platform permissions
  {
    code: PERMISSION_CODES.PLATFORM_DASHBOARD_VIEW,
    name: 'View Platform Dashboard',
    description: 'Access platform-wide SaaS metrics and overview',
    module: 'platform',
    scope: RoleScope.PLATFORM,
  },
  {
    code: PERMISSION_CODES.ORGANIZATION_CREATE,
    name: 'Create Organization',
    description: 'Provision new tenant organizations on the platform',
    module: 'organization',
    scope: RoleScope.PLATFORM,
  },
  {
    code: PERMISSION_CODES.ORGANIZATION_READ,
    name: 'Read Organizations',
    description: 'View tenant organizations across the platform',
    module: 'organization',
    scope: RoleScope.PLATFORM,
  },
  {
    code: PERMISSION_CODES.ORGANIZATION_UPDATE,
    name: 'Update Organization',
    description: 'Modify tenant organization settings and metadata',
    module: 'organization',
    scope: RoleScope.PLATFORM,
  },
  {
    code: PERMISSION_CODES.ORGANIZATION_DEACTIVATE,
    name: 'Deactivate Organization',
    description: 'Suspend or deactivate tenant organizations',
    module: 'organization',
    scope: RoleScope.PLATFORM,
  },
  {
    code: PERMISSION_CODES.PLATFORM_USER_CREATE,
    name: 'Create Platform/Tenant User',
    description: 'Create platform users or tenant administrative users',
    module: 'platform',
    scope: RoleScope.PLATFORM,
  },
  {
    code: PERMISSION_CODES.PLATFORM_USER_READ,
    name: 'Read Platform Users',
    description: 'Inspect user accounts across the platform',
    module: 'platform',
    scope: RoleScope.PLATFORM,
  },
  {
    code: PERMISSION_CODES.PLATFORM_USER_UPDATE,
    name: 'Update Platform User',
    description: 'Modify platform user details and status',
    module: 'platform',
    scope: RoleScope.PLATFORM,
  },
  {
    code: PERMISSION_CODES.PLATFORM_USER_DEACTIVATE,
    name: 'Deactivate Platform User',
    description: 'Disable platform user access',
    module: 'platform',
    scope: RoleScope.PLATFORM,
  },
  {
    code: PERMISSION_CODES.PLATFORM_ROLE_READ,
    name: 'Read Platform Roles',
    description: 'View platform and system roles and permission matrices',
    module: 'platform',
    scope: RoleScope.PLATFORM,
  },
  {
    code: PERMISSION_CODES.PLATFORM_ROLE_MANAGE,
    name: 'Manage Platform Roles',
    description: 'Manage global role definitions and platform permissions',
    module: 'platform',
    scope: RoleScope.PLATFORM,
  },
  {
    code: PERMISSION_CODES.PLATFORM_AUDIT_READ,
    name: 'Read Platform Audit Logs',
    description: 'Inspect platform-wide administrative audit trails',
    module: 'platform',
    scope: RoleScope.PLATFORM,
  },

  // Organization: User
  {
    code: PERMISSION_CODES.USER_CREATE,
    name: 'Create User',
    description: 'Create user accounts within the organization',
    module: 'user',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.USER_READ,
    name: 'Read Users',
    description: 'View user accounts within the organization',
    module: 'user',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.USER_UPDATE,
    name: 'Update User',
    description: 'Update user details and role membership within the organization',
    module: 'user',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.USER_DEACTIVATE,
    name: 'Deactivate User',
    description: 'Deactivate user membership within the organization',
    module: 'user',
    scope: RoleScope.ORGANIZATION,
  },

  // Organization: Employee
  {
    code: PERMISSION_CODES.EMPLOYEE_CREATE,
    name: 'Create Employee',
    description: 'Add new employee records in the organization',
    module: 'employee',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.EMPLOYEE_READ,
    name: 'Read Employees',
    description: 'View employee profiles in the organization',
    module: 'employee',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.EMPLOYEE_UPDATE,
    name: 'Update Employee',
    description: 'Update employee details in the organization',
    module: 'employee',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.EMPLOYEE_DELETE,
    name: 'Delete Employee',
    description: 'Archive or delete employee records in the organization',
    module: 'employee',
    scope: RoleScope.ORGANIZATION,
  },

  // Organization: Attendance
  {
    code: PERMISSION_CODES.ATTENDANCE_CREATE,
    name: 'Create Attendance',
    description: 'Clock in/out or submit attendance entries',
    module: 'attendance',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.ATTENDANCE_READ,
    name: 'Read Attendance',
    description: 'View attendance logs and summaries',
    module: 'attendance',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.ATTENDANCE_UPDATE,
    name: 'Update Attendance',
    description: 'Regularize or modify attendance entries',
    module: 'attendance',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.ATTENDANCE_APPROVE,
    name: 'Approve Attendance',
    description: 'Approve team attendance regularization requests',
    module: 'attendance',
    scope: RoleScope.ORGANIZATION,
  },

  // Organization: Leave
  {
    code: PERMISSION_CODES.LEAVE_APPLY,
    name: 'Apply Leave',
    description: 'Submit leave requests',
    module: 'leave',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.LEAVE_READ,
    name: 'Read Leave',
    description: 'View leave balances and leave requests',
    module: 'leave',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.LEAVE_APPROVE,
    name: 'Approve Leave',
    description: 'Approve team or organization leave requests',
    module: 'leave',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.LEAVE_REJECT,
    name: 'Reject Leave',
    description: 'Reject team or organization leave requests',
    module: 'leave',
    scope: RoleScope.ORGANIZATION,
  },

  // Organization: WFH
  {
    code: PERMISSION_CODES.WFH_APPLY,
    name: 'Apply WFH',
    description: 'Submit work-from-home requests',
    module: 'wfh',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.WFH_READ,
    name: 'Read WFH',
    description: 'View work-from-home requests',
    module: 'wfh',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.WFH_APPROVE,
    name: 'Approve WFH',
    description: 'Approve work-from-home requests',
    module: 'wfh',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.WFH_REJECT,
    name: 'Reject WFH',
    description: 'Reject work-from-home requests',
    module: 'wfh',
    scope: RoleScope.ORGANIZATION,
  },

  // Organization: Project
  {
    code: PERMISSION_CODES.PROJECT_CREATE,
    name: 'Create Project',
    description: 'Create new organization projects',
    module: 'project',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.PROJECT_READ,
    name: 'Read Projects',
    description: 'View organization projects',
    module: 'project',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.PROJECT_UPDATE,
    name: 'Update Project',
    description: 'Update organization project details and status',
    module: 'project',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.PROJECT_DELETE,
    name: 'Delete Project',
    description: 'Delete or archive organization projects',
    module: 'project',
    scope: RoleScope.ORGANIZATION,
  },

  // Organization: Dashboard
  {
    code: PERMISSION_CODES.DASHBOARD_VIEW,
    name: 'View Dashboard',
    description: 'Access the organization dashboard',
    module: 'dashboard',
    scope: RoleScope.ORGANIZATION,
  },

  // Organization: Role
  {
    code: PERMISSION_CODES.ROLE_READ,
    name: 'Read Roles',
    description: 'View organization roles and permission mappings',
    module: 'role',
    scope: RoleScope.ORGANIZATION,
  },
  {
    code: PERMISSION_CODES.ROLE_MANAGE,
    name: 'Manage Roles',
    description: 'Create and update custom non-system organization roles',
    module: 'role',
    scope: RoleScope.ORGANIZATION,
  },
];

export const ROLE_PERMISSION_MAP: Record<SystemRoleCode, readonly string[]> = {
  [SYSTEM_ROLE_CODES.SUPER_ADMIN]: [
    PERMISSION_CODES.PLATFORM_DASHBOARD_VIEW,
    PERMISSION_CODES.ORGANIZATION_CREATE,
    PERMISSION_CODES.ORGANIZATION_READ,
    PERMISSION_CODES.ORGANIZATION_UPDATE,
    PERMISSION_CODES.ORGANIZATION_DEACTIVATE,
    PERMISSION_CODES.PLATFORM_USER_CREATE,
    PERMISSION_CODES.PLATFORM_USER_READ,
    PERMISSION_CODES.PLATFORM_USER_UPDATE,
    PERMISSION_CODES.PLATFORM_USER_DEACTIVATE,
    PERMISSION_CODES.PLATFORM_ROLE_READ,
    PERMISSION_CODES.PLATFORM_ROLE_MANAGE,
    PERMISSION_CODES.PLATFORM_AUDIT_READ,
  ],
  [SYSTEM_ROLE_CODES.HR]: [
    PERMISSION_CODES.DASHBOARD_VIEW,
    PERMISSION_CODES.USER_CREATE,
    PERMISSION_CODES.USER_READ,
    PERMISSION_CODES.USER_UPDATE,
    PERMISSION_CODES.USER_DEACTIVATE,
    PERMISSION_CODES.EMPLOYEE_CREATE,
    PERMISSION_CODES.EMPLOYEE_READ,
    PERMISSION_CODES.EMPLOYEE_UPDATE,
    PERMISSION_CODES.EMPLOYEE_DELETE,
    PERMISSION_CODES.ATTENDANCE_CREATE,
    PERMISSION_CODES.ATTENDANCE_READ,
    PERMISSION_CODES.ATTENDANCE_UPDATE,
    PERMISSION_CODES.ATTENDANCE_APPROVE,
    PERMISSION_CODES.LEAVE_APPLY,
    PERMISSION_CODES.LEAVE_READ,
    PERMISSION_CODES.LEAVE_APPROVE,
    PERMISSION_CODES.LEAVE_REJECT,
    PERMISSION_CODES.WFH_APPLY,
    PERMISSION_CODES.WFH_READ,
    PERMISSION_CODES.WFH_APPROVE,
    PERMISSION_CODES.WFH_REJECT,
    PERMISSION_CODES.PROJECT_READ,
    PERMISSION_CODES.ROLE_READ,
    PERMISSION_CODES.ROLE_MANAGE,
  ],
  [SYSTEM_ROLE_CODES.MANAGER]: [
    PERMISSION_CODES.DASHBOARD_VIEW,
    PERMISSION_CODES.USER_READ,
    PERMISSION_CODES.EMPLOYEE_READ,
    PERMISSION_CODES.EMPLOYEE_UPDATE,
    PERMISSION_CODES.ATTENDANCE_CREATE,
    PERMISSION_CODES.ATTENDANCE_READ,
    PERMISSION_CODES.ATTENDANCE_APPROVE,
    PERMISSION_CODES.LEAVE_APPLY,
    PERMISSION_CODES.LEAVE_READ,
    PERMISSION_CODES.LEAVE_APPROVE,
    PERMISSION_CODES.LEAVE_REJECT,
    PERMISSION_CODES.WFH_APPLY,
    PERMISSION_CODES.WFH_READ,
    PERMISSION_CODES.WFH_APPROVE,
    PERMISSION_CODES.WFH_REJECT,
    PERMISSION_CODES.PROJECT_CREATE,
    PERMISSION_CODES.PROJECT_READ,
    PERMISSION_CODES.PROJECT_UPDATE,
    PERMISSION_CODES.PROJECT_DELETE,
    PERMISSION_CODES.ROLE_READ,
  ],
  [SYSTEM_ROLE_CODES.TEAM_LEAD]: [
    PERMISSION_CODES.DASHBOARD_VIEW,
    PERMISSION_CODES.EMPLOYEE_READ,
    PERMISSION_CODES.ATTENDANCE_CREATE,
    PERMISSION_CODES.ATTENDANCE_READ,
    PERMISSION_CODES.LEAVE_APPLY,
    PERMISSION_CODES.LEAVE_READ,
    PERMISSION_CODES.WFH_APPLY,
    PERMISSION_CODES.WFH_READ,
    PERMISSION_CODES.PROJECT_READ,
    PERMISSION_CODES.PROJECT_UPDATE,
  ],
  [SYSTEM_ROLE_CODES.EMPLOYEE]: [
    PERMISSION_CODES.DASHBOARD_VIEW,
    PERMISSION_CODES.EMPLOYEE_READ,
    PERMISSION_CODES.ATTENDANCE_CREATE,
    PERMISSION_CODES.ATTENDANCE_READ,
    PERMISSION_CODES.LEAVE_APPLY,
    PERMISSION_CODES.LEAVE_READ,
    PERMISSION_CODES.WFH_APPLY,
    PERMISSION_CODES.WFH_READ,
    PERMISSION_CODES.PROJECT_READ,
  ],
};
