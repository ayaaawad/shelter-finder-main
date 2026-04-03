import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/apiAuth";
import { listUsers } from "@/services/userService";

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
    const users = await listUsers();

    return NextResponse.json({ users });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load users";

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
      { error: "Unable to load users" },
      { status: 500 },
    );
  }
}
