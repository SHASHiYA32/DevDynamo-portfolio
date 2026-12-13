import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Where messages go, and who they appear to come from. Set these in .env.local (and in Vercel's Environment Variables).
//   RESEND_API_KEY      required. Create one at resend.com
//   CONTACT_TO_EMAIL    optional. Defaults to devdynamoltd@gmail.com
//   CONTACT_FROM_EMAIL  optional. Defaults to Resend's test sender.
const TO = process.env.CONTACT_TO_EMAIL || "devdynamoltd@gmail.com";
const FROM = process.env.CONTACT_FROM_EMAIL || "DevDynamo Website <onboarding@resend.dev>";

// Best-effort rate limit (per server instance): 5 messages per IP per 10 minutes.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const clean = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Hidden "website" field: real people leave it empty, bots fill it in.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 100).replace(/[\r\n]+/g, " ");
  const email = clean(body.email, 200);
  const message = clean(body.message, 5000);

  if (!name || !message) {
    return NextResponse.json({ error: "Please fill in your name and message." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) {
    return NextResponse.json({ error: "Too many messages. Please try again in a few minutes." }, { status: 429 });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "Sending isn't set up yet." }, { status: 503 });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: [TO],
      reply_to: email,
      subject: `New message from ${name} (DevDynamo website)`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    }),
  });

  if (!res.ok) {
    return NextResponse.json({ error: "We couldn't send your message." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
