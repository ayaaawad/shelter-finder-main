import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/apiAuth";
import { listProjectSubmissions } from "@/services/projectService";

export async function GET() {
  const { session, response } = await requirePermission("project.view_submissions");

  if (response) {
    return response;
  }

  const isAdmin = session?.user?.role?.toLowerCase() === "admin";
  const submissions = isAdmin
    ? await listProjectSubmissions()
    : await listProjectSubmissions(undefined, session!.user.id);

  return NextResponse.json({ submissions });
}
