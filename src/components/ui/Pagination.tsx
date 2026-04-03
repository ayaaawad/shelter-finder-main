import Link from "next/link";

type PaginationProps = {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string | number | undefined>;
};

function buildUrl(
  basePath: string,
  page: number,
  searchParams?: Record<string, string | number | undefined>,
) {
  const params = new URLSearchParams();

  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (value !== undefined && value !== "") {
        params.set(key, String(value));
      }
    }
  }

  params.set("page", String(page));

  return `${basePath}?${params.toString()}`;
}

export default function Pagination({
  page,
  totalPages,
  basePath,
  searchParams,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      <Link
        href={buildUrl(basePath, Math.max(page - 1, 1), searchParams)}
        className="rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--ink)] transition hover:bg-[var(--warm)]"
        aria-disabled={page <= 1}
      >
        Previous
      </Link>
      <span className="text-sm text-[var(--muted-ink)]">
        Page {page} of {totalPages}
      </span>
      <Link
        href={buildUrl(basePath, Math.min(page + 1, totalPages), searchParams)}
        className="rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--ink)] transition hover:bg-[var(--warm)]"
        aria-disabled={page >= totalPages}
      >
        Next
      </Link>
    </div>
  );
}
