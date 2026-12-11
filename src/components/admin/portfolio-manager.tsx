"use client";

import { useCallback, useEffect, useState } from "react";

type Project = {
  id: number;
  title: string;
  category: string;
  description: string;
  imageUrl: string | null;
  link: string | null;
  sortOrder: number;
};

type Draft = {
  title: string;
  category: string;
  description: string;
  imageUrl: string;
  link: string;
  sortOrder: string;
};

const EMPTY_DRAFT: Draft = {
  title: "",
  category: "",
  description: "",
  imageUrl: "",
  link: "",
  sortOrder: "0",
};

const inputClass =
  "mt-1.5 w-full rounded-lg border border-[#dddddd] bg-white px-3.5 py-2.5 text-sm text-[#222222] focus:border-[#1e88e5] focus:outline-none focus:ring-2 focus:ring-[#1e88e5]/15";

export function PortfolioManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/portfolio");
      if (!res.ok) throw new Error("load failed");
      const data = (await res.json()) as { projects: Project[] };
      setProjects(data.projects);
    } catch {
      setError("Could not load portfolio projects.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/portfolio")
      .then(async (res) => {
        if (!res.ok) throw new Error("load failed");
        const data = (await res.json()) as { projects: Project[] };
        if (!cancelled) setProjects(data.projects);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load portfolio projects.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function startEdit(project: Project) {
    setEditingId(project.id);
    setDraft({
      title: project.title,
      category: project.category,
      description: project.description,
      imageUrl: project.imageUrl ?? "",
      link: project.link ?? "",
      sortOrder: String(project.sortOrder),
    });
    setError("");
  }

  function startNew() {
    setEditingId(-1);
    setDraft({ ...EMPTY_DRAFT, sortOrder: String(projects.length) });
    setError("");
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    const payload = {
      title: draft.title.trim(),
      category: draft.category.trim(),
      description: draft.description.trim(),
      imageUrl: draft.imageUrl.trim(),
      link: draft.link.trim(),
      sortOrder: Number(draft.sortOrder) || 0,
    };

    try {
      const isNew = editingId === -1;
      const res = await fetch(
        isNew ? "/api/admin/portfolio" : `/api/admin/portfolio/${editingId}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "Save failed.");
      }
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save project.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this portfolio project?")) return;
    setError("");
    try {
      const res = await fetch(`/api/admin/portfolio/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed.");
      await load();
    } catch {
      setError("Could not delete project.");
    }
  }

  if (loading) {
    return <p className="text-sm text-[#777777]">Loading portfolio...</p>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#222222]">Portfolio</h2>
          <p className="mt-1 text-sm text-[#777777]">
            Add, edit or remove projects shown in the public Portfolio section.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="rounded-full bg-[#1e88e5] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1565c0]"
        >
          Add project
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {editingId !== null && (
        <div className="mt-6 rounded-2xl border border-[#1e88e5]/40 bg-white p-6">
          <h3 className="font-display text-base font-bold text-[#222222]">
            {editingId === -1 ? "New project" : "Edit project"}
          </h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-[#222222]" htmlFor="pf-title">Title</label>
              <input id="pf-title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#222222]" htmlFor="pf-category">Category</label>
              <input id="pf-category" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className={inputClass} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-[#222222]" htmlFor="pf-description">Description</label>
              <textarea id="pf-description" value={draft.description} rows={3} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className={`${inputClass} resize-y`} />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#222222]" htmlFor="pf-image">Image URL (optional)</label>
              <input id="pf-image" value={draft.imageUrl} onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })} className={inputClass} placeholder="/images/hero-team.jpg" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#222222]" htmlFor="pf-link">Project link (optional)</label>
              <input id="pf-link" value={draft.link} onChange={(e) => setDraft({ ...draft, link: e.target.value })} className={inputClass} placeholder="https://..." />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#222222]" htmlFor="pf-order">Sort order</label>
              <input id="pf-order" type="number" min={0} value={draft.sortOrder} onChange={(e) => setDraft({ ...draft, sortOrder: e.target.value })} className={inputClass} />
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="rounded-full bg-[#1e88e5] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1565c0] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save project"}
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="rounded-full border border-[#dddddd] bg-white px-5 py-2.5 text-sm font-semibold text-[#333333] transition hover:bg-[#f5f5f5]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {projects.map((project) => (
          <article key={project.id} className="rounded-2xl border border-[#e8e8e8] bg-white p-5">
            <p className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#1e88e5]">
              {project.category}
            </p>
            <h3 className="mt-1.5 font-display text-lg font-bold text-[#222222]">
              {project.title}
            </h3>
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#555555]">
              {project.description}
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => startEdit(project)}
                className="rounded-full border border-[#dddddd] bg-white px-4 py-1.5 text-xs font-semibold text-[#333333] transition hover:border-[#1e88e5] hover:text-[#1e88e5]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(project.id)}
                className="rounded-full border border-red-200 bg-white px-4 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </article>
        ))}
        {projects.length === 0 && (
          <p className="text-sm text-[#777777]">
            No portfolio projects yet. Add your first project above.
          </p>
        )}
      </div>
    </div>
  );
}
