"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";

import { getApiErrorMessage } from "@/lib/apiErrorMessage";

type NewsItem = {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
};

type NewsPayload = {
  title: string;
  content: string;
};

const initialForm: NewsPayload = {
  title: "",
  content: "",
};

export default function NewsManager() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [form, setForm] = useState<NewsPayload>(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function fetchItems() {
    setLoading(true);
    setError("");

    const response = await fetch("/api/news?page=1&limit=100");
    const data = await response.json();

    if (!response.ok) {
      setError(getApiErrorMessage(data, "Unable to load news."));
      setLoading(false);
      return;
    }

    setItems(data.news || []);
    setLoading(false);
  }

  useEffect(() => {
    fetchItems();
  }, []);

  function onChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setStatus("");

    const endpoint = editingId ? `/api/news/${editingId}` : "/api/news";
    const method = editingId ? "PATCH" : "POST";

    const response = await fetch(endpoint, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(getApiErrorMessage(data, "Unable to save news."));
      setSaving(false);
      return;
    }

    setStatus(editingId ? "News updated." : "News created.");
    setSaving(false);
    resetForm();
    fetchItems();
  }

  function editItem(item: NewsItem) {
    setEditingId(item._id);
    setForm({ title: item.title, content: item.content });
  }

  async function deleteItem(id: string) {
    if (!window.confirm("Delete this news item?")) {
      return;
    }

    const response = await fetch(`/api/news/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      setError(getApiErrorMessage(data, "Unable to delete news."));
      return;
    }

    setStatus("News deleted.");
    fetchItems();
  }

  return (
    <div className="space-y-5">
      <header className="panel card-shadow p-6">
        <h1 className="font-heading text-4xl">News Management</h1>
        <p className="mt-2 text-sm text-[var(--muted-ink)]">
          Keep the platform updated with relevant displacement and housing news.
        </p>
      </header>

      <form onSubmit={onSubmit} className="panel space-y-3 p-5">
        <h2 className="font-heading text-2xl">{editingId ? "Edit News" : "Create News"}</h2>
        <input
          required
          name="title"
          value={form.title}
          onChange={onChange}
          placeholder="Title"
          className="w-full rounded-xl border border-[var(--border)] px-3 py-2"
        />
        <textarea
          required
          name="content"
          value={form.content}
          onChange={onChange}
          rows={8}
          placeholder="Content"
          className="w-full rounded-xl border border-[var(--border)] px-3 py-2"
        />

        <div className="flex gap-3">
          <button
            disabled={saving}
            className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : editingId ? "Update News" : "Create News"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm"
            >
              Cancel
            </button>
          ) : null}
        </div>

        {status ? <p className="text-sm text-emerald-700">{status}</p> : null}
        {error ? <p className="text-sm text-rose-700">{error}</p> : null}
      </form>

      <section className="panel p-5">
        <h2 className="font-heading mb-3 text-2xl">Existing Updates</h2>
        {loading ? (
          <p className="text-sm text-[var(--muted-ink)]">Loading news...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-[var(--muted-ink)]">No news items found.</p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <article key={item._id} className="rounded-2xl border border-[var(--border)] bg-white p-4">
                <h3 className="font-semibold text-[var(--ink)]">{item.title}</h3>
                <p className="line-clamp-2 text-sm text-[var(--muted-ink)]">{item.content}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => editItem(item)}
                    className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteItem(item._id)}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs text-rose-700"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
