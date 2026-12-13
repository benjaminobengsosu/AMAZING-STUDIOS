import { siteConfig } from "@/lib/site";

/**
 * Notifies the studio when a new enquiry arrives.
 *
 * Configured entirely through the environment, so nothing has to change in
 * code to turn it on:
 *
 *   RESEND_API_KEY   - API key from resend.com (free tier is enough)
 *   NOTIFY_EMAIL     - where alerts go, defaults to the studio address
 *   EMAIL_FROM       - sender, must be a verified Resend domain
 *
 * Without RESEND_API_KEY the function returns quietly: the enquiry is still
 * stored and visible in the dashboard, so a missing key never breaks the form.
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export type InquiryNotice = {
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  projectType: string;
  budget?: string | null;
  message: string;
};

function isConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

function buildSubject(inquiry: InquiryNotice): string {
  const who = inquiry.company?.trim() || inquiry.name;
  return `New enquiry: ${inquiry.projectType} from ${who}`;
}

function buildBody(inquiry: InquiryNotice): string {
  const lines = [
    "A new enquiry was submitted on the Amazing Studios website.",
    "",
    `Name:     ${inquiry.name}`,
    `Email:    ${inquiry.email}`,
  ];

  if (inquiry.phone) lines.push(`Phone:    ${inquiry.phone}`);
  if (inquiry.company) lines.push(`Company:  ${inquiry.company}`);

  lines.push(
    `Project:  ${inquiry.projectType}`,
    inquiry.budget ? `Budget:   ${inquiry.budget}` : "",
    "",
    "Message:",
    inquiry.message,
    "",
    `View it in the dashboard: https://amazinstudios.vercel.app/admin`,
  );

  return lines.filter((line) => line !== "").join("\n");
}

/** Sends the alert. Never throws: a delivery failure must not fail the enquiry. */
export async function notifyNewInquiry(
  inquiry: InquiryNotice,
): Promise<{ sent: boolean; reason?: string }> {
  if (!isConfigured()) {
    return { sent: false, reason: "RESEND_API_KEY not set" };
  }

  const apiKey = process.env.RESEND_API_KEY!.trim();
  const to = process.env.NOTIFY_EMAIL?.trim() || siteConfig.email;
  const from =
    process.env.EMAIL_FROM?.trim() || `Amazing Studios <onboarding@resend.dev>`;

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: buildSubject(inquiry),
        text: buildBody(inquiry),
      }),
      signal: AbortSignal.timeout(8_000),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error(
        `Inquiry alert failed (${response.status}): ${detail.slice(0, 300)}`,
      );
      return { sent: false, reason: `HTTP ${response.status}` };
    }

    return { sent: true };
  } catch (error) {
    console.error("Inquiry alert failed:", error);
    return { sent: false, reason: "network error" };
  }
}

/**
 * Sends a one-time admin code for login verification or password reset.
 *
 * Returns whether delivery was attempted. Callers must treat a false result
 * as "email is not configured" and fall back to a path that cannot lock the
 * administrator out.
 */
export async function sendAuthCode(
  email: string,
  code: string,
  purpose: "login" | "reset",
): Promise<{ sent: boolean; reason?: string }> {
  if (!isConfigured()) {
    return { sent: false, reason: "RESEND_API_KEY not set" };
  }

  const apiKey = process.env.RESEND_API_KEY!.trim();
  const from =
    process.env.EMAIL_FROM?.trim() || `Amazing Studios <onboarding@resend.dev>`;

  const subject =
    purpose === "login"
      ? `Your sign-in code: ${code}`
      : `Reset your admin password: ${code}`;

  const text =
    purpose === "login"
      ? `Your one-time sign-in code is:\n\n    ${code}\n\nIt expires in 10 minutes and can be used once. If you did not try to sign in, ignore this email.`
      : `Your password reset code is:\n\n    ${code}\n\nIt expires in 10 minutes and can be used once. If you did not request a reset, ignore this email and your password stays unchanged.`;

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [email], subject, text }),
      signal: AbortSignal.timeout(8_000),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error(`Auth code email failed (${response.status}): ${detail.slice(0, 300)}`);
      return { sent: false, reason: `HTTP ${response.status}` };
    }

    return { sent: true };
  } catch (error) {
    console.error("Auth code email failed:", error);
    return { sent: false, reason: "network error" };
  }
}
