"use client";

import { useState, type FormEvent } from "react";
import { BUDGET_RANGES, PROJECT_TYPES } from "@/lib/inquiry-options";

type Status =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success" }
  | { state: "error"; message: string };

const fieldClass =
  "w-full rounded-xl border border-[#DFD6C9] bg-[#FAF7F2]/60 px-4 py-3 text-[15px] text-[#231C18] placeholder:text-[#9A8E83] transition focus:border-[#C84B24] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C84B24]/15";

const labelClass = "mb-2 block text-sm font-semibold text-[#231C18]";

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ state: "idle" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());

    setStatus({ state: "submitting" });

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setStatus({
          state: "error",
          message: data?.error ?? "Something went wrong. Please try again.",
        });
        return;
      }

      form.reset();
      setStatus({ state: "success" });
    } catch {
      setStatus({
        state: "error",
        message: "Network error. Please check your connection and try again.",
      });
    }
  }

  const isSubmitting = status.state === "submitting";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#E6DDD0] bg-white p-7 shadow-[0_14px_40px_-16px_rgba(35,28,24,0.08)] sm:p-10"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>
            Full name <span className="text-[#C84B24]">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            placeholder="Jane Doe"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Work email <span className="text-[#C84B24]">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="jane@company.com"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone / WhatsApp
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={30}
            placeholder="055 714 1429"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="company" className={labelClass}>
            Company
          </label>
          <input
            id="company"
            name="company"
            type="text"
            autoComplete="organization"
            maxLength={120}
            placeholder="Your company name"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="projectType" className={labelClass}>
            Project type <span className="text-[#C84B24]">*</span>
          </label>
          <select
            id="projectType"
            name="projectType"
            required
            defaultValue=""
            className={fieldClass}
          >
            <option value="" disabled>
              Select an option
            </option>
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="budget" className={labelClass}>
            Estimated budget
          </label>
          <select id="budget" name="budget" defaultValue="" className={fieldClass}>
            <option value="">Select a range</option>
            {BUDGET_RANGES.map((range) => (
              <option key={range} value={range}>
                {range}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="message" className={labelClass}>
            Tell us about your project <span className="text-[#C84B24]">*</span>
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={5}
            minLength={10}
            maxLength={3000}
            placeholder="What are you building, who is it for, and when do you want to launch?"
            className={`${fieldClass} resize-y`}
          />
        </div>
      </div>

      {/* Honeypot: hidden from people, often filled in by bots. */}
      <div aria-hidden="true" hidden>
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {status.state === "error" && (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {status.message}
        </p>
      )}

      {status.state === "success" && (
        <p
          role="status"
          className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          Thank you. We have your details and will reply within one business day.
        </p>
      )}

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#7A6F64]">
          Fields marked <span className="text-[#C84B24]">*</span> are required.
          Your details stay strictly confidential.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#C84B24] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#AA3D1B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B24] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Sending..." : "Send enquiry"}
        </button>
      </div>
    </form>
  );
}
