import mongoose from "mongoose";

import { connectToDatabase } from "@/lib/db";
import { getPaginationMeta } from "@/lib/pagination";
import Blog from "@/models/Blog";

export async function listBlogs({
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

  const [blogs, total] = await Promise.all([
    Blog.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Blog.countDocuments(query),
  ]);

  return {
    blogs,
    meta: getPaginationMeta(total, page, limit),
  };
}

export async function getBlogById(id: string) {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  return Blog.findById(id).lean();
}

export async function createBlog(data: {
  title: string;
  content: string;
  image: string;
}) {
  await connectToDatabase();
  return Blog.create(data);
}

export async function updateBlog(
  id: string,
  data: Partial<{ title: string; content: string; image: string }>,
) {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  return Blog.findByIdAndUpdate(id, data, { new: true }).lean();
}

export async function deleteBlog(id: string) {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  return Blog.findByIdAndDelete(id).lean();
}
