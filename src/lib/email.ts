/**
 * Enquiry email notifications via the Resend API.
 *
 * Configuration (server-side environment only):
 *   RESEND_API_KEY  - API key from resend.com
 *   EMAIL_FROM      - sender address, e.g. "Amazing Studios <hello@yourdomain.com>"
 *   NOTIFY_EMAIL    - where alerts are sent (defaults to the studio Gmail)
 *
 * If no API key is configured the function logs a warning and returns
 * { sent: false } so enquiry submissions are never blocked by email.
 */

export type EnquiryEmailData = {
  name: string;
  email: string;
  company?: string | null;
  projectType: string;
  budget?: string | null;
  message: string;
};

const DEFAULT_NOTIFY_EMAIL = "benjaminobengsosu@gmail.com";
const DEFAULT_FROM = "Amazing Studios <onboarding@resend.dev>";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

/**
 * Resolves the Resend API key: encrypted vault first (managed from the admin
 * dashboard), then the RESEND_API_KEY environment variable.
 */
async function resolveResendKey(): Promise<string | null> {
  try {
    const { db } = await import("@/db");
    const { apiKeys } = await import("@/db/schema");
    const { eq } = await import("drizzle-orm");
    const { decryptSecret } = await import("@/lib/crypto");

    const rows = await db
      .select()
      .from(apiKeys)
      .where(eq(apiKeys.name, "RESEND_API_KEY"))
      .limit(1);

    const row = rows[0];
    if (row) {
      return decryptSecret(row.encryptedValue, row.iv, row.authTag);
    }
  } catch {
    // Fall through to the environment variable.
  }

  return process.env.RESEND_API_KEY?.trim() || null;
}

export async function sendEnquiryNotification(
  enquiry: EnquiryEmailData,
): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = await resolveResendKey();

  if (!apiKey) {
    console.warn(
      "[email] No Resend API key in vault or environment; enquiry notification skipped.",
    );
    return { sent: false, reason: "email_not_configured" };
  }

  const from = process.env.EMAIL_FROM?.trim() || DEFAULT_FROM;
  const to = process.env.NOTIFY_EMAIL?.trim() || DEFAULT_NOTIFY_EMAIL;

  const subject = `New enquiry: ${enquiry.projectType} from ${enquiry.name}`;

  const rows = [
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["Company", enquiry.company || "-"],
    ["Project type", enquiry.projectType],
    ["Budget", enquiry.budget || "-"],
  ]
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#666;font-weight:bold;vertical-align:top;">${escapeHtml(label)}:</td><td style="padding:6px 0;">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#222;">
      <h2 style="color:#1e88e5;">New website enquiry</h2>
      <table style="border-collapse:collapse;font-size:15px;">${rows}</table>
      <h3 style="margin-top:20px;">Message</h3>
      <p style="white-space:pre-wrap;background:#f5f5f5;padding:14px;border-radius:8px;">${escapeHtml(enquiry.message)}</p>
      <p style="margin-top:20px;">
        <a href="mailto:${escapeHtml(enquiry.email)}" style="background:#1e88e5;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none;font-weight:bold;">Reply to ${escapeHtml(enquiry.name)}</a>
      </p>
      <p style="margin-top:24px;color:#888;font-size:13px;">Sent automatically from the Amazing Studios website contact form.</p>
    </div>
  `;

  const text = [
    "New website enquiry",
    "",
    `Name: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
    `Company: ${enquiry.company || "-"}`,
    `Project type: ${enquiry.projectType}`,
    `Budget: ${enquiry.budget || "-"}`,
    "",
    "Message:",
    enquiry.message,
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: enquiry.email,
        subject,
        html,
        text,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error(
        `[email] Resend rejected the notification (${response.status}): ${detail.slice(0, 300)}`,
      );
      return { sent: false, reason: "provider_rejected" };
    }

    return { sent: true };
  } catch (error) {
    console.error("[email] Failed to send enquiry notification:", error);
    return { sent: false, reason: "network_error" };
  }
}
