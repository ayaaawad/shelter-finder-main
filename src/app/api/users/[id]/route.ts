import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/apiAuth";
import { userUpdateSchema } from "@/lib/schemas";
import { updateUserRoleAndPermissions } from "@/services/userService";

function isAtlasNetworkAccessError(message: string) {
  const normalized = message.toLowerCase();

  return [
    "whitelist",
    "could not connect to any servers",
    "server selection",
    "mongoose server selection",
  ].some((fragment) => normalized.includes(fragment));
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { response } = await requirePermission("user.manage");

  if (response) {
    return response;
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = userUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid user update data",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const user = await updateUserRoleAndPermissions(id, parsed.data);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "User updated", user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update user";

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
      { error: message || "Unable to update user" },
      { status: 500 },
    );
  }
}
