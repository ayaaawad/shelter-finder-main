"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";

export default function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/post-login";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);

    const response = await signIn("credentials", {
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
      callbackUrl,
      redirect: true,
    });

    if (response?.error) {
      setError("Invalid credentials. Please check your email and password.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="panel card-shadow mx-auto w-full max-w-md space-y-3 p-6">
      <h1 className="font-heading text-3xl text-[var(--ink)]">Sign In</h1>
      <p className="text-sm text-[var(--muted-ink)]">
        Access the dashboard to manage shelters, blog posts, and submissions.
      </p>

      <input
        type="email"
        name="email"
        required
        placeholder="Email"
        className="w-full rounded-xl border border-[var(--border)] px-3 py-2 outline-none ring-[var(--brand)] focus:ring-2"
      />
      <input
        type="password"
        name="password"
        required
        placeholder="Password"
        className="w-full rounded-xl border border-[var(--border)] px-3 py-2 outline-none ring-[var(--brand)] focus:ring-2"
      />
      <button
        disabled={loading}
        className="w-full rounded-xl bg-[var(--brand)] px-4 py-2 font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
      >
        {loading ? "Signing in..." : "Sign In"}
      </button>
      {error ? <p className="text-sm text-rose-700">{error}</p> : null}
    </form>
  );
}
