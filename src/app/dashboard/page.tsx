import Link from "next/link";

import { auth } from "@/lib/auth";
import {
  BLOG_SECTION_PERMISSIONS,
  NEWS_SECTION_PERMISSIONS,
  PROJECT_SECTION_PERMISSIONS,
  hasAnyPermission,
} from "@/lib/permissions";
import { Permission } from "@/types/auth";
import { getDashboardStats } from "@/services/dashboardService";

const widgets: Array<{
  key: keyof Awaited<ReturnType<typeof getDashboardStats>>;
  label: string;
  href: string;
  permissions?: Permission[];
}> = [
  { key: "projects", label: "Listings", href: "/dashboard/projects", permissions: PROJECT_SECTION_PERMISSIONS },
  { key: "blogs", label: "Blog Posts", href: "/dashboard/blogs", permissions: BLOG_SECTION_PERMISSIONS },
  { key: "news", label: "News Items", href: "/dashboard/news", permissions: NEWS_SECTION_PERMISSIONS },
  { key: "contacts", label: "Contact Messages", href: "/dashboard/contacts", permissions: ["contact.view"] },
  {
    key: "submissions",
    label: "Housing Request Submissions",
    href: "/dashboard/submissions",
    permissions: ["project.view_submissions"],
  },
  { key: "users", label: "Users", href: "/dashboard/users", permissions: ["user.manage"] },
];

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ forbidden?: string }>;
}) {
  const params = await searchParams;
  const session = await auth();

  let statsUnavailable = false;
  let stats: Awaited<ReturnType<typeof getDashboardStats>> = {
    projects: 0,
    blogs: 0,
    news: 0,
    contacts: 0,
    submissions: 0,
    users: 0,
  };

  try {
    stats = await getDashboardStats({
      userId: session?.user?.id,
      role: session?.user?.role,
    });
  } catch {
    statsUnavailable = true;
  }

  const visibleWidgets = widgets.filter((widget) => {
    if (!widget.permissions) {
      return true;
    }

    return hasAnyPermission(session?.user, widget.permissions);
  });

  return (
    <div className="space-y-5">
      <header className="panel card-shadow p-6">
        <h1 className="font-heading text-4xl">Dashboard</h1>
        <p className="mt-2 text-sm text-[var(--muted-ink)]">
          Manage housing listings, editorial content, and submissions with role-based access.
        </p>
      </header>

      {params.forbidden ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          You do not have permission to open that section.
        </p>
      ) : null}

      {statsUnavailable ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Dashboard data is temporarily unavailable because database access is blocked. Add your IP in MongoDB Atlas Network Access, then refresh.
        </p>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visibleWidgets.map((widget) => (
          <Link key={widget.key} href={widget.href} className="panel card-shadow p-5 transition hover:-translate-y-0.5">
            <p className="text-sm text-[var(--muted-ink)]">{widget.label}</p>
            <p className="mt-2 text-3xl font-semibold text-[var(--ink)]">{stats[widget.key]}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
