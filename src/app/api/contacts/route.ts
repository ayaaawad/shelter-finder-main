import { NextResponse } from "next/server";

import { requirePermission } from "@/lib/apiAuth";
import { contactSchema } from "@/lib/schemas";
import { createContact, listContacts } from "@/services/contactService";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid contact data",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const contact = await createContact(parsed.data);

    return NextResponse.json(
      { message: "Message received", contact },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to submit contact form" },
      { status: 500 },
    );
  }
}

export async function GET() {
  const { response } = await requirePermission("contact.view");

  if (response) {
    return response;
  }

  const contacts = await listContacts();

  return NextResponse.json({ contacts });
}
