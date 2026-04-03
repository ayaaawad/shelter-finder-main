"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";

import { getApiErrorMessage } from "@/lib/apiErrorMessage";

type ProjectItem = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  location: string;
  housingType: "rental" | "shelter" | "shared";
  price: number;
  capacity: number;
};

type ProjectPayload = {
  title: string;
  description: string;
  images: string[];
  location: string;
  housingType: "rental" | "shelter" | "shared";
  price: number;
  capacity: number;
};

const initialForm: ProjectPayload = {
  title: "",
  description: "",
  images: [],
  location: "",
  housingType: "rental",
  price: 0,
  capacity: 1,
};

export default function ProjectManager() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [form, setForm] = useState<ProjectPayload>(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const isEditing = useMemo(() => Boolean(editingId), [editingId]);

  async function fetchProjects() {
    setLoading(true);
    setError("");

    const response = await fetch("/api/projects?page=1&limit=100&mine=1");
    const data = await response.json();

    if (!response.ok) {
      setError(getApiErrorMessage(data, "Unable to load listings."));
      setLoading(false);
      return;
    }

    setProjects(data.projects || []);
    setLoading(false);
  }

  useEffect(() => {
    fetchProjects();
  }, []);

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "price" || name === "capacity" ? Number(value) : value,
    }));
  }

  async function onUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);

    if (files.length === 0) {
      return;
    }

    setUploading(true);
    setError("");

    const uploadedUrls: string[] = [];

    for (const file of files) {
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

      uploadedUrls.push(data.url);
    }

    if (uploadedUrls.length > 0) {
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));
    }

    event.target.value = "";
    setUploading(false);
  }

  function removeImage(imageToRemove: string) {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((image) => image !== imageToRemove),
    }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setStatus("");

    if (form.images.length === 0) {
      setError("Please upload at least one image from your device.");
      setSaving(false);
      return;
    }

    const payload: ProjectPayload = {
      ...form,
      images: form.images,
      price: Number(form.price),
      capacity: Number(form.capacity),
    };

    const endpoint = editingId ? `/api/projects/${editingId}` : "/api/projects";
    const method = editingId ? "PATCH" : "POST";

    const response = await fetch(endpoint, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(getApiErrorMessage(data, "Could not save listing."));
      setSaving(false);
      return;
    }

    setStatus(editingId ? "Listing updated." : "Listing created.");
    setSaving(false);
    resetForm();
    fetchProjects();
  }

  function startEdit(project: ProjectItem) {
    setEditingId(project._id);
    setForm({
      title: project.title,
      description: project.description,
      images: project.images || [],
      location: project.location,
      housingType: project.housingType,
      price: project.price,
      capacity: project.capacity,
    });
    setStatus("");
    setError("");
  }

  async function removeProject(id: string) {
    const proceed = window.confirm("Delete this listing?");

    if (!proceed) {
      return;
    }

    setError("");
    setStatus("");

    const response = await fetch(`/api/projects/${id}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      setError(getApiErrorMessage(data, "Could not delete listing."));
      return;
    }

    setStatus("Listing deleted.");
    fetchProjects();
  }

  return (
    <div className="space-y-5">
      <header className="panel card-shadow p-6">
        <h1 className="font-heading text-4xl">Listings Management</h1>
        <p className="mt-2 text-sm text-[var(--muted-ink)]">
          Create and maintain shelter, rental, and shared housing listings.
        </p>
      </header>

      <form onSubmit={onSubmit} className="panel space-y-3 p-5">
        <h2 className="font-heading text-2xl">{isEditing ? "Edit Listing" : "Add Listing"}</h2>
        <input
          name="title"
          value={form.title}
          onChange={onInputChange}
          required
          placeholder="Title"
          className="w-full rounded-xl border border-[var(--border)] px-3 py-2"
        />
        <textarea
          name="description"
          value={form.description}
          onChange={onInputChange}
          required
          rows={4}
          placeholder="Description"
          className="w-full rounded-xl border border-[var(--border)] px-3 py-2"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            name="location"
            value={form.location}
            onChange={onInputChange}
            required
            placeholder="Location"
            className="rounded-xl border border-[var(--border)] px-3 py-2"
          />
          <select
            name="housingType"
            value={form.housingType}
            onChange={onInputChange}
            className="rounded-xl border border-[var(--border)] bg-white px-3 py-2"
          >
            <option value="rental">Rental</option>
            <option value="shelter">Shelter</option>
            <option value="shared">Shared</option>
          </select>
          <input
            type="number"
            min={0}
            name="price"
            value={form.price}
            onChange={onInputChange}
            required
            placeholder="Price"
            className="rounded-xl border border-[var(--border)] px-3 py-2"
          />
          <input
            type="number"
            min={1}
            name="capacity"
            value={form.capacity}
            onChange={onInputChange}
            required
            placeholder="Capacity"
            className="rounded-xl border border-[var(--border)] px-3 py-2"
          />
        </div>

        <div className="space-y-2 rounded-2xl border border-[var(--border)] p-3">
          <p className="text-sm font-semibold text-[var(--ink)]">Images</p>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            onChange={onUpload}
            required={!isEditing && form.images.length === 0}
            className="text-sm"
          />
          <p className="text-xs text-[var(--muted-ink)]">
            Upload from device only. External image links are not allowed.
          </p>
          {form.images.length > 0 ? (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {form.images.map((image) => (
                <div key={image} className="relative overflow-hidden rounded-xl border border-[var(--border)]">
                  <img
                    src={image}
                    alt="Listing upload preview"
                    className="h-24 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(image)}
                    className="absolute top-1 right-1 rounded-md bg-black/70 px-2 py-1 text-[10px] font-semibold text-white"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : null}
          {uploading ? <p className="text-xs text-[var(--muted-ink)]">Uploading image...</p> : null}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            disabled={saving}
            className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : isEditing ? "Update Listing" : "Create Listing"}
          </button>
          {isEditing ? (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm"
            >
              Cancel Edit
            </button>
          ) : null}
        </div>

        {status ? <p className="text-sm text-emerald-700">{status}</p> : null}
        {error ? <p className="text-sm text-rose-700">{error}</p> : null}
      </form>

      <section className="panel p-5">
        <h2 className="font-heading mb-3 text-2xl">Existing Listings</h2>
        {loading ? (
          <p className="text-sm text-[var(--muted-ink)]">Loading listings...</p>
        ) : projects.length === 0 ? (
          <p className="text-sm text-[var(--muted-ink)]">No listings available.</p>
        ) : (
          <div className="space-y-3">
            {projects.map((project) => (
              <article
                key={project._id}
                className="rounded-2xl border border-[var(--border)] bg-white p-4"
              >
                <h3 className="font-semibold text-[var(--ink)]">{project.title}</h3>
                <p className="text-xs text-[var(--muted-ink)]">
                  {project.location} • {project.housingType} • {project.capacity} people
                </p>
                <p className="mt-2 text-sm text-[var(--muted-ink)] line-clamp-2">
                  {project.description}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => startEdit(project)}
                    className="rounded-xl border border-[var(--border)] px-3 py-1.5 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => removeProject(project._id)}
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
