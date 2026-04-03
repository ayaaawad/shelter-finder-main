import Link from "next/link";

import PageIntro from "@/components/ui/PageIntro";
import Pagination from "@/components/ui/Pagination";
import { formatDate } from "@/lib/formatters";
import { listNews } from "@/services/newsService";

type NewsPageProps = {
  searchParams: Promise<{ page?: string; search?: string }>;
};

export default async function NewsPage({ searchParams }: NewsPageProps) {
  const params = await searchParams;
  const page = Math.max(Number(params.page || 1), 1);

  let newsUnavailable = false;
  let news: Awaited<ReturnType<typeof listNews>>["news"] = [];
  let meta: Awaited<ReturnType<typeof listNews>>["meta"] = {
    page,
    limit: 8,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  };

  try {
    const result = await listNews({
      page,
      limit: 8,
      search: params.search,
    });

    news = result.news;
    meta = result.meta;
  } catch {
    newsUnavailable = true;
  }

  return (
    <div className="space-y-6 pb-10">
      <PageIntro
        eyebrow="News"
        title="Displacement and Housing Updates"
        description="Timely updates relevant to shelter access and living conditions in Lebanon."
      />

      <form action="/news" className="panel flex gap-3 p-4">
        <input
          name="search"
          defaultValue={params.search}
          placeholder="Search news"
          className="w-full rounded-xl border border-[var(--border)] px-3 py-2 text-sm outline-none ring-[var(--brand)] focus:ring-2"
        />
        <button className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white">
          Search
        </button>
      </form>

      <section className="space-y-4">
        {newsUnavailable ? (
          <p className="panel p-5 text-sm text-amber-800">
            News is temporarily unavailable because database access is blocked. Add your IP address in MongoDB Atlas Network Access, then refresh.
          </p>
        ) : news.length === 0 ? (
          <p className="panel p-5 text-sm text-[var(--muted-ink)]">No news items available yet.</p>
        ) : (
          news.map((item) => (
            <article key={item._id.toString()} className="panel card-shadow p-5">
              <p className="text-xs uppercase tracking-wide text-[var(--accent)]">
                {formatDate(item.createdAt)}
              </p>
              <h2 className="font-heading mt-1 text-3xl leading-tight">{item.title}</h2>
              <p className="mt-3 line-clamp-2 text-sm leading-7 text-[var(--muted-ink)]">
                {item.content}
              </p>
              <Link
                href={`/news/${item._id.toString()}`}
                className="mt-4 inline-flex rounded-full bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white"
              >
                Open Update
              </Link>
            </article>
          ))
        )}
      </section>

      {!newsUnavailable ? (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          basePath="/news"
          searchParams={{ search: params.search }}
        />
      ) : null}
    </div>
  );
}
