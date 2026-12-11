"use client";

import { useEffect, useState } from "react";

type UserRow = {
  id: number;
  email: string;
  role: string;
  createdAt: string;
};

const inputClass =
  "mt-1.5 w-full rounded-lg border border-[#dddddd] bg-white px-3.5 py-2.5 text-sm text-[#222222] focus:border-[#1e88e5] focus:outline-none focus:ring-2 focus:ring-[#1e88e5]/15";

export function UsersManager() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("editor");
  const [creating, setCreating] = useState(false);

  async function load() {
    try {
      const res = await fetch("/api/admin/users");
      if (!res.ok) throw new Error("load failed");
      const data = (await res.json()) as { users: UserRow[] };
      setUsers(data.users);
    } catch {
      setError("Could not load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/users")
      .then(async (res) => {
        if (!res.ok) throw new Error("load failed");
        const data = (await res.json()) as { users: UserRow[] };
        if (!cancelled) setUsers(data.users);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load users.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCreate() {
    setCreating(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "Could not create user.");
      }
      setEmail("");
      setPassword("");
      setNotice("User created. They can now sign in with their email and password.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create user.");
    } finally {
      setCreating(false);
    }
  }

  async function handleRoleChange(id: number, nextRole: string) {
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "Could not update role.");
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update role.");
    }
  }

  async function handleDelete(id: number, userEmail: string) {
    if (!window.confirm(`Delete user ${userEmail}? They will be signed out immediately.`)) return;
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "Could not delete user.");
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete user.");
    }
  }

  if (loading) {
    return <p className="text-sm text-[#777777]">Loading users...</p>;
  }

  return (
    <div>
      <div>
        <h2 className="font-display text-xl font-bold text-[#222222]">
          Users &amp; Access Control
        </h2>
        <p className="mt-1 text-sm text-[#777777]">
          <span className="font-semibold text-[#222222]">Admin</span> can manage
          everything. <span className="font-semibold text-[#222222]">Editor</span>{" "}
          can edit site content (settings, portfolio, services) but cannot see
          enquiries, users, or API keys. Passwords are hashed with scrypt, a
          per-user salt, and a server-side pepper.
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {notice}
        </p>
      )}

      <div className="mt-6 rounded-2xl border border-[#e8e8e8] bg-white p-6">
        <h3 className="font-display text-base font-bold text-[#222222]">Add user</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-[#222222]" htmlFor="new-email">Email</label>
            <input id="new-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="name@example.com" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#222222]" htmlFor="new-password">Password (12+ chars)</label>
            <input id="new-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} autoComplete="new-password" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#222222]" htmlFor="new-role">Role</label>
            <select id="new-role" value={role} onChange={(e) => setRole(e.target.value)} className={inputClass}>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCreate}
          disabled={creating}
          className="mt-5 rounded-full bg-[#1e88e5] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1565c0] disabled:opacity-60"
        >
          {creating ? "Creating..." : "Create user"}
        </button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-[#e8e8e8] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#e8e8e8] bg-[#f7f9fc] font-mono text-[11px] uppercase tracking-[0.12em] text-[#888888]">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-medium">Email</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Role</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Created</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE8DC]">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-5 py-4 font-medium text-[#222222]">{user.email}</td>
                <td className="px-5 py-4">
                  <select
                    aria-label={`Role for ${user.email}`}
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    className="rounded-lg border border-[#dddddd] bg-white px-2.5 py-1.5 text-sm font-medium text-[#222222] focus:border-[#1e88e5] focus:outline-none"
                  >
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-[#777777]">
                  {new Date(user.createdAt).toLocaleDateString("en-GB")}
                </td>
                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => handleDelete(user.id, user.email)}
                    className="rounded-full border border-red-200 bg-white px-4 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
