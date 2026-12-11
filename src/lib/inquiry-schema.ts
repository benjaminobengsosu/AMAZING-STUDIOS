import { z } from "zod";
import { BUDGET_RANGES, PROJECT_TYPES } from "@/lib/inquiry-options";

/**
 * Server-side validation for contact form submissions.
 * Every field is trimmed and length-limited before it reaches the database.
 */
export const inquirySchema = z.object({
  name: z
    .string({ error: "Please enter your name." })
    .trim()
    .min(2, "Please enter your name.")
    .max(120, "Name must be 120 characters or fewer."),
  email: z
    .email("Please enter a valid email address.")
    .trim()
    .max(254, "Email must be 254 characters or fewer."),
  company: z
    .string()
    .trim()
    .max(120, "Company must be 120 characters or fewer.")
    .optional(),
  projectType: z.enum(PROJECT_TYPES, {
    error: "Please choose a project type.",
  }),
  budget: z
    .enum(BUDGET_RANGES, { error: "Please choose a valid budget range." })
    .optional(),
  message: z
    .string({ error: "Please tell us about your project." })
    .trim()
    .min(10, "Please share a few more details about your project.")
    .max(3000, "Message must be 3000 characters or fewer."),
  // Honeypot field. Real visitors never see or fill it in.
  website: z.string().optional(),
});

export type InquiryInput = z.infer<typeof inquirySchema>;
