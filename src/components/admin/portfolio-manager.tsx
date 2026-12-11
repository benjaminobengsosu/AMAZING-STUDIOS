"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PORTFOLIO_VARIANTS } from "@/lib/site-settings";

type Item = {
  id: number;
  name: string;
  sector: string;
  description: string;
  url: string;
  variant: string;
};

const emptyForm = {
  name: "",
  sector: "",
  description: "",
  url: "",
  variant: "restaurant",
};

const inputClass =
  "w-full rounded-xl border border-[#DFD6C9] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#231C18] focus:border-[#C84B24] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C84B24]/15";

export function PortfolioManager({ items }: { items: Item[] }) {
  const router = useRouter();
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function request(url: string, method: string, body?: unknown) {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setMessage({ kind: "error", text: data?.error ?? "Something went wrong." });
        return false;
      }
      setMessage({ kind: "ok", text: method === "DELETE" ? "Project removed." : "Project saved." });
      router.refresh();
      return true;
    } catch {
      setMessage({ kind: "error", text: "Network error. Please try again." });
      return false;
    } finally {
      setBusy(false);
    }
  }

  function startEdit(item: Item) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      sector: item.sector,
      description: item.description,
      url: item.url,
      variant: item.variant,
    });
    setMessage(null);
  }

  function reset() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      ...form,
      variant: form.variant as (typeof PORTFOLIO_VARIANTS)[number],
    };

    const ok = await request(
      editingId === null ? "/api/admin/portfolio" : `/api/admin/portfolio/${editingId}`,
      editingId === null ? "POST" : "PATCH",
      payload,
    );
    if (ok) reset();
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="rounded-2xl border border-[#E6DDD0] bg-white p-6 sm:p-7">
        <h2 className="font-display text-base font-bold text-[#231C18]">
          {editingId === null ? "Add a project" : "Edit project"}
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-name" className="mb-1.5 block text-sm font-semibold text-[#231C18]">
              Project name
            </label>
            <input
              id="pf-name"
              required
              maxLength={80}
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Joy Kitchen"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="pf-sector" className="mb-1.5 block text-sm font-semibold text-[#231C18]">
              Industry
            </label>
            <input
              id="pf-sector"
              required
              maxLength={60}
              value={form.sector}
              onChange={(event) => setForm({ ...form, sector: event.target.value })}
              placeholder="Hospitality"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="pf-desc" className="mb-1.5 block text-sm font-semibold text-[#231C18]">
              Description
            </label>
            <textarea
              id="pf-desc"
              required
              rows={2}
              maxLength={400}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="What the site does for the client."
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="pf-url" className="mb-1.5 block text-sm font-semibold text-[#231C18]">
              Domain
            </label>
            <input
              id="pf-url"
              required
              maxLength={120}
              value={form.url}
              onChange={(event) => setForm({ ...form, url: event.target.value })}
              placeholder="example.com.gh"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="pf-variant" className="mb-1.5 block text-sm font-semibold text-[#231C18]">
              Preview layout
            </label>
            <select
              id="pf-variant"
              value={form.variant}
              onChange={(event) => setForm({ ...form, variant: event.target.value })}
              className={inputClass}
            >
              {PORTFOLIO_VARIANTS.map((variant) => (
                <option key={variant} value={variant}>
                  {variant === "restaurant"
                    ? "Restaurant"
                    : variant === "store"
                      ? "Online store"
                      : "Clinic"}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-[#C84B24] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#AA3D1B] disabled:opacity-60"
          >
            {busy ? "Working..." : editingId === null ? "Add project" : "Save project"}
          </button>
          {editingId !== null && (
            <button
              type="button"
              onClick={reset}
              disabled={busy}
              className="rounded-full border border-[#DFD6C9] bg-white px-6 py-2.5 text-sm font-medium text-[#231C18] hover:bg-[#F5EFE6] disabled:opacity-60"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {message && (
        <p
          role={message.kind === "error" ? "alert" : "status"}
          className={`rounded-xl px-4 py-3 text-sm ${
            message.kind === "error"
              ? "border border-red-200 bg-red-50 text-red-800"
              : "border border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          {message.text}
        </p>
      )}

      <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 sm:p-7">
        <h2 className="font-display text-base font-bold text-[#231C18]">
          Published projects ({items.length})
        </h2>

        {items.length === 0 ? (
          <p className="mt-4 text-sm text-[#7A6F64]">
            No projects yet. Add your first one above.
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-[#EFE8DC]">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-start gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#231C18]">{item.name}</p>
                  <p className="text-xs uppercase tracking-wide text-[#C84B24]">
                    {item.sector}
                  </p>
                  <p className="mt-1 text-sm text-[#5E544C]">{item.description}</p>
                  <p className="mt-1 font-mono text-xs text-[#7A6F64]">{item.url}</p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    disabled={busy}
                    className="rounded-full border border-[#DFD6C9] bg-white px-4 py-2 text-sm font-medium text-[#231C18] hover:bg-[#F5EFE6] disabled:opacity-60"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => request(`/api/admin/portfolio/${item.id}`, "DELETE")}
                    disabled={busy}
                    className="rounded-full border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
