"use client";

import { useEffect, useState } from "react";

type SubmissionItem = {
  _id: string;
  name: string;
  phone: string;
  message: string;
  createdAt: string;
  projectId: {
    _id: string;
    title?: string;
    location?: string;
  } | null;
};

export default function SubmissionsViewer() {
  const [items, setItems] = useState<SubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchItems() {
    setLoading(true);
    setError("");

    const response = await fetch("/api/submissions");
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Unable to load housing request submissions.");
      setLoading(false);
      return;
    }

    setItems(data.submissions || []);
    setLoading(false);
  }

  useEffect(() => {
    fetchItems();
  }, []);

  return (
    <div className="space-y-5">
      <header className="panel card-shadow p-6">
        <h1 className="font-heading text-4xl">Housing Request Submissions</h1>
        <p className="mt-2 text-sm text-[var(--muted-ink)]">
          Review incoming housing requests for each listing.
        </p>
      </header>

      <section className="panel p-5">
        {loading ? (
          <p className="text-sm text-[var(--muted-ink)]">Loading submissions...</p>
        ) : error ? (
          <p className="text-sm text-rose-700">{error}</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-[var(--muted-ink)]">No submissions yet.</p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <article key={item._id} className="rounded-2xl border border-[var(--border)] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold text-[var(--ink)]">{item.name}</h3>
                  <p className="text-xs text-[var(--muted-ink)]">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
                <p className="text-sm text-[var(--muted-ink)]">Phone: {item.phone}</p>
                <p className="text-xs text-[var(--accent)]">
                  Listing: {item.projectId?.title || "Unknown"}
                  {item.projectId?.location ? ` (${item.projectId.location})` : ""}
                </p>
                <p className="mt-2 text-sm whitespace-pre-wrap text-[var(--muted-ink)]">
                  {item.message}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
