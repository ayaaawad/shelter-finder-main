import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/apiAuth";
import { getPagination } from "@/lib/pagination";
import { blogSchema } from "@/lib/schemas";
import { createBlog, listBlogs } from "@/services/blogService";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const { page, limit } = getPagination(
    searchParams.get("page") ?? undefined,
    searchParams.get("limit") ?? undefined,
  );

  const result = await listBlogs({
    page,
    limit,
    search: searchParams.get("search") ?? undefined,
  });

  return NextResponse.json(result);
}

export async function POST(req: Request) {
  const { response } = await requirePermission("blog.create");

  if (response) {
    return response;
  }

  try {
    const body = await req.json();
    const parsed = blogSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid blog data",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const blog = await createBlog(parsed.data);

    return NextResponse.json({ message: "Blog created", blog }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create blog" },
      { status: 500 },
    );
  }
}
