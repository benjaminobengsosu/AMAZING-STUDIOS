"use client";

import { useEffect, useState } from "react";
import type { SettingField } from "@/lib/settings";

type Status = "idle" | "loading" | "saving" | "saved" | "error";

export function SettingsForm() {
  const [fields, setFields] = useState<SettingField[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then(async (res) => {
        if (!res.ok) throw new Error("load failed");
        const data = (await res.json()) as {
          settings: Record<string, string>;
          fields: SettingField[];
        };
        setFields(data.fields);
        setValues(data.settings);
        setStatus("idle");
      })
      .catch(() => {
        setStatus("error");
        setMessage("Could not load settings. Please refresh the page.");
      });
  }, []);

  async function handleSave() {
    setStatus("saving");
    setMessage("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error ?? "Save failed.");
      }
      setStatus("saved");
      setMessage("Settings saved. The public site now shows the new values.");
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error ? error.message : "Could not save settings.",
      );
    }
  }

  if (status === "loading") {
    return <p className="text-sm text-[#777777]">Loading settings...</p>;
  }

  const groups = fields.reduce<Record<string, SettingField[]>>((acc, field) => {
    (acc[field.group] ??= []).push(field);
    return acc;
  }, {});

  const inputClass =
    "mt-1.5 w-full rounded-lg border border-[#dddddd] bg-white px-3.5 py-2.5 text-sm text-[#222222] focus:border-[#1e88e5] focus:outline-none focus:ring-2 focus:ring-[#1e88e5]/15";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#222222]">
            Site Settings
          </h2>
          <p className="mt-1 text-sm text-[#777777]">
            Edit contact details, homepage text, pricing and payment methods.
            Changes appear on the public site immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={status === "saving"}
          className="rounded-full bg-[#1e88e5] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1565c0] disabled:opacity-60"
        >
          {status === "saving" ? "Saving..." : "Save all settings"}
        </button>
      </div>

      {message && (
        <p
          role={status === "error" ? "alert" : "status"}
          className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
            status === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          {message}
        </p>
      )}

      <div className="mt-8 space-y-10">
        {Object.entries(groups).map(([group, groupFields]) => (
          <section key={group} className="rounded-2xl border border-[#e8e8e8] bg-white p-6">
            <h3 className="font-display text-base font-bold uppercase tracking-wide text-[#1e88e5]">
              {group}
            </h3>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {groupFields.map((field) => (
                <div
                  key={field.key}
                  className={field.type === "textarea" ? "md:col-span-2" : ""}
                >
                  <label
                    htmlFor={`setting-${field.key}`}
                    className="block text-sm font-semibold text-[#222222]"
                  >
                    {field.label}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      id={`setting-${field.key}`}
                      value={values[field.key] ?? ""}
                      maxLength={field.maxLength}
                      rows={4}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className={`${inputClass} resize-y`}
                    />
                  ) : (
                    <input
                      id={`setting-${field.key}`}
                      type="text"
                      value={values[field.key] ?? ""}
                      maxLength={field.maxLength}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className={inputClass}
                    />
                  )}
                  {field.hint && (
                    <p className="mt-1 text-xs text-[#999999]">{field.hint}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
