import { z } from "zod";
import { BUDGET_RANGES, PROJECT_TYPES } from "@/lib/inquiry-options";

/** Accepts Ghanaian formats: 0XXXXXXXXX, +233XXXXXXXXX, with spaces or dashes. */
const phoneRegex = /^(?:\+?233|0)\d{9}$/;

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
  phone: z
    .string()
    .trim()
    .max(30, "Phone number must be 30 characters or fewer.")
    .optional()
    .refine(
      (value) => !value || phoneRegex.test(value.replace(/[\s-]/g, "")),
      "Please enter a valid phone number, e.g. 0557141429.",
    ),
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
