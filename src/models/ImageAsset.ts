import mongoose, { Model, Schema, Types } from "mongoose";

export interface IImageAsset {
  _id: Types.ObjectId;
  contentType: string;
  originalName: string;
  size: number;
  data: Buffer;
  createdAt: Date;
  updatedAt: Date;
}

const imageAssetSchema = new Schema<IImageAsset>(
  {
    contentType: {
      type: String,
      required: true,
      trim: true,
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 260,
    },
    size: {
      type: Number,
      required: true,
      min: 1,
    },
    data: {
      type: Buffer,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const ImageAsset: Model<IImageAsset> =
  mongoose.models.ImageAsset ||
  mongoose.model<IImageAsset>("ImageAsset", imageAssetSchema);

export default ImageAsset;