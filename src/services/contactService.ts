import { connectToDatabase } from "@/lib/db";
import Contact from "@/models/Contact";

export async function createContact(data: {
  name: string;
  email: string;
  message: string;
}) {
  await connectToDatabase();
  return Contact.create(data);
}

export async function listContacts() {
  await connectToDatabase();
  return Contact.find({}).sort({ createdAt: -1 }).lean();
}
