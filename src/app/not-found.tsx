import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="mx-auto my-16 max-w-2xl rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">404</p>
      <h1 className="font-heading mt-2 text-4xl text-[var(--ink)]">Page not found</h1>
      <p className="mt-3 text-sm text-[var(--muted-ink)]">
        The page you requested does not exist or may have been moved.
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex rounded-full bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-white"
      >
        Return Home
      </Link>
    </div>
  );
}
