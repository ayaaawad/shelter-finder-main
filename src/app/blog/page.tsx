import Link from "next/link";

import PageIntro from "@/components/ui/PageIntro";
import Pagination from "@/components/ui/Pagination";
import { formatDate } from "@/lib/formatters";
import { listBlogs } from "@/services/blogService";

type BlogPageProps = {
  searchParams: Promise<{ page?: string; search?: string }>;
};

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const params = await searchParams;

  const page = Math.max(Number(params.page || 1), 1);

  let blogsUnavailable = false;
  let blogs: Awaited<ReturnType<typeof listBlogs>>["blogs"] = [];
  let meta: Awaited<ReturnType<typeof listBlogs>>["meta"] = {
    page,
    limit: 6,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  };

  try {
    const result = await listBlogs({
      page,
      limit: 6,
      search: params.search,
    });

    blogs = result.blogs;
    meta = result.meta;
  } catch {
    blogsUnavailable = true;
  }

  return (
    <div className="space-y-6 pb-10">
      <PageIntro
        eyebrow="Blog"
        title="Guides, Housing Advice, and Community Updates"
        description="Read practical content on housing safety, legal basics, and support pathways in Lebanon."
      />

      <form action="/blog" className="panel flex gap-3 p-4">
        <input
          name="search"
          defaultValue={params.search}
          placeholder="Search blog articles"
          className="w-full rounded-xl border border-[var(--border)] px-3 py-2 text-sm outline-none ring-[var(--brand)] focus:ring-2"
        />
        <button className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white">
          Search
        </button>
      </form>

      <section className="grid gap-4 md:grid-cols-2">
        {blogsUnavailable ? (
          <p className="panel p-5 text-sm text-amber-800">
            Blog is temporarily unavailable because database access is blocked. Add your IP address in MongoDB Atlas Network Access, then refresh.
          </p>
        ) : blogs.length === 0 ? (
          <p className="panel p-5 text-sm text-[var(--muted-ink)]">
            No blog posts available yet.
          </p>
        ) : (
          blogs.map((post) => (
            <article key={post._id.toString()} className="panel card-shadow overflow-hidden">
              <img
                src={post.image || "/placeholder-shelter.svg"}
                alt={post.title}
                className="h-52 w-full object-cover"
              />
              <div className="space-y-2 p-5">
                <p className="text-xs uppercase tracking-wide text-[var(--accent)]">
                  {formatDate(post.createdAt)}
                </p>
                <h2 className="font-heading text-3xl leading-tight">{post.title}</h2>
                <p className="line-clamp-3 text-sm leading-7 text-[var(--muted-ink)]">
                  {post.content}
                </p>
                <Link
                  href={`/blog/${post._id.toString()}`}
                  className="inline-flex rounded-full bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white"
                >
                  Read More
                </Link>
              </div>
            </article>
          ))
        )}
      </section>

      {!blogsUnavailable ? (
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          basePath="/blog"
          searchParams={{ search: params.search }}
        />
      ) : null}
    </div>
  );
}
