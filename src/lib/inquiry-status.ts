// Pipeline statuses for enquiries shown in the admin dashboard.
export const INQUIRY_STATUSES = [
  "new",
  "contacted",
  "won",
  "closed",
] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  won: "Won",
  closed: "Closed",
};
