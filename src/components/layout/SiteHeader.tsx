import Link from "next/link";

import DashboardSignOutButton from "@/components/dashboard/DashboardSignOutButton";
import { auth } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/permissions";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Listings" },
  { href: "/blog", label: "Blog" },
  { href: "/news", label: "News" },
  { href: "/contact", label: "Contact" },
];

export default async function SiteHeader() {
  const session = await auth();
  const canOpenDashboard = canAccessDashboard(session?.user);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[color:var(--surface)]/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-bold tracking-wide text-[var(--ink)]">
          Shelter Finder Lebanon
        </Link>

        <nav className="flex flex-wrap items-center gap-2 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3 py-1.5 text-[var(--muted-ink)] transition hover:bg-[var(--warm)] hover:text-[var(--ink)]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 text-sm">
          {session?.user ? (
            <>
              <span className="rounded-full bg-[var(--cool)] px-3 py-1 text-[var(--ink)]">
                {session.user.role}
              </span>
              {canOpenDashboard ? (
                <Link
                  href="/dashboard"
                  className="rounded-full bg-[var(--brand)] px-4 py-2 font-semibold text-white transition hover:opacity-90"
                >
                  Dashboard
                </Link>
              ) : null}
              <DashboardSignOutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-[var(--muted-ink)] transition hover:bg-[var(--warm)]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-[var(--brand)] px-4 py-2 font-semibold text-white transition hover:opacity-90"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
