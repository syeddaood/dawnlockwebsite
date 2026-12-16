import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// The longest address mail can be sent to (RFC 5321 allows a 256-byte path,
// which includes the two angle brackets around the address). Storage
// refuses a key over 512 bytes, and without this check that reaches the
// visitor as a bare server error. A longer address gets the same answer as
// any other address that is not valid. Counted in bytes because both
// limits are.
const MAX_EMAIL_BYTES = 254;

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

  if (!EMAIL_RE.test(email) || new TextEncoder().encode(email).length > MAX_EMAIL_BYTES) {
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
