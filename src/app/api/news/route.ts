import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/apiAuth";
import { getPagination } from "@/lib/pagination";
import { newsSchema } from "@/lib/schemas";
import { createNews, listNews } from "@/services/newsService";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const { page, limit } = getPagination(
    searchParams.get("page") ?? undefined,
    searchParams.get("limit") ?? undefined,
  );

  const result = await listNews({
    page,
    limit,
    search: searchParams.get("search") ?? undefined,
  });

  return NextResponse.json(result);
}

export async function POST(req: Request) {
  const { response } = await requirePermission("news.create");

  if (response) {
    return response;
  }

  try {
    const body = await req.json();
    const parsed = newsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid news data",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const news = await createNews(parsed.data);

    return NextResponse.json({ message: "News created", news }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create news" },
      { status: 500 },
    );
  }
}
