"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";

import { getApiErrorMessage } from "@/lib/apiErrorMessage";

type BlogItem = {
  _id: string;
  title: string;
  content: string;
  image: string;
  createdAt: string;
};

type BlogPayload = {
  title: string;
  content: string;
  image: string;
};

const initialForm: BlogPayload = {
  title: "",
  content: "",
  image: "",
};

export default function BlogManager() {
  const [items, setItems] = useState<BlogItem[]>([]);
  const [form, setForm] = useState<BlogPayload>(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function fetchItems() {
    setLoading(true);
    setError("");

    const response = await fetch("/api/blogs?page=1&limit=100");
    const data = await response.json();

    if (!response.ok) {
      setError(getApiErrorMessage(data, "Unable to load blogs."));
      setLoading(false);
      return;
    }

    setItems(data.blogs || []);
    setLoading(false);
  }

  useEffect(() => {
    fetchItems();
  }, []);

  function onChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function onUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setUploading(true);
    setError("");

    const body = new FormData();
    body.append("file", file);

    const response = await fetch("/api/upload", {
      method: "POST",
      body,
    });

    const data = await response.json();

    if (!response.ok) {
      setError(getApiErrorMessage(data, "Upload failed."));
      setUploading(false);
      return;
    }

    setForm((prev) => ({ ...prev, image: data.url }));
    event.target.value = "";
    setUploading(false);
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

    if (!form.image) {
      setError("Please upload an image from your device.");
      setSaving(false);
      return;
    }

    const endpoint = editingId ? `/api/blogs/${editingId}` : "/api/blogs";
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
      setError(getApiErrorMessage(data, "Unable to save blog."));
      setSaving(false);
      return;
    }

    setStatus(editingId ? "Blog updated." : "Blog created.");
    setSaving(false);
    resetForm();
    fetchItems();
  }

  function editItem(item: BlogItem) {
    setEditingId(item._id);
    setForm({ title: item.title, content: item.content, image: item.image });
  }

  async function deleteItem(id: string) {
    if (!window.confirm("Delete this blog post?")) {
      return;
    }

    const response = await fetch(`/api/blogs/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      setError(getApiErrorMessage(data, "Unable to delete blog."));
      return;
    }

    setStatus("Blog deleted.");
    fetchItems();
  }

  return (
    <div className="space-y-5">
      <header className="panel card-shadow p-6">
        <h1 className="font-heading text-4xl">Blog Management</h1>
        <p className="mt-2 text-sm text-[var(--muted-ink)]">
          Publish practical advice and stories for displaced families.
        </p>
      </header>

      <form onSubmit={onSubmit} className="panel space-y-3 p-5">
        <h2 className="font-heading text-2xl">{editingId ? "Edit Blog" : "Create Blog"}</h2>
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

        <div className="space-y-2 rounded-2xl border border-[var(--border)] p-3">
          <p className="text-sm font-semibold text-[var(--ink)]">Cover image</p>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={onUpload}
            required={!editingId && !form.image}
            className="text-sm"
          />
          <p className="text-xs text-[var(--muted-ink)]">
            Upload from device only. External image links are not allowed.
          </p>
          {form.image ? (
            <img
              src={form.image}
              alt="Blog cover preview"
              className="h-40 w-full rounded-xl border border-[var(--border)] object-cover"
            />
          ) : null}
        </div>
        {uploading ? <p className="text-xs text-[var(--muted-ink)]">Uploading image...</p> : null}

        <div className="flex gap-3">
          <button
            disabled={saving}
            className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : editingId ? "Update Blog" : "Create Blog"}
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
        <h2 className="font-heading mb-3 text-2xl">Existing Articles</h2>
        {loading ? (
          <p className="text-sm text-[var(--muted-ink)]">Loading blog posts...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-[var(--muted-ink)]">No blog posts found.</p>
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
