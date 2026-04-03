import { DefaultRole, Permission } from "@/types/auth";

export const ALL_PERMISSIONS: Permission[] = [
  "blog.create",
  "blog.edit",
  "blog.delete",
  "news.create",
  "news.edit",
  "news.delete",
  "project.create",
  "project.edit",
  "project.delete",
  "project.view_submissions",
  "content.edit",
  "contact.view",
  "user.manage",
];

export const ROLE_DEFAULT_PERMISSIONS: Record<DefaultRole, Permission[]> = {
  admin: ALL_PERMISSIONS,
  editor: [
    "blog.create",
    "blog.edit",
    "blog.delete",
    "news.create",
    "news.edit",
    "news.delete",
  ],
  manager: [
    "project.create",
    "project.edit",
    "project.delete",
    "project.view_submissions",
  ],
  landlord: [
    "project.create",
    "project.edit",
    "project.delete",
    "project.view_submissions",
  ],
  tenant: [],
};

export const BUILT_IN_ROLES = Object.keys(
  ROLE_DEFAULT_PERMISSIONS,
) as DefaultRole[];

export const BLOG_SECTION_PERMISSIONS: Permission[] = [
  "blog.create",
  "blog.edit",
  "blog.delete",
];

export const NEWS_SECTION_PERMISSIONS: Permission[] = [
  "news.create",
  "news.edit",
  "news.delete",
];

export const PROJECT_SECTION_PERMISSIONS: Permission[] = [
  "project.create",
  "project.edit",
  "project.delete",
];

export const DASHBOARD_ACCESS_PERMISSIONS: Permission[] = [
  ...PROJECT_SECTION_PERMISSIONS,
  "project.view_submissions",
  ...BLOG_SECTION_PERMISSIONS,
  ...NEWS_SECTION_PERMISSIONS,
  "content.edit",
  "contact.view",
  "user.manage",
];

export function normalizeRoleName(role: string) {
  return role.trim().toLowerCase();
}

export function isBuiltInRole(role: string): role is DefaultRole {
  return BUILT_IN_ROLES.includes(normalizeRoleName(role) as DefaultRole);
}

export const DASHBOARD_ROUTE_PERMISSIONS: Array<{
  prefix: string;
  permissions?: Permission[];
}> = [
  { prefix: "/dashboard/users", permissions: ["user.manage"] },
  { prefix: "/dashboard/content", permissions: ["content.edit"] },
  { prefix: "/dashboard/contacts", permissions: ["contact.view"] },
  {
    prefix: "/dashboard/submissions",
    permissions: ["project.view_submissions"],
  },
  { prefix: "/dashboard/blogs", permissions: BLOG_SECTION_PERMISSIONS },
  { prefix: "/dashboard/news", permissions: NEWS_SECTION_PERMISSIONS },
  { prefix: "/dashboard/projects", permissions: PROJECT_SECTION_PERMISSIONS },
];

export function hasPermission(
  user:
    | {
        role?: string;
        permissions?: Permission[];
      }
    | null
    | undefined,
  permission: Permission,
) {
  if (!user) {
    return false;
  }

  if (user.role && normalizeRoleName(user.role) === "admin") {
    return true;
  }

  return Boolean(user.permissions?.includes(permission));
}

export function hasAnyPermission(
  user:
    | {
        role?: string;
        permissions?: Permission[];
      }
    | null
    | undefined,
  permissions: Permission[],
) {
  return permissions.some((permission) => hasPermission(user, permission));
}

export function getRolePermissions(role: string) {
  if (!role) {
    return [];
  }

  const normalizedRole = normalizeRoleName(role);

  if (!isBuiltInRole(normalizedRole)) {
    return [];
  }

  return ROLE_DEFAULT_PERMISSIONS[normalizedRole];
}

export function canAccessDashboard(
  user:
    | {
        role?: string;
        permissions?: Permission[];
      }
    | null
    | undefined,
) {
  if (!user) {
    return false;
  }

  if (user.role && normalizeRoleName(user.role) === "admin") {
    return true;
  }

  return hasAnyPermission(user, DASHBOARD_ACCESS_PERMISSIONS);
}
