import mongoose, { Model, Schema, Types } from "mongoose";

export interface IProjectSubmission {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  name: string;
  phone: string;
  message: string;
  createdAt: Date;
  updatedAt: Date;
}

const projectSubmissionSchema = new Schema<IProjectSubmission>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
  },
  {
    timestamps: true,
  },
);

const ProjectSubmission: Model<IProjectSubmission> =
  mongoose.models.ProjectSubmission ||
  mongoose.model<IProjectSubmission>("ProjectSubmission", projectSubmissionSchema);

export default ProjectSubmission;
