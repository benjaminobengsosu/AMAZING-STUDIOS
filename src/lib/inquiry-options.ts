// Shared option lists for the contact form. Kept free of server-only imports
// so they can be used by client components as well as the API route.

export const PROJECT_TYPES = [
  "Business website",
  "E-commerce store",
  "Web application",
  "Mobile application",
  "Graphic design",
  "Video editing",
  "AI / software subscription",
  "Something else",
] as const;

export const BUDGET_RANGES = [
  "Under GH₵1,000",
  "GH₵1,000 to GH₵3,000",
  "GH₵3,000 to GH₵5,000",
  "GH₵5,000 and above",
  "Not sure yet",
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];
export type BudgetRange = (typeof BUDGET_RANGES)[number];
