"use client";

import { signOut } from "next-auth/react";

export default function DashboardSignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--warm)]"
    >
      Sign Out
    </button>
  );
}
