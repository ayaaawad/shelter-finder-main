import { z } from "zod";

const mongoImagePathRegex = /^\/api\/images\/[a-f\d]{24}$/i;
const absoluteMongoImagePathRegex = /^https?:\/\/[^/\s]+\/api\/images\/[a-f\d]{24}$/i;

const uploadedImagePathSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      mongoImagePathRegex.test(value) ||
      absoluteMongoImagePathRegex.test(value),
    "Invalid uploaded image path",
  );

export const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  accountType: z.enum(["seek", "offer"]),
});

export const projectSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(4000),
  images: z
    .array(uploadedImagePathSchema)
    .min(1, "At least one uploaded image is required"),
  location: z.string().trim().min(2).max(180),
  housingType: z.enum(["rental", "shelter", "shared"]).default("rental"),
  price: z.coerce.number().min(0),
  capacity: z.coerce.number().int().min(1),
});

export const projectSubmissionSchema = z.object({
  name: z.string().min(2).max(120),
  phone: z.string().min(5).max(30),
  message: z.string().min(5).max(2000),
});

export const blogSchema = z.object({
  title: z.string().trim().min(3).max(180),
  content: z.string().trim().min(10).max(12000),
  image: uploadedImagePathSchema,
});

export const newsSchema = z.object({
  title: z.string().trim().min(3).max(180),
  content: z.string().trim().min(10).max(12000),
});

export const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  message: z.string().min(5).max(4000),
});

export const siteContentSchema = z.object({
  title: z.string().min(3).max(200),
  body: z.string().min(20).max(20000),
});

const permissionEnum = z.enum([
  "blog.create",
  "blog.edit",
  "blog.delete",
  "news.create",
  "news.edit",
  "news.delete",
  "project.create",
  "project.edit",
  "project.delete",
  "project.view_submissions",
  "content.edit",
  "contact.view",
  "user.manage",
]);

const roleNameSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9 _-]*$/, "Role name can contain letters, numbers, spaces, dashes, and underscores only.");

export const userUpdateSchema = z.object({
  role: roleNameSchema,
  permissions: z.array(permissionEnum).optional(),
});

export const roleCreateSchema = z.object({
  name: roleNameSchema,
  permissions: z.array(permissionEnum).min(1),
});
