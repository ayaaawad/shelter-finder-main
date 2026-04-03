import Link from "next/link";

import RegisterForm from "@/components/forms/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="space-y-4 py-8">
      <RegisterForm />
      <p className="text-center text-sm text-[var(--muted-ink)]">
        Already have an account? <Link href="/login" className="text-[var(--accent)]">Login</Link>
      </p>
    </div>
  );
}
