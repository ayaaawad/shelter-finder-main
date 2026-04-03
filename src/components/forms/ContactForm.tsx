"use client";

import { FormEvent, useState } from "react";

export default function ContactForm() {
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
      email: String(formData.get("email") || ""),
      message: String(formData.get("message") || ""),
    };

    const res = await fetch("/api/contacts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      setStatus("error");
      setMessage(data.error || "Unable to send your message.");
      return;
    }

    setStatus("success");
    setMessage("Thank you. Our team will respond as soon as possible.");
    form.reset();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-2xl border border-[var(--border)] bg-white p-6">
      <input
        required
        name="name"
        placeholder="Your name"
        className="w-full rounded-xl border border-[var(--border)] px-3 py-2 outline-none ring-[var(--brand)] focus:ring-2"
      />
      <input
        required
        name="email"
        type="email"
        placeholder="Your email"
        className="w-full rounded-xl border border-[var(--border)] px-3 py-2 outline-none ring-[var(--brand)] focus:ring-2"
      />
      <textarea
        required
        name="message"
        rows={6}
        placeholder="Write your question or request"
        className="w-full rounded-xl border border-[var(--border)] px-3 py-2 outline-none ring-[var(--brand)] focus:ring-2"
      />
      <button
        disabled={status === "loading"}
        className="rounded-xl bg-[var(--brand)] px-4 py-2 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {status === "loading" ? "Sending..." : "Send Message"}
      </button>
      {message ? (
        <p className={`text-sm ${status === "error" ? "text-rose-700" : "text-emerald-700"}`}>
          {message}
        </p>
      ) : null}
    </form>
  );
}
