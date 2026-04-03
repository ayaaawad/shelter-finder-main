import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/apiAuth";
import { newsSchema } from "@/lib/schemas";
import { deleteNews, getNewsById, updateNews } from "@/services/newsService";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const news = await getNewsById(id);

  if (!news) {
    return NextResponse.json({ error: "News item not found" }, { status: 404 });
  }

  return NextResponse.json({ news });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { response } = await requirePermission("news.edit");

  if (response) {
    return response;
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = newsSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid news data",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const news = await updateNews(id, parsed.data);

    if (!news) {
      return NextResponse.json({ error: "News item not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "News updated", news });
  } catch {
    return NextResponse.json(
      { error: "Unable to update news" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { response } = await requirePermission("news.delete");

  if (response) {
    return response;
  }

  const { id } = await params;
  const deleted = await deleteNews(id);

  if (!deleted) {
    return NextResponse.json({ error: "News item not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "News deleted" });
}
