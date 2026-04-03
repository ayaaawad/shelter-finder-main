import mongoose from "mongoose";

import { connectToDatabase } from "@/lib/db";
import { getRolePermissions, normalizeRoleName } from "@/lib/permissions";
import User from "@/models/User";
import { Permission } from "@/types/auth";

import { getRolePermissionsByName } from "@/services/roleService";

export async function listUsers() {
  await connectToDatabase();
  return User.find({})
    .select("name email role permissions createdAt")
    .sort({ createdAt: -1 })
    .lean();
}

export async function updateUserRoleAndPermissions(
  userId: string,
  data: {
    role: string;
    permissions?: Permission[];
  },
) {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return null;
  }

  const normalizedRole = normalizeRoleName(data.role);

  const permissions = data.permissions?.length
    ? data.permissions
    : (await getRolePermissionsByName(normalizedRole)) ||
      getRolePermissions(normalizedRole);

  return User.findByIdAndUpdate(
    userId,
    {
      role: normalizedRole,
      permissions,
    },
    { new: true },
  )
    .select("name email role permissions createdAt")
    .lean();
}
