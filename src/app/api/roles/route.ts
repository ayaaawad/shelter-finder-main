import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/apiAuth";
import { roleCreateSchema } from "@/lib/schemas";
import { createRole, listRoles } from "@/services/roleService";

function isAtlasNetworkAccessError(message: string) {
  const normalized = message.toLowerCase();

  return [
    "whitelist",
    "could not connect to any servers",
    "server selection",
    "mongoose server selection",
  ].some((fragment) => normalized.includes(fragment));
}

export async function GET() {
  const { response } = await requirePermission("user.manage");

  if (response) {
    return response;
  }

  try {
    const roles = await listRoles();
    return NextResponse.json({ roles });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load roles";

    if (isAtlasNetworkAccessError(message)) {
      return NextResponse.json(
        {
          error:
            "MongoDB Atlas blocked this IP. Add your current IP (or 0.0.0.0/0 for development) to Atlas Network Access, then try again.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { error: "Unable to load roles" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  const { response } = await requirePermission("user.manage");

  if (response) {
    return response;
  }

  try {
    const body = await req.json();
    const parsed = roleCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid role data",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const role = await createRole(parsed.data.name, parsed.data.permissions);

    return NextResponse.json(
      { message: "Role created", role },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create role";

    if (isAtlasNetworkAccessError(message)) {
      return NextResponse.json(
        {
          error:
            "MongoDB Atlas blocked this IP. Add your current IP (or 0.0.0.0/0 for development) to Atlas Network Access, then try again.",
        },
        { status: 500 },
      );
    }

    if (
      message.toLowerCase().includes("reserved") ||
      message.toLowerCase().includes("at least one") ||
      message.toLowerCase().includes("required")
    ) {
      return NextResponse.json({ error: message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Unable to create role" },
      { status: 500 },
    );
  }
}
