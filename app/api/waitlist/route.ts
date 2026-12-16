import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email =
    typeof body === "object" && body !== null && "email" in body
      ? String((body as { email: unknown }).email).trim().toLowerCase()
      : "";

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const { env } = getCloudflareContext();
  // Someone who signs up a second time keeps their first entry. Writing
  // again would replace the time they joined with today's, which moves
  // them to the back of a list ordered by join time. The answer is the
  // same either way, so it does not reveal whether an address is listed.
  const existing = await env.WAITLIST_KV.get(email);
  if (existing === null) {
    await env.WAITLIST_KV.put(email, JSON.stringify({ email, joinedAt: new Date().toISOString() }));
  }

  return NextResponse.json({ ok: true });
}
