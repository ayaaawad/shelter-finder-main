import mongoose from "mongoose";

import { connectToDatabase } from "@/lib/db";
import { getPaginationMeta } from "@/lib/pagination";
import News from "@/models/News";

export async function listNews({
  page,
  limit,
  search,
}: {
  page: number;
  limit: number;
  search?: string;
}) {
  await connectToDatabase();

  const query = search
    ? {
        $or: [
          { title: { $regex: search, $options: "i" } },
          { content: { $regex: search, $options: "i" } },
        ],
      }
    : {};

  const skip = (page - 1) * limit;

  const [news, total] = await Promise.all([
    News.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    News.countDocuments(query),
  ]);

  return {
    news,
    meta: getPaginationMeta(total, page, limit),
  };
}

export async function getNewsById(id: string) {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  return News.findById(id).lean();
}

export async function createNews(data: { title: string; content: string }) {
  await connectToDatabase();
  return News.create(data);
}

export async function updateNews(
  id: string,
  data: Partial<{ title: string; content: string }>,
) {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  return News.findByIdAndUpdate(id, data, { new: true }).lean();
}

export async function deleteNews(id: string) {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  return News.findByIdAndDelete(id).lean();
}
