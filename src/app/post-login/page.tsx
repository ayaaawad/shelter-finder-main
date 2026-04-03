import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/permissions";

export default async function PostLoginPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (canAccessDashboard(session.user)) {
    redirect("/dashboard");
  }

  redirect("/");
}
