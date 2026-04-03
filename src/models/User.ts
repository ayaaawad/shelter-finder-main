import bcrypt from "bcryptjs";
import mongoose, { Model, Schema, Types } from "mongoose";

import { getRolePermissions } from "@/lib/permissions";
import { Permission } from "@/types/auth";

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: string;
  permissions: Permission[];
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      required: true,
      default: "tenant",
      lowercase: true,
      trim: true,
      maxlength: 80,
    },
    permissions: {
      type: [String],
      default: getRolePermissions("tenant"),
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function hashPassword() {
  if (this.isModified("role") && !this.isModified("permissions")) {
    const rolePermissions = getRolePermissions(this.role);
    if (rolePermissions.length > 0) {
      this.permissions = rolePermissions;
    }
  }

  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.pre("findOneAndUpdate", function syncPermissions() {
  const update = this.getUpdate() as {
    role?: string;
    permissions?: Permission[];
    $set?: {
      role?: string;
      permissions?: Permission[];
    };
  };

  const role = update.role ?? update.$set?.role;
  const hasCustomPermissions =
    Boolean(update.permissions) || Boolean(update.$set?.permissions);

  if (role && !hasCustomPermissions) {
    const rolePermissions = getRolePermissions(role);

    if (rolePermissions.length > 0) {
      if (!update.$set) {
        update.$set = {};
      }
      update.$set.permissions = rolePermissions;
      this.setUpdate(update);
    }
  }
});

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", userSchema);

export default User;
