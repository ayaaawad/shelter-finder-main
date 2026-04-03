import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/db";
import { getRolePermissions } from "@/lib/permissions";
import { registerSchema } from "@/lib/schemas";
import User from "@/models/User";

function isAtlasNetworkAccessError(message: string) {
  const normalized = message.toLowerCase();

  return [
    "whitelist",
    "could not connect to any servers",
    "server selection",
    "mongoose server selection",
  ].some((fragment) => normalized.includes(fragment));
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid registration data",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const existingUser = await User.findOne({
      email: parsed.data.email.toLowerCase(),
    }).lean();

    const userCount = await User.countDocuments({});

    const role =
      userCount === 0
        ? "admin"
        : parsed.data.accountType === "offer"
          ? "landlord"
          : "tenant";

    if (existingUser) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 409 },
      );
    }

    const user = await User.create({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
      role,
      permissions: getRolePermissions(role),
    });

    return NextResponse.json(
      {
        message: "Registration successful",
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to register user";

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
      { error: message },
      { status: 500 },
    );
  }
}
