import mongoose, { Model, Schema, Types } from "mongoose";

import { Permission } from "@/types/auth";

export interface IUserRole {
  _id: Types.ObjectId;
  name: string;
  permissions: Permission[];
  createdAt: Date;
  updatedAt: Date;
}

const userRoleSchema = new Schema<IUserRole>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
      index: true,
    },
    permissions: {
      type: [String],
      required: true,
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

const UserRole: Model<IUserRole> =
  mongoose.models.UserRole ||
  mongoose.model<IUserRole>("UserRole", userRoleSchema);

export default UserRole;
