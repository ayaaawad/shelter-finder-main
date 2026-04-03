import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/apiAuth";
import { projectSubmissionSchema } from "@/lib/schemas";
import {
  createProjectSubmission,
  listProjectSubmissions,
} from "@/services/projectService";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = projectSubmissionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid submission data",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const submission = await createProjectSubmission(id, parsed.data);

    if (!submission) {
      return NextResponse.json(
        { error: "Listing not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Your interest has been submitted", submission },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to submit interest" },
      { status: 500 },
    );
  }
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { session, response } = await requirePermission("project.view_submissions");

  if (response) {
    return response;
  }

  const { id } = await params;
  const isAdmin = session?.user?.role?.toLowerCase() === "admin";
  const submissions = isAdmin
    ? await listProjectSubmissions(id)
    : await listProjectSubmissions(id, session!.user.id);

  return NextResponse.json({ submissions });
}
