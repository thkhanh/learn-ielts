import "server-only";

/**
 * Transactional email.
 *
 * Sent through Resend's REST API with plain `fetch` rather than the `resend`
 * npm package: it is two fields of JSON, it adds no dependency to keep in step
 * with Next's runtime, and it works unchanged on Node and Edge.
 *
 * With no RESEND_API_KEY set, nothing is sent — the message is written to the
 * server log instead, link and all. That keeps local development and a fresh
 * clone usable before anyone signs up to an email provider: run `npm run dev`,
 * ask for a reset, and copy the URL out of the terminal.
 */

const ENDPOINT = "https://api.resend.com/emails";

/** Resend's shared sandbox sender. Works with no domain set up, but it can
 *  only deliver to the address that owns the Resend account. Point EMAIL_FROM
 *  at your own verified domain to mail anyone else. */
const DEFAULT_FROM = "Band 7 <onboarding@resend.dev>";

type Message = {
  to: string;
  subject: string;
  /** Headline inside the email body. */
  heading: string;
  /** One or two short paragraphs, plain text — escaped before rendering. */
  body: string[];
  action: { label: string; url: string };
  /** Small print under the button. */
  footer: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderHtml(message: Message): string {
  const paragraphs = message.body
    .map(
      (line) =>
        `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#3d3a35;">${escapeHtml(line)}</p>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en"><body style="margin:0;padding:32px 16px;background:#f6f4ef;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
    <tr><td align="center">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:440px;background:#fffdf8;border:1px solid #e3ded3;">
        <tr><td style="height:6px;background:linear-gradient(90deg,#4a7fb5 0%,#4a7fb5 20%,#c2703f 20%,#c2703f 40%,#6a8f5c 40%,#6a8f5c 60%,#a4628f 60%,#a4628f 80%,#8a7a4e 80%,#8a7a4e 100%);"></td></tr>
        <tr><td style="padding:32px 32px 36px;">
          <p style="margin:0 0 20px;font-family:'IBM Plex Mono',Menlo,Consolas,monospace;font-size:10px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#8b857a;">Band 7 · IELTS training</p>
          <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.15;font-weight:400;color:#1f1d1a;">${escapeHtml(message.heading)}</h1>
          ${paragraphs}
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 20px;">
            <tr><td style="background:#1f1d1a;">
              <a href="${escapeHtml(message.action.url)}" style="display:inline-block;padding:13px 22px;font-family:'IBM Plex Mono',Menlo,Consolas,monospace;font-size:11px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:#fffdf8;text-decoration:none;">${escapeHtml(message.action.label)}</a>
            </td></tr>
          </table>
          <p style="margin:0 0 6px;font-size:12px;line-height:1.5;color:#8b857a;">${escapeHtml(message.footer)}</p>
          <p style="margin:0;font-size:12px;line-height:1.5;color:#8b857a;">If the button does nothing, paste this into your browser:<br><span style="color:#3d3a35;word-break:break-all;">${escapeHtml(message.action.url)}</span></p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

function renderText(message: Message): string {
  return [
    message.heading,
    "",
    ...message.body,
    "",
    `${message.action.label}: ${message.action.url}`,
    "",
    message.footer,
  ].join("\n");
}

async function send(message: Message): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim() || DEFAULT_FROM;

  if (!apiKey) {
    console.warn(
      [
        "",
        "──────────────────────────────────────────────────────────────",
        " RESEND_API_KEY is not set — no email was sent.",
        ` To:      ${message.to}`,
        ` Subject: ${message.subject}`,
        ` Link:    ${message.action.url}`,
        "──────────────────────────────────────────────────────────────",
        "",
      ].join("\n"),
    );
    return;
  }

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [message.to],
      subject: message.subject,
      html: renderHtml(message),
      text: renderText(message),
    }),
  });

  if (!response.ok) {
    // Never let the provider's reply reach the caller: request-password-reset
    // answers identically for known and unknown addresses on purpose, and a
    // leaked error would undo that.
    const detail = await response.text().catch(() => "");
    console.error(
      `Resend refused the message (${response.status}): ${detail.slice(0, 500)}`,
    );
    throw new Error("Email delivery failed");
  }
}

/** Greeting that survives a missing or whitespace-only name. */
function greet(name?: string | null): string {
  const trimmed = name?.trim();
  return trimmed ? `Hi ${trimmed},` : "Hi,";
}

export async function sendPasswordResetEmail(options: {
  to: string;
  name?: string | null;
  url: string;
}): Promise<void> {
  await send({
    to: options.to,
    subject: "Reset your Band 7 password",
    heading: "Set a new password",
    body: [
      greet(options.name),
      "Someone asked to reset the password on this account. Use the link below to choose a new one.",
    ],
    action: { label: "Choose a new password", url: options.url },
    footer:
      "The link works once and expires in an hour. If you didn't ask for it, ignore this email — your password stays as it is.",
  });
}

export async function sendEmailVerification(options: {
  to: string;
  name?: string | null;
  url: string;
}): Promise<void> {
  await send({
    to: options.to,
    subject: "Confirm your email · Band 7",
    heading: "Confirm your email",
    body: [
      greet(options.name),
      "One click and the twelve weeks are yours — the plan, the collocation deck, the error log and every essay you write.",
    ],
    action: { label: "Confirm this address", url: options.url },
    footer: "The link expires in 24 hours. If you didn't create the account, ignore this email.",
  });
}
