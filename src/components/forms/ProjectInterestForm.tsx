"use client";

import { FormEvent, useState } from "react";

type ProjectInterestFormProps = {
  projectId: string;
};

export default function ProjectInterestForm({ projectId }: ProjectInterestFormProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: String(formData.get("name") || ""),
      phone: String(formData.get("phone") || ""),
      message: String(formData.get("message") || ""),
    };

    const res = await fetch(`/api/projects/${projectId}/submissions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      setStatus("error");
      setMessage(data.error || "Could not submit your request.");
      return;
    }

    setStatus("success");
    setMessage("Your interest was sent. The listing team will contact you.");
    form.reset();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-2xl border border-[var(--border)] bg-white p-5">
      <h3 className="font-heading text-2xl text-[var(--ink)]">Send Interest</h3>
      <input
        name="name"
        required
        placeholder="Full name"
        className="w-full rounded-xl border border-[var(--border)] px-3 py-2 text-sm outline-none ring-[var(--brand)] focus:ring-2"
      />
      <input
        name="phone"
        required
        placeholder="Phone number"
        className="w-full rounded-xl border border-[var(--border)] px-3 py-2 text-sm outline-none ring-[var(--brand)] focus:ring-2"
      />
      <textarea
        name="message"
        required
        rows={4}
        placeholder="Tell us your family needs, urgency, and preferred move date"
        className="w-full rounded-xl border border-[var(--border)] px-3 py-2 text-sm outline-none ring-[var(--brand)] focus:ring-2"
      />
      <button
        type="submit"
        disabled={status === "loading"}
        className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {status === "loading" ? "Submitting..." : "Submit Request"}
      </button>
      {message ? (
        <p className={`text-sm ${status === "error" ? "text-rose-700" : "text-emerald-700"}`}>
          {message}
        </p>
      ) : null}
    </form>
  );
}
