import type { FormData } from "@/types/contact.types";

interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

interface SummaryField {
  label: string;
  value?: string;
  href?: string;
}

interface EmailShellOptions {
  preheader: string;
  statusBadge: string;
  title: string;
  subtitle: string;
  bodyHtml: string;
  footerHtml: string;
}

const BRAND_NAME = "THE ECOMGURU";
const BRAND_TAGLINE = "360° E-Commerce Growth Partner";
const WHATSAPP_URL = "https://wa.me/918800291352";
const WHATSAPP_DISPLAY = "+91 88002 91352";
const ADMIN_CONTACT_EMAIL = "info@digixito.com";

/**
 * Escapes untrusted user input before interpolating into HTML email markup.
 */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanValue(value?: string): string {
  return value?.trim() ?? "";
}

function renderSectionHeading(title: string): string {
  return `
    <p style="margin:0 0 10px 0;font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#6b7280;">
      ${escapeHtml(title)}
    </p>`;
}

function renderKeyValueCard(fields: SummaryField[], emptyFallback = "Not provided"): string {
  const rows = fields
    .map(({ label, value, href }, index) => {
      const cleaned = cleanValue(value);
      const display = cleaned.length > 0 ? escapeHtml(cleaned) : escapeHtml(emptyFallback);
      const borderBottom = index < fields.length - 1 ? "border-bottom:1px solid #eeeeee;" : "";

      const cellContent =
        href && cleaned.length > 0
          ? `<a href="${escapeHtml(href)}" style="color:#111111;font-weight:600;text-decoration:underline;">${display}</a>`
          : `<span style="color:${cleaned.length > 0 ? "#111111" : "#9ca3af"};font-weight:${cleaned.length > 0 ? "600" : "400"};">${display}</span>`;

      return `
        <tr>
          <td style="padding:12px 16px;${borderBottom}width:40%;font-size:13px;font-weight:600;color:#4b5563;vertical-align:top;background-color:#fafafa;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:12px 16px;${borderBottom}font-size:14px;color:#111111;vertical-align:top;word-break:break-word;background-color:#ffffff;">
            ${cellContent}
          </td>
        </tr>`;
    })
    .join("");

  return `
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;border-collapse:separate;border-spacing:0;">
      ${rows}
    </table>`;
}

function renderMetricTiles(metrics: Array<{ label: string; value?: string }>): string {
  const cells = metrics
    .map(({ label, value }, index) => {
      const cleaned = cleanValue(value);
      const display = cleaned.length > 0 ? escapeHtml(cleaned) : "—";
      const paddingRight = index < metrics.length - 1 ? "padding-right:10px;" : "";

      return `
        <td width="33.33%" valign="top" style="${paddingRight}">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#fafafa;border:1px solid #e5e7eb;border-top:3px solid #FFDE39;border-radius:8px;">
            <tr>
              <td style="padding:12px 12px;">
                <p style="margin:0 0 6px 0;font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#6b7280;">
                  ${escapeHtml(label)}
                </p>
                <p style="margin:0;font-size:14px;font-weight:800;color:${cleaned.length > 0 ? "#111111" : "#9ca3af"};word-break:break-word;">
                  ${display}
                </p>
              </td>
            </tr>
          </table>
        </td>`;
    })
    .join("");

  return `
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
      <tr>
        ${cells}
      </tr>
    </table>`;
}

function renderEmailShell({
  preheader,
  statusBadge,
  title,
  subtitle,
  bodyHtml,
  footerHtml,
}: EmailShellOptions): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:'Segoe UI',Arial,Helvetica,sans-serif;color:#111827;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">
    ${escapeHtml(preheader)}
  </div>
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f3f4f6;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:640px;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 12px 32px rgba(17,17,17,0.08);">
          <!-- Top Brand Masthead -->
          <tr>
            <td style="background-color:#111111;padding:24px 32px 26px 32px;border-bottom:4px solid #FFDE39;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td valign="middle">
                    <span style="display:inline-block;font-size:15px;font-weight:900;letter-spacing:1.4px;color:#ffffff;">
                      ${BRAND_NAME}<span style="color:#FFDE39;">.</span>
                    </span>
                    <p style="margin:3px 0 0 0;font-size:11px;letter-spacing:0.6px;color:#9ca3af;">
                      ${BRAND_TAGLINE}
                    </p>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;background-color:#FFDE39;color:#111111;font-size:10px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;padding:6px 12px;border-radius:999px;">
                      ${escapeHtml(statusBadge)}
                    </span>
                  </td>
                </tr>
              </table>

              <h1 style="margin:22px 0 8px 0;font-size:24px;line-height:1.25;font-weight:800;color:#ffffff;letter-spacing:-0.3px;">
                ${escapeHtml(title)}
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.55;color:#d1d5db;">
                ${subtitle}
              </p>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:30px 32px;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#131313;padding:22px 32px;color:#9ca3af;font-size:12px;line-height:1.6;">
              ${footerHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Builds the notification email sent to the admin team when a contact enquiry arrives.
 */
export function buildAdminContactEmail(data: FormData): EmailContent {
  const submittedAt = new Date().toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });

  const phoneHref = `tel:${data.phone.replace(/\s+/g, "")}`;
  const phoneDigits = data.phone.replace(/\D/g, "");
  const whatsappLeadHref = phoneDigits.length >= 7 ? `https://wa.me/${phoneDigits}` : null;
  const replyHref = `mailto:${data.email}?subject=${encodeURIComponent(
    `Re: Your enquiry with The EcomGuru (${data.brandName})`
  )}`;

  const contactFields: SummaryField[] = [
    { label: "Full Name", value: data.name },
    { label: "Email Address", value: data.email, href: `mailto:${data.email}` },
    { label: "Phone Number", value: data.phone, href: phoneHref },
    { label: "Country", value: data.country },
  ];

  const brandFields: SummaryField[] = [
    { label: "Brand Name", value: data.brandName },
    { label: "Nature of Business", value: data.businessNature },
    { label: "Category", value: data.category },
  ];

  const salesMetrics = [
    { label: "Current Sales", value: data.currentSales },
    { label: "Avg. Sales Price", value: data.averageSalesPrice },
    { label: "Target Sales", value: data.targetSales },
  ];

  const subject = `New Lead: ${data.name} — ${data.brandName} | The EcomGuru`;

  const bodyHtml = `
    <!-- Lead Highlight Banner + Quick Actions -->
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#fffbeb;border:1px solid #fde68a;border-left:4px solid #FFDE39;border-radius:8px;margin-bottom:24px;">
      <tr>
        <td style="padding:18px 20px;">
          <p style="margin:0 0 4px 0;font-size:11px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;color:#92400e;">
            Lead Received • ${escapeHtml(submittedAt)} IST
          </p>
          <p style="margin:0 0 14px 0;font-size:17px;font-weight:800;color:#111111;">
            ${escapeHtml(data.name)} <span style="font-weight:500;color:#4b5563;">from</span> ${escapeHtml(data.brandName)}
          </p>
          <table role="presentation" cellpadding="0" cellspacing="0">
            <tr>
              <td style="padding-right:10px;">
                <a href="${escapeHtml(replyHref)}" style="display:inline-block;background-color:#111111;color:#FFDE39;font-size:13px;font-weight:700;text-decoration:none;padding:10px 18px;border-radius:6px;">
                  Reply via Email
                </a>
              </td>
              <td style="padding-right:10px;">
                <a href="${escapeHtml(phoneHref)}" style="display:inline-block;background-color:#ffffff;color:#111111;border:1px solid #d1d5db;font-size:13px;font-weight:700;text-decoration:none;padding:9px 16px;border-radius:6px;">
                  Call Lead
                </a>
              </td>
              ${
                whatsappLeadHref
                  ? `<td>
                      <a href="${escapeHtml(whatsappLeadHref)}" style="display:inline-block;background-color:#16a34a;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;padding:10px 16px;border-radius:6px;">
                        WhatsApp
                      </a>
                    </td>`
                  : ""
              }
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Sales Snapshot -->
    <div style="margin-bottom:24px;">
      ${renderSectionHeading("Sales & Growth Snapshot")}
      ${renderMetricTiles(salesMetrics)}
    </div>

    <!-- Contact Details -->
    <div style="margin-bottom:24px;">
      ${renderSectionHeading("Contact Details")}
      ${renderKeyValueCard(contactFields)}
    </div>

    <!-- Brand & Business Profile -->
    <div>
      ${renderSectionHeading("Brand & Business Profile")}
      ${renderKeyValueCard(brandFields)}
    </div>`;

  const html = renderEmailShell({
    preheader: `New contact enquiry from ${data.name} (${data.brandName}) — ${data.businessNature}.`,
    statusBadge: "New Lead",
    title: "New Contact Form Enquiry",
    subtitle: `Submitted by <strong style="color:#ffffff;">${escapeHtml(data.name)}</strong> representing <strong style="color:#FFDE39;">${escapeHtml(data.brandName)}</strong>.`,
    bodyHtml,
    footerHtml: `
      <p style="margin:0 0 6px 0;color:#d1d5db;font-weight:600;">
        The EcomGuru • Internal Lead Notification
      </p>
      <p style="margin:0;">
        Sent automatically from the Contact Us page. Reply directly to this email to respond to ${escapeHtml(data.name)} (${escapeHtml(data.email)}).
      </p>`,
  });

  const allFields = [...contactFields, ...brandFields, ...salesMetrics];
  const text = [
    `NEW CONTACT ENQUIRY - THE ECOMGURU`,
    `Submitted on: ${submittedAt} IST`,
    ``,
    ...allFields.map((f) => `${f.label}: ${cleanValue(f.value) || "Not provided"}`),
  ].join("\n");

  return { subject, html, text };
}

/**
 * Builds the confirmation email sent to the user after submitting the contact form.
 */
export function buildUserConfirmationEmail(data: FormData): EmailContent {
  const submittedFields: SummaryField[] = [
    { label: "Brand Name", value: data.brandName },
    { label: "Nature of Business", value: data.businessNature },
    { label: "Category", value: data.category },
    { label: "Phone Number", value: data.phone },
    { label: "Country", value: data.country },
    { label: "Current Sales Figure", value: data.currentSales },
    { label: "Average Sales Price", value: data.averageSalesPrice },
    { label: "Target Sales", value: data.targetSales },
  ].filter((field) => cleanValue(field.value).length > 0);

  const steps = [
    {
      num: "01",
      title: "Enquiry Review",
      desc: `Our e-commerce strategists review ${data.brandName}'s category, channels, and sales goals.`,
    },
    {
      num: "02",
      title: "Discovery Call",
      desc: "A dedicated growth specialist reaches out to you within 24–48 business hours.",
    },
    {
      num: "03",
      title: "Custom Growth Roadmap",
      desc: "Get an actionable plan across Amazon, Flipkart, Myntra & D2C scaling.",
    },
  ];

  const stepsHtml = steps
    .map(
      (step, index) => `
      <tr>
        <td style="${index < steps.length - 1 ? "padding-bottom:14px;" : ""}">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#fafafa;border:1px solid #e5e7eb;border-radius:8px;">
            <tr>
              <td width="52" valign="top" style="padding:14px 0 14px 14px;">
                <span style="display:inline-block;width:32px;height:32px;line-height:32px;text-align:center;background-color:#111111;color:#FFDE39;font-size:12px;font-weight:800;border-radius:6px;">
                  ${step.num}
                </span>
              </td>
              <td valign="top" style="padding:13px 16px 13px 8px;">
                <p style="margin:0 0 3px 0;font-size:14px;font-weight:700;color:#111111;">
                  ${escapeHtml(step.title)}
                </p>
                <p style="margin:0;font-size:13px;line-height:1.5;color:#4b5563;">
                  ${escapeHtml(step.desc)}
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    )
    .join("");

  const subject = `We've received your enquiry, ${data.name} | The EcomGuru`;

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-size:15px;line-height:1.65;color:#1f2937;">
      Hi <strong>${escapeHtml(data.name)}</strong>, thank you for reaching out to <strong>The EcomGuru</strong>. We’ve received your enquiry for <strong>${escapeHtml(data.brandName)}</strong> and are excited to explore how we can accelerate your e-commerce growth.
    </p>

    <!-- What Happens Next -->
    <div style="margin-bottom:26px;">
      ${renderSectionHeading("What Happens Next")}
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
        ${stepsHtml}
      </table>
    </div>

    <!-- Submission Summary -->
    <div style="margin-bottom:26px;">
      ${renderSectionHeading("Summary of Your Submission")}
      ${renderKeyValueCard(submittedFields)}
    </div>

    <!-- Direct Support Callout -->
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#111111;border-radius:10px;overflow:hidden;">
      <tr>
        <td style="padding:22px 24px;">
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#FFDE39;">
            Need Faster Assistance?
          </p>
          <p style="margin:0 0 16px 0;font-size:14px;line-height:1.55;color:#e5e7eb;">
            Connect directly with our team on WhatsApp or reply to this email anytime.
          </p>
          <table role="presentation" cellpadding="0" cellspacing="0">
            <tr>
              <td style="padding-right:10px;">
                <a href="${WHATSAPP_URL}" style="display:inline-block;background-color:#25D366;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;padding:11px 18px;border-radius:6px;">
                  WhatsApp Us (${WHATSAPP_DISPLAY})
                </a>
              </td>
              <td>
                <a href="mailto:${ADMIN_CONTACT_EMAIL}" style="display:inline-block;background-color:#FFDE39;color:#111111;font-size:13px;font-weight:700;text-decoration:none;padding:11px 18px;border-radius:6px;">
                  Email Our Team
                </a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>`;

  const html = renderEmailShell({
    preheader: `Thank you for contacting The EcomGuru, ${data.name}. We'll reach out within 24–48 business hours.`,
    statusBadge: "Enquiry Confirmed",
    title: `Thank You, ${data.name}!`,
    subtitle: `Your enquiry for <strong style="color:#FFDE39;">${escapeHtml(data.brandName)}</strong> is in good hands.`,
    bodyHtml,
    footerHtml: `
      <p style="margin:0 0 6px 0;color:#ffffff;font-weight:700;">
        The EcomGuru &bull; India &bull; USA &bull; Singapore
      </p>
      <p style="margin:0;">
        You received this confirmation because you submitted a contact form on The EcomGuru.<br />
        &copy; ${new Date().getFullYear()} The EcomGuru. All rights reserved.
      </p>`,
  });

  const text = [
    `Hi ${data.name},`,
    ``,
    `Thank you for reaching out to The EcomGuru!`,
    `We have received your enquiry for ${data.brandName}. One of our growth specialists will contact you within 24-48 business hours.`,
    ``,
    `What Happens Next:`,
    `01. Enquiry Review - Our team reviews your brand profile and goals.`,
    `02. Discovery Call - A growth specialist connects within 24-48 business hours.`,
    `03. Custom Growth Roadmap - Tailored recommendations for marketplaces & D2C.`,
    ``,
    `Summary of Your Submission:`,
    ...submittedFields.map((f) => `- ${f.label}: ${cleanValue(f.value)}`),
    ``,
    `Need faster assistance?`,
    `WhatsApp: ${WHATSAPP_URL} (${WHATSAPP_DISPLAY})`,
    `Email: ${ADMIN_CONTACT_EMAIL}`,
    ``,
    `Best regards,`,
    `The EcomGuru Team`,
  ].join("\n");

  return { subject, html, text };
}
