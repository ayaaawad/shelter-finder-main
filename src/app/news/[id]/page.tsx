import { notFound } from "next/navigation";

import { formatDate } from "@/lib/formatters";
import { getNewsById } from "@/services/newsService";

type NewsDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function NewsDetailsPage({ params }: NewsDetailsPageProps) {
  const { id } = await params;

  let item: Awaited<ReturnType<typeof getNewsById>> = null;
  let newsUnavailable = false;

  try {
    item = await getNewsById(id);
  } catch {
    newsUnavailable = true;
  }

  if (newsUnavailable) {
    return (
      <div className="panel mx-auto my-10 max-w-3xl border-amber-200 bg-amber-50 p-6 text-amber-800">
        <h1 className="font-heading text-3xl">News temporarily unavailable</h1>
        <p className="mt-2 text-sm">
          The platform cannot reach MongoDB Atlas right now. Add your current IP in Atlas Network Access, then refresh this page.
        </p>
      </div>
    );
  }

  if (!item) {
    notFound();
  }

  return (
    <article className="panel card-shadow mx-auto max-w-4xl space-y-4 p-6 sm:p-8">
      <p className="text-xs uppercase tracking-wide text-[var(--accent)]">
        {formatDate(item.createdAt)}
      </p>
      <h1 className="font-heading text-4xl leading-tight">{item.title}</h1>
      <div className="prose-read whitespace-pre-wrap">{item.content}</div>
    </article>
  );
}
