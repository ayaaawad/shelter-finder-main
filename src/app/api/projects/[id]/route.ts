import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/apiAuth";
import { projectSchema } from "@/lib/schemas";
import {
  deleteProject,
  getProjectById,
  updateProject,
} from "@/services/projectService";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  return NextResponse.json({ project });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { response } = await requirePermission("project.edit");

  if (response) {
    return response;
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = projectSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid listing data",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const project = await updateProject(id, parsed.data);

    if (!project) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Listing updated", project });
  } catch {
    return NextResponse.json(
      { error: "Unable to update listing" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { response } = await requirePermission("project.delete");

  if (response) {
    return response;
  }

  const { id } = await params;
  const deleted = await deleteProject(id);

  if (!deleted) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "Listing deleted" });
}
