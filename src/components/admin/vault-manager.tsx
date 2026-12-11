"use client";

import { useEffect, useState } from "react";

type VaultRow = {
  id: number;
  name: string;
  maskedPreview: string;
  createdAt: string;
  updatedAt: string;
};

const inputClass =
  "mt-1.5 w-full rounded-lg border border-[#dddddd] bg-white px-3.5 py-2.5 text-sm text-[#222222] focus:border-[#1e88e5] focus:outline-none focus:ring-2 focus:ring-[#1e88e5]/15";

export function VaultManager() {
  const [keys, setKeys] = useState<VaultRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const res = await fetch("/api/admin/vault");
      if (!res.ok) throw new Error("load failed");
      const data = (await res.json()) as { keys: VaultRow[] };
      setKeys(data.keys);
    } catch {
      setError("Could not load vault.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/vault")
      .then(async (res) => {
        if (!res.ok) throw new Error("load failed");
        const data = (await res.json()) as { keys: VaultRow[] };
        if (!cancelled) setKeys(data.keys);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load vault.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSave() {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), value: value.trim() }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "Could not save key.");
      }
      setName("");
      setValue("");
      setNotice("Key encrypted and stored. The plain value is never shown again.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save key.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number, keyName: string) {
    if (!window.confirm(`Delete vault key ${keyName}? Services using it will stop working.`)) return;
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/vault/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed.");
      await load();
    } catch {
      setError("Could not delete key.");
    }
  }

  if (loading) {
    return <p className="text-sm text-[#777777]">Loading vault...</p>;
  }

  return (
    <div>
      <div>
        <h2 className="font-display text-xl font-bold text-[#222222]">API Key Vault</h2>
        <p className="mt-1 text-sm text-[#777777]">
          API keys are encrypted with AES-256-GCM before they touch the database.
          Only a masked preview is ever shown — full values are never displayed
          or sent to the browser.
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
        <h3 className="font-display text-base font-bold text-[#222222]">Store a new key</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-[#222222]" htmlFor="vault-name">Key name</label>
            <input id="vault-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="RESEND_API_KEY" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#222222]" htmlFor="vault-value">Key value</label>
            <input id="vault-value" type="password" value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} autoComplete="new-password" placeholder="Paste the secret key" />
          </div>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="mt-5 rounded-full bg-[#1e88e5] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1565c0] disabled:opacity-60"
        >
          {saving ? "Encrypting..." : "Encrypt & save"}
        </button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-[#e8e8e8] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#e8e8e8] bg-[#f7f9fc] font-mono text-[11px] uppercase tracking-[0.12em] text-[#888888]">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-medium">Key name</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Masked preview</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Updated</th>
              <th scope="col" className="px-5 py-3.5 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE8DC]">
            {keys.map((row) => (
              <tr key={row.id}>
                <td className="px-5 py-4 font-mono text-xs font-semibold text-[#222222]">{row.name}</td>
                <td className="px-5 py-4 font-mono text-xs text-[#777777]">{row.maskedPreview}</td>
                <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-[#777777]">
                  {new Date(row.updatedAt).toLocaleDateString("en-GB")}
                </td>
                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => handleDelete(row.id, row.name)}
                    className="rounded-full border border-red-200 bg-white px-4 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {keys.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-[#888888]">
                  No keys stored yet. Add your Resend API key above to enable
                  email notifications.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
