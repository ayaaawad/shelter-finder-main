import mongoose, { Model, Schema, Types } from "mongoose";

export type HousingType = "rental" | "shelter" | "shared";

export interface IProject {
  _id: Types.ObjectId;
  title: string;
  description: string;
  images: string[];
  location: string;
  housingType: HousingType;
  price: number;
  capacity: number;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
    images: {
      type: [String],
      default: [],
    },
    location: {
      type: String,
      required: true,
      trim: true,
      index: true,
      maxlength: 180,
    },
    housingType: {
      type: String,
      enum: ["rental", "shelter", "shared"],
      default: "rental",
      index: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

projectSchema.index({ title: "text", description: "text", location: "text" });

const Project: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>("Project", projectSchema);

export default Project;
