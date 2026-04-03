import { notFound } from "next/navigation";

import { formatDate } from "@/lib/formatters";
import { getBlogById } from "@/services/blogService";

type BlogDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function BlogDetailsPage({ params }: BlogDetailsPageProps) {
  const { id } = await params;

  let blog: Awaited<ReturnType<typeof getBlogById>> = null;
  let blogUnavailable = false;

  try {
    blog = await getBlogById(id);
  } catch {
    blogUnavailable = true;
  }

  if (blogUnavailable) {
    return (
      <div className="panel mx-auto my-10 max-w-3xl border-amber-200 bg-amber-50 p-6 text-amber-800">
        <h1 className="font-heading text-3xl">Blog temporarily unavailable</h1>
        <p className="mt-2 text-sm">
          The platform cannot reach MongoDB Atlas right now. Add your current IP in Atlas Network Access, then refresh this page.
        </p>
      </div>
    );
  }

  if (!blog) {
    notFound();
  }

  return (
    <article className="panel card-shadow mx-auto max-w-4xl space-y-4 overflow-hidden pb-8">
      <img
        src={blog.image || "/placeholder-shelter.svg"}
        alt={blog.title}
        className="h-72 w-full object-cover"
      />
      <div className="px-6">
        <p className="text-xs uppercase tracking-wide text-[var(--accent)]">
          {formatDate(blog.createdAt)}
        </p>
        <h1 className="font-heading mt-2 text-4xl leading-tight">{blog.title}</h1>
        <div className="prose-read mt-4 whitespace-pre-wrap">{blog.content}</div>
      </div>
    </article>
  );
}
