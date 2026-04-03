import mongoose, { Model, Schema, Types } from "mongoose";

export interface INews {
  _id: Types.ObjectId;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const newsSchema = new Schema<INews>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
      index: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 12000,
    },
  },
  {
    timestamps: true,
  },
);

const News: Model<INews> =
  mongoose.models.News || mongoose.model<INews>("News", newsSchema);

export default News;
