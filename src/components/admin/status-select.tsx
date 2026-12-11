"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  INQUIRY_STATUS_LABELS,
  INQUIRY_STATUSES,
  type InquiryStatus,
} from "@/lib/inquiry-status";

export function StatusSelect({
  id,
  initialStatus,
}: {
  id: number;
  initialStatus: InquiryStatus;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<InquiryStatus>(initialStatus);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleChange(next: InquiryStatus) {
    const previous = status;
    setStatus(next);
    setSaving(true);
    setFailed(false);

    try {
      const response = await fetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!response.ok) {
        throw new Error("Update failed");
      }
      router.refresh();
    } catch {
      setStatus(previous);
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <select
        aria-label="Enquiry status"
        value={status}
        disabled={saving}
        onChange={(event) => handleChange(event.target.value as InquiryStatus)}
        className="rounded-lg border border-[#DFD6C9] bg-[#FAF7F2] px-2.5 py-1.5 text-sm font-medium text-[#231C18] focus:border-[#C84B24] focus:outline-none focus:ring-2 focus:ring-[#C84B24]/15 disabled:opacity-60"
      >
        {INQUIRY_STATUSES.map((value) => (
          <option key={value} value={value}>
            {INQUIRY_STATUS_LABELS[value]}
          </option>
        ))}
      </select>
      {failed && <p className="mt-1 text-xs text-red-700">Could not save.</p>}
    </div>
  );
}
