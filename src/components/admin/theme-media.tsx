"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  HEX_PATTERN,
  IMAGE_SLOTS,
  type SiteContent,
} from "@/lib/site-settings";

const MAX_IMAGE_BYTES = 1_000_000; // 1 MB, keeps the database and page weight sane

const THEME_FIELDS: { key: keyof SiteContent; label: string }[] = [
  { key: "themeAccent", label: "Accent" },
  { key: "themeAccentDark", label: "Accent hover" },
  { key: "themeBackground", label: "Page background" },
  { key: "themeSurface", label: "Card surface" },
  { key: "themeText", label: "Body text" },
  { key: "themeMuted", label: "Muted text" },
  { key: "themeBorder", label: "Borders" },
  { key: "themeDark", label: "Dark band" },
];

const inputClass =
  "w-full rounded-xl border border-[#DFD6C9] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#231C18] focus:border-[#1e88e5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1e88e5]/15";

function currentSource(slotKey: string, value: string, fallback: string): string {
  if (value) return value;
  return fallback;
}

export function ThemeMedia({ initial }: { initial: SiteContent }) {
  const router = useRouter();
  const [values, setValues] = useState<SiteContent>(initial);
  const [status, setStatus] = useState<
    { state: "idle" } | { state: "saving" } | { state: "saved" } | { state: "error"; message: string }
  >({ state: "idle" });
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  function update(key: keyof SiteContent, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function save(payload: Partial<SiteContent>) {
    setStatus({ state: "saving" });
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setStatus({
          state: "error",
          message: data?.error ?? "Could not save your changes.",
        });
        return;
      }
      setStatus({ state: "saved" });
      router.refresh();
    } catch {
      setStatus({ state: "error", message: "Network error. Please try again." });
    }
  }

  function handleThemeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: Partial<SiteContent> = {};
    for (const field of THEME_FIELDS) {
      payload[field.key] = values[field.key];
    }
    void save(payload);
  }

  async function handleImage(
    slotKey: keyof SiteContent,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_IMAGE_BYTES) {
      setStatus({
        state: "error",
        message: `"${file.name}" is ${Math.round(file.size / 1000)} KB. Use an image under 1 MB.`,
      });
      event.target.value = "";
      return;
    }

    if (!file.type.startsWith("image/")) {
      setStatus({ state: "error", message: "That file is not an image." });
      event.target.value = "";
      return;
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("read failed"));
      reader.readAsDataURL(file);
    });

    update(slotKey, dataUrl);
    await save({ [slotKey]: dataUrl } as Partial<SiteContent>);
    event.target.value = "";
  }

  async function resetImage(slotKey: keyof SiteContent) {
    update(slotKey, "");
    await save({ [slotKey]: "" } as Partial<SiteContent>);
    const input = fileRefs.current[slotKey];
    if (input) input.value = "";
  }

  return (
    <div className="space-y-10">
      {/* ---------------- Theme ---------------- */}
      <form
        onSubmit={handleThemeSubmit}
        className="rounded-2xl border border-[#E6DDD0] bg-white p-6 sm:p-7"
      >
        <h2 className="font-display text-base font-bold text-[#231C18]">
          Theme
        </h2>
        <p className="mt-1.5 text-sm text-[#555555]">
          Change the whole site&apos;s colour scheme. Preview updates only after
          you save.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {THEME_FIELDS.map((field) => {
            const hex = values[field.key] || "#000000";
            const valid = HEX_PATTERN.test(hex);
            return (
              <div key={field.key}>
                <label
                  htmlFor={`theme-${field.key}`}
                  className="mb-1.5 block text-sm font-semibold text-[#231C18]"
                >
                  {field.label}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label={`${field.label} colour picker`}
                    value={valid ? hex : "#000000"}
                    onChange={(e) => update(field.key, e.target.value)}
                    className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-[#DFD6C9] bg-white p-1"
                  />
                  <input
                    id={`theme-${field.key}`}
                    type="text"
                    value={hex}
                    onChange={(e) => update(field.key, e.target.value)}
                    pattern="^#[0-9a-fA-F]{6}$"
                    className={`${inputClass} font-mono uppercase`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {status.state === "error" && (
          <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {status.message}
          </p>
        )}
        {status.state === "saved" && (
          <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            Theme saved. The homepage shows it immediately.
          </p>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={status.state === "saving"}
            className="rounded-full bg-[#1e88e5] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#1976d2] disabled:opacity-60"
          >
            {status.state === "saving" ? "Saving..." : "Save theme"}
          </button>
        </div>
      </form>

      {/* ---------------- Images ---------------- */}
      <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 sm:p-7">
        <h2 className="font-display text-base font-bold text-[#231C18]">
          Photographs
        </h2>
        <p className="mt-1.5 text-sm text-[#555555]">
          Upload a replacement for any picture on the site. JPG or PNG, under 1
          MB. Saved images survive redeploys.
        </p>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {IMAGE_SLOTS.map((slot) => {
            const value = values[slot.key] ?? "";
            const src = currentSource(slot.key, value, slot.fallback);
            const custom = value !== "";
            return (
              <div key={slot.key} className="rounded-xl border border-[#E6DDD0] p-4">
                <p className="text-sm font-semibold text-[#231C18]">
                  {slot.label}
                </p>

                <div className="relative mt-3 aspect-[3/2] overflow-hidden rounded-lg bg-[#e3e8f0]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={slot.label}
                    className="h-full w-full object-cover"
                  />
                  {custom && (
                    <span className="absolute left-2 top-2 rounded-full bg-[#1e88e5] px-2 py-0.5 font-mono text-[10px] text-white">
                      CUSTOM
                    </span>
                  )}
                </div>

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileRefs.current[slot.key]?.click()}
                    className="flex-1 rounded-full bg-[#1e88e5] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1976d2]"
                  >
                    {custom ? "Replace" : "Upload"}
                  </button>
                  {custom && (
                    <button
                      type="button"
                      onClick={() => resetImage(slot.key)}
                      className="rounded-full border border-[#DFD6C9] bg-white px-4 py-2 text-sm font-medium text-[#231C18] hover:bg-[#F5EFE6]"
                    >
                      Reset
                    </button>
                  )}
                </div>

                <input
                  ref={(el) => {
                    fileRefs.current[slot.key] = el;
                  }}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleImage(slot.key, e)}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
