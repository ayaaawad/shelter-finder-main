import mongoose, { Model, Schema, Types } from "mongoose";

export type SiteContentKey = "home" | "about" | "services";

export interface ISiteContent {
  _id: Types.ObjectId;
  key: SiteContentKey;
  title: string;
  body: string;
  updatedAt: Date;
  createdAt: Date;
}

const siteContentSchema = new Schema<ISiteContent>(
  {
    key: {
      type: String,
      enum: ["home", "about", "services"],
      required: true,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20000,
    },
  },
  {
    timestamps: true,
  },
);

const SiteContent: Model<ISiteContent> =
  mongoose.models.SiteContent ||
  mongoose.model<ISiteContent>("SiteContent", siteContentSchema);

export default SiteContent;
