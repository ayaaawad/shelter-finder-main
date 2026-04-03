"use client";

import { useEffect, useState } from "react";

type ContentKey = "home" | "about" | "services";

type ContentRecord = {
  title: string;
  body: string;
};

const keys: ContentKey[] = ["home", "about", "services"];

export default function ContentEditor() {
  const [activeKey, setActiveKey] = useState<ContentKey>("home");
  const [content, setContent] = useState<Record<ContentKey, ContentRecord>>({
    home: { title: "", body: "" },
    about: { title: "", body: "" },
    services: { title: "", body: "" },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function loadContent() {
    setLoading(true);
    setError("");

    const responses = await Promise.all(
      keys.map(async (key) => {
        const response = await fetch(`/api/content/${key}`);
        const data = await response.json();
        return { key, response, data };
      }),
    );

    const next: Record<ContentKey, ContentRecord> = {
      home: { title: "", body: "" },
      about: { title: "", body: "" },
      services: { title: "", body: "" },
    };

    for (const item of responses) {
      if (!item.response.ok) {
        setError("Unable to load all content sections.");
        continue;
      }

      next[item.key] = item.data.content;
    }

    setContent(next);
    setLoading(false);
  }

  useEffect(() => {
    loadContent();
  }, []);

  async function saveActive() {
    setSaving(true);
    setStatus("");
    setError("");

    const response = await fetch(`/api/content/${activeKey}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(content[activeKey]),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Unable to save content.");
      setSaving(false);
      return;
    }

    setStatus("Content updated successfully.");
    setSaving(false);
  }

  return (
    <div className="space-y-5">
      <header className="panel card-shadow p-6">
        <h1 className="font-heading text-4xl">Content Editor</h1>
        <p className="mt-2 text-sm text-[var(--muted-ink)]">
          Manage Home, About, and Services page content from one place.
        </p>
      </header>

      {loading ? (
        <p className="panel p-4 text-sm text-[var(--muted-ink)]">Loading content...</p>
      ) : (
        <section className="panel p-5">
          <div className="mb-4 flex flex-wrap gap-2">
            {keys.map((key) => (
              <button
                key={key}
                onClick={() => setActiveKey(key)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  activeKey === key
                    ? "bg-[var(--brand)] text-white"
                    : "border border-[var(--border)] text-[var(--ink)]"
                }`}
              >
                {key}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <input
              value={content[activeKey].title}
              onChange={(event) =>
                setContent((prev) => ({
                  ...prev,
                  [activeKey]: {
                    ...prev[activeKey],
                    title: event.target.value,
                  },
                }))
              }
              placeholder="Section title"
              className="w-full rounded-xl border border-[var(--border)] px-3 py-2"
            />

            <textarea
              rows={12}
              value={content[activeKey].body}
              onChange={(event) =>
                setContent((prev) => ({
                  ...prev,
                  [activeKey]: {
                    ...prev[activeKey],
                    body: event.target.value,
                  },
                }))
              }
              placeholder="Section content"
              className="w-full rounded-xl border border-[var(--border)] px-3 py-2"
            />
          </div>

          <div className="mt-4 flex gap-3">
            <button
              onClick={saveActive}
              disabled={saving}
              className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Section"}
            </button>
            <button
              onClick={loadContent}
              className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm"
            >
              Reload
            </button>
          </div>

          {status ? <p className="mt-3 text-sm text-emerald-700">{status}</p> : null}
          {error ? <p className="mt-3 text-sm text-rose-700">{error}</p> : null}
        </section>
      )}
    </div>
  );
}
