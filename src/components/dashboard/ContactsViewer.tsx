"use client";

import { useEffect, useState } from "react";

type ContactItem = {
  _id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
};

export default function ContactsViewer() {
  const [items, setItems] = useState<ContactItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchItems() {
    setLoading(true);
    setError("");

    const response = await fetch("/api/contacts");
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Unable to load contact submissions.");
      setLoading(false);
      return;
    }

    setItems(data.contacts || []);
    setLoading(false);
  }

  useEffect(() => {
    fetchItems();
  }, []);

  return (
    <div className="space-y-5">
      <header className="panel card-shadow p-6">
        <h1 className="font-heading text-4xl">Contact Submissions</h1>
        <p className="mt-2 text-sm text-[var(--muted-ink)]">
          View incoming messages from families, volunteers, and partners.
        </p>
      </header>

      <section className="panel p-5">
        {loading ? (
          <p className="text-sm text-[var(--muted-ink)]">Loading submissions...</p>
        ) : error ? (
          <p className="text-sm text-rose-700">{error}</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-[var(--muted-ink)]">No contact submissions yet.</p>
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
                <p className="text-xs text-[var(--accent)]">{item.email}</p>
                <p className="mt-2 text-sm text-[var(--muted-ink)] whitespace-pre-wrap">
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
