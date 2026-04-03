import { NextResponse } from "next/server";

import { requireAuth } from "@/lib/apiAuth";
import { connectToDatabase } from "@/lib/db";
import ImageAsset from "@/models/ImageAsset";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { response } = await requireAuth();

  if (response) {
    return response;
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file format" },
        { status: 400 },
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (buffer.byteLength > MAX_IMAGE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image is too large. Maximum size is 5MB." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const image = await ImageAsset.create({
      contentType: file.type,
      originalName: file.name || "uploaded-image",
      size: buffer.byteLength,
      data: buffer,
    });

    return NextResponse.json(
      {
        message: "Upload successful",
        url: `/api/images/${image._id.toString()}`,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
