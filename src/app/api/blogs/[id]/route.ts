import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/apiAuth";
import { blogSchema } from "@/lib/schemas";
import { deleteBlog, getBlogById, updateBlog } from "@/services/blogService";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const blog = await getBlogById(id);

  if (!blog) {
    return NextResponse.json({ error: "Blog not found" }, { status: 404 });
  }

  return NextResponse.json({ blog });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { response } = await requirePermission("blog.edit");

  if (response) {
    return response;
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = blogSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid blog data",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const blog = await updateBlog(id, parsed.data);

    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Blog updated", blog });
  } catch {
    return NextResponse.json(
      { error: "Unable to update blog" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { response } = await requirePermission("blog.delete");

  if (response) {
    return response;
  }

  const { id } = await params;
  const deleted = await deleteBlog(id);

  if (!deleted) {
    return NextResponse.json({ error: "Blog not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "Blog deleted" });
}
