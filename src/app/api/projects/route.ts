import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/apiAuth";
import { getPagination } from "@/lib/pagination";
import { projectSchema } from "@/lib/schemas";
import { createProject, listProjects } from "@/services/projectService";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const { page, limit } = getPagination(
    searchParams.get("page") ?? undefined,
    searchParams.get("limit") ?? undefined,
  );

  const maxPrice = searchParams.get("maxPrice");
  const minCapacity = searchParams.get("minCapacity");
  const response = await listProjects({
    page,
    limit,
    search: searchParams.get("search") ?? undefined,
    city: searchParams.get("city") ?? undefined,
    housingType:
      (searchParams.get("housingType") as "rental" | "shelter" | "shared" | null) ??
      undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    minCapacity: minCapacity ? Number(minCapacity) : undefined,
  });

  return NextResponse.json(response);
}

export async function POST(req: Request) {
  const { session, response } = await requirePermission("project.create");

  if (response) {
    return response;
  }

  try {
    const body = await req.json();
    const parsed = projectSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid listing data",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const project = await createProject(parsed.data, session!.user.id);

    return NextResponse.json(
      {
        message: "Listing created",
        project,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create listing" },
      { status: 500 },
    );
  }
}
