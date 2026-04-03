import { connectToDatabase } from "@/lib/db";
import {
  BUILT_IN_ROLES,
  getRolePermissions,
  isBuiltInRole,
  normalizeRoleName,
} from "@/lib/permissions";
import UserRole from "@/models/UserRole";
import { Permission } from "@/types/auth";

export type RoleRecord = {
  name: string;
  permissions: Permission[];
  system: boolean;
};

function toUniquePermissions(permissions: Permission[]) {
  return Array.from(new Set(permissions)) as Permission[];
}

export async function listRoles(): Promise<RoleRecord[]> {
  await connectToDatabase();

  const [customRoles, systemRoles] = await Promise.all([
    UserRole.find({}).sort({ name: 1 }).lean(),
    Promise.resolve(
      BUILT_IN_ROLES.map((roleName) => ({
        name: roleName,
        permissions: getRolePermissions(roleName),
        system: true,
      })),
    ),
  ]);

  const customRoleRecords: RoleRecord[] = customRoles
    .filter((role) => !isBuiltInRole(role.name))
    .map((role) => ({
      name: role.name,
      permissions: toUniquePermissions((role.permissions as Permission[]) || []),
      system: false,
    }));

  return [...systemRoles, ...customRoleRecords];
}

export async function createRole(
  name: string,
  permissions: Permission[],
): Promise<RoleRecord> {
  await connectToDatabase();

  const normalizedName = normalizeRoleName(name);

  if (!normalizedName) {
    throw new Error("Role name is required.");
  }

  if (isBuiltInRole(normalizedName)) {
    throw new Error("This role name is reserved by the system.");
  }

  const uniquePermissions = toUniquePermissions(permissions);

  if (uniquePermissions.length === 0) {
    throw new Error("Choose at least one permission.");
  }

  const role = await UserRole.findOneAndUpdate(
    { name: normalizedName },
    {
      name: normalizedName,
      permissions: uniquePermissions,
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    },
  ).lean();

  return {
    name: role!.name,
    permissions: toUniquePermissions((role!.permissions as Permission[]) || []),
    system: false,
  };
}

export async function getRolePermissionsByName(name: string) {
  const normalizedName = normalizeRoleName(name);

  if (isBuiltInRole(normalizedName)) {
    return getRolePermissions(normalizedName);
  }

  await connectToDatabase();

  const customRole = await UserRole.findOne({ name: normalizedName })
    .select("permissions")
    .lean();

  if (!customRole) {
    return null;
  }

  return toUniquePermissions((customRole.permissions as Permission[]) || []);
}
