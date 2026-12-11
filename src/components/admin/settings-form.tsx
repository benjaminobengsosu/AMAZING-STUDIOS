"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { settingGroups, type SiteContent } from "@/lib/site-settings";

export function SettingsForm({ initial }: { initial: SiteContent }) {
  const router = useRouter();
  const [values, setValues] = useState<SiteContent>(initial);
  const [status, setStatus] = useState<
    { state: "idle" } | { state: "saving" } | { state: "saved" } | { state: "error"; message: string }
  >({ state: "idle" });

  function update(key: keyof SiteContent, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ state: "saving" });

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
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

  const saving = status.state === "saving";

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      {settingGroups.map((group) => (
        <fieldset key={group.heading} className="rounded-2xl border border-[#E6DDD0] bg-white p-6 sm:p-7">
          <legend className="px-1 font-display text-base font-bold text-[#231C18]">
            {group.heading}
          </legend>

          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {group.fields.map((field) => {
              const long = field.key === "heroBody" || field.key === "footerAbout" || field.key === "paymentNote";
              return (
                <div key={field.key} className={long ? "sm:col-span-2" : ""}>
                  <label
                    htmlFor={`setting-${field.key}`}
                    className="mb-1.5 block text-sm font-semibold text-[#231C18]"
                  >
                    {field.label}
                  </label>
                  {long ? (
                    <textarea
                      id={`setting-${field.key}`}
                      rows={3}
                      value={values[field.key]}
                      onChange={(event) => update(field.key, event.target.value)}
                      className="w-full rounded-xl border border-[#DFD6C9] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#231C18] focus:border-[#C84B24] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C84B24]/15"
                    />
                  ) : (
                    <input
                      id={`setting-${field.key}`}
                      type="text"
                      value={values[field.key]}
                      onChange={(event) => update(field.key, event.target.value)}
                      className="w-full rounded-xl border border-[#DFD6C9] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#231C18] focus:border-[#C84B24] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C84B24]/15"
                    />
                  )}
                  <p className="mt-1.5 text-xs text-[#7A6F64]">{field.hint}</p>
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}

      {status.state === "error" && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {status.message}
        </p>
      )}
      {status.state === "saved" && (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Settings saved. The homepage now shows your changes.
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-[#C84B24] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#AA3D1B] disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}
