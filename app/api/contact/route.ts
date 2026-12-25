import { createTransport } from "nodemailer";
import { validateInquiry } from "@/lib/contact";

// Allow for percent-encoded Unicode in native form posts, even without Content-Length.
const maxBytes = 64 * 1024;
async function readSubmission(request: Request, json: boolean) {
  if (Number(request.headers.get("content-length")) > maxBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  text += decoder.decode();
  const data = json ? JSON.parse(text) : Object.fromEntries(new URLSearchParams(text));
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Invalid submission");
  return data as Record<string, unknown>;
}

// Bound the number of SMTP attempts on each running instance, including concurrent requests.
const windowMs = 10 * 60 * 1000;
let attempts: { at: number; email: string; ip: string | null }[] = [];

function reserveAttempt(headers: Headers, email: string) {
  const now = Date.now();
  const ip = process.env.VERCEL === "1" ? headers.get("x-vercel-forwarded-for") : null;
  attempts = attempts.filter(item => now - item.at < windowMs);
  const byEmail = attempts.filter(item => item.email === email);
  const byIp = ip ? attempts.filter(item => item.ip === ip) : [];
  const blockedUntil = Math.max(
    attempts.length >= 30 ? attempts[0].at + windowMs : 0,
    byEmail.length >= 3 ? byEmail[0].at + windowMs : 0,
    byIp.length >= 5 ? byIp[0].at + windowMs : 0,
  );
  if (blockedUntil > now) return Math.ceil((blockedUntil - now) / 1000);
  attempts.push({ at: now, email, ip });
  return 0;
}

export async function POST(request: Request) {
  const { headers } = request;
  const contentType = headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const nativeForm = contentType === "application/x-www-form-urlencoded";
  const json = contentType === "application/json";

  function reply(status: number, message: string, retryAfter?: number) {
    const responseHeaders = new Headers({ "Cache-Control": "no-store" });
    if (retryAfter) responseHeaders.set("Retry-After", String(retryAfter));
    const options = { status, headers: responseHeaders };
    return nativeForm
      ? new Response(message, options)
      : Response.json({ ok: status === 200, message }, options);
  }

  if (!json && !nativeForm) return reply(415, "Unsupported request format.");
  const origin = headers.get("origin");
  const site = headers.get("sec-fetch-site");
  const host = headers.get("host") ?? new URL(request.url).host;
  if (
    (site && site !== "same-origin") ||
    (nativeForm && !origin) ||
    (origin && origin !== `https://${host}` && origin !== `http://${host}`)
  ) {
    return reply(403, "Please send your message from the portfolio.");
  }

  let data;
  try {
    data = await readSubmission(request, json);
  } catch {
    return reply(400, "Couldn’t read the form. Refresh the page and try again.");
  }
  if (!data) return reply(413, "Message too large.");
  // Older forms used a website field that browser autofill could populate.
  if (data.formCheck !== undefined && data.formCheck !== "") return reply(400, "Please refresh the form and try again.");
  const result = validateInquiry(data);
  if ("error" in result) return reply(400, result.error);

  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  const hostName = process.env.SMTP_HOST?.trim().toLowerCase() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT?.trim() || "465");
  const from = process.env.SMTP_FROM?.trim() || user;
  const unavailable = "Couldn’t send. Please try again later.";
  // Keep the app password bound to Gmail and the sender bound to the authenticated mailbox.
  if (
    !user ||
    !pass ||
    hostName !== "smtp.gmail.com" ||
    (port !== 465 && port !== 587) ||
    from?.toLowerCase() !== user.toLowerCase()
  ) {
    return reply(503, unavailable);
  }

  const { email, name, topic, body } = result.value;
  const retryAfter = reserveAttempt(headers, email.toLowerCase());
  if (retryAfter) return reply(429, "Too many messages. Try again in a few minutes.", retryAfter);

  try {
    const transporter = createTransport({
      host: hostName,
      port,
      secure: port === 465,
      requireTLS: port === 587,
      auth: { user, pass },
      connectionTimeout: 8000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    const receipt = await transporter.sendMail({
      from: { name: "Portfolio enquiries", address: from },
      to: user,
      replyTo: email,
      subject: `Portfolio enquiry — ${topic}`,
      text: `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${body}`,
      signal: AbortSignal.timeout(15000),
    });
    if (!receipt.accepted.length) return reply(502, unavailable);
    return reply(200, "Message sent. Thank you!");
  } catch {
    // SMTP diagnostics can contain account details or message content.
    return reply(502, unavailable);
  }
}
