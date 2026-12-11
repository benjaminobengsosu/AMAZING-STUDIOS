"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(data?.error ?? "Sign in failed. Please try again.");
        return;
      }
      setPassword("");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-sm rounded-3xl border border-[#E6DDD0] bg-white p-8 shadow-[0_20px_50px_-24px_rgba(35,28,24,0.12)]"
    >
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#C84B24]">
        Amazing Studios
      </p>
      <h1 className="mt-2 font-display text-2xl font-bold text-[#231C18]">
        Admin sign in
      </h1>
      <p className="mt-2 text-sm text-[#5E544C]">
        Enter the admin password to manage client enquiries.
      </p>

      <label
        htmlFor="password"
        className="mt-6 block text-sm font-semibold text-[#231C18]"
      >
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className="mt-2 w-full rounded-xl border border-[#DFD6C9] bg-[#FAF7F2]/60 px-4 py-2.5 text-sm text-[#231C18] focus:border-[#C84B24] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C84B24]/15"
      />

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 w-full cursor-pointer rounded-full bg-[#C84B24] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AA3D1B] disabled:opacity-60"
      >
        {submitting ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
