"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type Mode = "password" | "code" | "forgot" | "reset";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-[#DFD6C9] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#231C18] focus:border-[#1e88e5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1e88e5]/15";

const primary =
  "mt-6 w-full rounded-full bg-[#1e88e5] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1976d2] disabled:opacity-60";

const ghost =
  "mt-4 w-full text-center text-sm text-[#555555] underline underline-offset-4 transition hover:text-[#1e88e5]";

export function LoginForm() {
  const router = useRouter();

  const [mode, setMode] = useState<Mode>("password");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState("");
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function post(path: string, payload: unknown) {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json().catch(() => null)) as
      | { error?: string; message?: string; requiresCode?: boolean; pending?: string; configured?: boolean }
      | null;
    return { status: response.status, data };
  }

  async function submitPassword(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);

    try {
      const { status, data } = await post("/api/admin/login", { password });

      if (data?.requiresCode && data.pending) {
        setPending(data.pending);
        setMode("code");
        setNotice(data.message ?? "Enter the code we emailed you.");
        return;
      }

      if (status === 200) {
        setPassword("");
        router.refresh();
        return;
      }

      setError(data?.error ?? "Sign in failed.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submitCode(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const { status, data } = await post("/api/admin/login", { pending, code });
      if (status === 200) {
        router.refresh();
        return;
      }
      setError(data?.error ?? "That code did not work.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function requestCode(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);

    try {
      const { status, data } = await post("/api/admin/reset", { email });
      if (status === 200) {
        setMode("reset");
        setNotice(
          data?.message ??
            "If that address is on file, a code is on its way.",
        );
        return;
      }
      setError(data?.error ?? "Could not send the code.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmReset(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const { status, data } = await fetch("/api/admin/reset", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, newPassword }),
      }).then(async (r) => ({
        status: r.status,
        data: (await r.json().catch(() => null)) as { error?: string; message?: string } | null,
      }));

      if (status === 200) {
        setNotice(data?.message ?? "Password updated. You can sign in now.");
        setMode("password");
        setPassword("");
        setNewPassword("");
        setCode("");
        return;
      }
      setError(data?.error ?? "Could not update the password.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      {notice && (
        <p className="mb-4 rounded-xl border border-[#c7dbf5] bg-[#eef5fd] px-4 py-3 text-sm text-[#123a63]">
          {notice}
        </p>
      )}

      <div className="rounded-3xl border border-[#e3e8f0] bg-white p-8 shadow-[0_20px_50px_-24px_rgba(34,34,34,0.12)]">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#1e88e5]">
          Amazing Studios
        </p>

        {mode === "password" && (
          <>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#222222]">
              Admin sign in
            </h1>
            <p className="mt-2 text-sm text-[#555555]">
              Enter the admin password to manage enquiries.
            </p>

            <form onSubmit={submitPassword} className="mt-6">
              <label htmlFor="password" className="block text-sm font-semibold text-[#222222]">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={fieldClass}
              />
              {error && (
                <p role="alert" className="mt-4 text-sm text-red-700">
                  {error}
                </p>
              )}
              <button type="submit" disabled={busy} className={primary}>
                {busy ? "Checking..." : "Sign in"}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setMode("forgot");
                setError(null);
                setNotice(null);
              }}
              className={ghost}
            >
              Forgot your password?
            </button>
          </>
        )}

        {mode === "code" && (
          <>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#222222]">
              Enter your code
            </h1>
            <p className="mt-2 text-sm text-[#555555]">
              We emailed a 6-digit code to your admin address. It expires in 10
              minutes.
            </p>

            <form onSubmit={submitCode} className="mt-6">
              <label htmlFor="code" className="block text-sm font-semibold text-[#222222]">
                Verification code
              </label>
              <input
                id="code"
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                pattern="[0-9]{6}"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className={`${fieldClass} font-mono text-lg tracking-[0.4em]`}
              />
              {error && (
                <p role="alert" className="mt-4 text-sm text-red-700">
                  {error}
                </p>
              )}
              <button type="submit" disabled={busy || code.length !== 6} className={primary}>
                {busy ? "Verifying..." : "Verify and sign in"}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setMode("password");
                setError(null);
                setNotice(null);
                setCode("");
              }}
              className={ghost}
            >
              Use my password instead
            </button>
          </>
        )}

        {mode === "forgot" && (
          <>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#222222]">
              Reset your password
            </h1>
            <p className="mt-2 text-sm text-[#555555]">
              Enter your admin email and we will send a reset code.
            </p>

            <form onSubmit={requestCode} className="mt-6">
              <label htmlFor="email" className="block text-sm font-semibold text-[#222222]">
                Admin email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={fieldClass}
              />
              {error && (
                <p role="alert" className="mt-4 text-sm text-red-700">
                  {error}
                </p>
              )}
              <button type="submit" disabled={busy} className={primary}>
                {busy ? "Sending..." : "Send reset code"}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setMode("password");
                setError(null);
                setNotice(null);
              }}
              className={ghost}
            >
              Back to sign in
            </button>
          </>
        )}

        {mode === "reset" && (
          <>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#222222]">
              Choose a new password
            </h1>
            <p className="mt-2 text-sm text-[#555555]">
              Enter the code we sent, then your new password. At least 12
              characters.
            </p>

            <form onSubmit={confirmReset} className="mt-6 space-y-4">
              <div>
                <label htmlFor="resetcode" className="block text-sm font-semibold text-[#222222]">
                  Reset code
                </label>
                <input
                  id="resetcode"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className={`${fieldClass} font-mono text-lg tracking-[0.4em]`}
                />
              </div>

              <div>
                <label htmlFor="newpassword" className="block text-sm font-semibold text-[#222222]">
                  New password
                </label>
                <input
                  id="newpassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={12}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={fieldClass}
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy || code.length !== 6 || newPassword.length < 12}
                className={primary}
              >
                {busy ? "Updating..." : "Update password"}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setMode("password");
                setError(null);
                setNotice(null);
              }}
              className={ghost}
            >
              Back to sign in
            </button>
          </>
        )}
      </div>
    </div>
  );
}
