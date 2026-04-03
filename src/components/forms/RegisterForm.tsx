"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";

export default function RegisterForm() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const formData = new FormData(event.currentTarget);

    const payload = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || ""),
      accountType: String(formData.get("accountType") || "seek"),
    };

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Registration failed.");
      setLoading(false);
      return;
    }

    setMessage("Registration successful. Signing you in...");

    const userRole =
      typeof data?.user?.role === "string"
        ? data.user.role.toLowerCase()
        : "tenant";

    const callbackUrl =
      userRole === "tenant"
        ? "/"
        : "/dashboard";

    await signIn("credentials", {
      email: payload.email,
      password: payload.password,
      callbackUrl,
      redirect: true,
    });
  }

  return (
    <form onSubmit={onSubmit} className="panel card-shadow mx-auto w-full max-w-md space-y-3 p-6">
      <h1 className="font-heading text-3xl text-[var(--ink)]">Create Account</h1>
      <p className="text-sm text-[var(--muted-ink)]">
        Tell us if you are looking for housing or listing a property.
      </p>

      <fieldset className="rounded-xl border border-[var(--border)] p-3">
        <legend className="px-1 text-xs font-semibold text-[var(--ink)]">You are here to</legend>
        <label className="mt-2 flex items-center gap-2 text-sm text-[var(--muted-ink)]">
          <input type="radio" name="accountType" value="seek" defaultChecked />
          Find housing (tenant)
        </label>
        <label className="mt-2 flex items-center gap-2 text-sm text-[var(--muted-ink)]">
          <input type="radio" name="accountType" value="offer" />
          List housing (landlord)
        </label>
      </fieldset>

      <input
        name="name"
        required
        placeholder="Full name"
        className="w-full rounded-xl border border-[var(--border)] px-3 py-2 outline-none ring-[var(--brand)] focus:ring-2"
      />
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
        minLength={6}
        placeholder="Password"
        className="w-full rounded-xl border border-[var(--border)] px-3 py-2 outline-none ring-[var(--brand)] focus:ring-2"
      />
      <button
        disabled={loading}
        className="w-full rounded-xl bg-[var(--brand)] px-4 py-2 font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
      >
        {loading ? "Creating account..." : "Register"}
      </button>
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
      {error ? <p className="text-sm text-rose-700">{error}</p> : null}
    </form>
  );
}
