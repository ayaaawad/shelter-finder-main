import mongoose from "mongoose";
import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/db";
import ImageAsset from "@/models/ImageAsset";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return new NextResponse("Image not found", { status: 404 });
  }

  await connectToDatabase();

  const image = await ImageAsset.findById(id)
    .select("contentType data originalName size updatedAt")
    .exec();

  if (!image) {
    return new NextResponse("Image not found", { status: 404 });
  }

  const body = new Uint8Array(image.data);

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": image.contentType,
      "Content-Length": String(image.size),
      "Content-Disposition": `inline; filename="${encodeURIComponent(image.originalName)}"`,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
