export type DefaultRole =
  | "admin"
  | "editor"
  | "manager"
  | "landlord"
  | "tenant";
export type Role = string;

export type Permission =
  | "blog.create"
  | "blog.edit"
  | "blog.delete"
  | "news.create"
  | "news.edit"
  | "news.delete"
  | "project.create"
  | "project.edit"
  | "project.delete"
  | "project.view_submissions"
  | "content.edit"
  | "contact.view"
  | "user.manage";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  permissions: Permission[];
};
