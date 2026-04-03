import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/apiAuth";
import { siteContentSchema } from "@/lib/schemas";
import { SiteContentKey } from "@/models/SiteContent";
import { getSiteContent, updateSiteContent } from "@/services/siteContentService";

function isValidContentKey(value: string): value is SiteContentKey {
  return ["home", "about", "services"].includes(value);
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;

  if (!isValidContentKey(key)) {
    return NextResponse.json({ error: "Invalid content key" }, { status: 400 });
  }

  const content = await getSiteContent(key);
  return NextResponse.json({ content });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { response } = await requirePermission("content.edit");

  if (response) {
    return response;
  }

  const { key } = await params;

  if (!isValidContentKey(key)) {
    return NextResponse.json({ error: "Invalid content key" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = siteContentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid content payload",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const content = await updateSiteContent(key, parsed.data);

    return NextResponse.json({ message: "Content updated", content });
  } catch {
    return NextResponse.json(
      { error: "Unable to update content" },
      { status: 500 },
    );
  }
}
