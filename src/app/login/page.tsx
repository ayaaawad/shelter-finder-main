import Link from "next/link";

import LoginForm from "@/components/forms/LoginForm";

export default function LoginPage() {
  return (
    <div className="space-y-4 py-8">
      <LoginForm />
      <p className="text-center text-sm text-[var(--muted-ink)]">
        Need an account? <Link href="/register" className="text-[var(--accent)]">Register here</Link>
      </p>
    </div>
  );
}
