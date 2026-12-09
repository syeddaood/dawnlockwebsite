import { POSTS } from "@/lib/posts";

export const dynamic = "force-static";

const SITE_URL = "https://cukkoo.app";

// Served at /llms.txt (https://llmstxt.org): a plain-text summary of the site
// for AI assistants. The intro and "Site" section are fixed text. The post
// list is built from POSTS, so a new post can't be left out of it.
const INTRO = `# Cukkoo

> Cukkoo is an alarm clock app for iOS and Android, built for heavy sleepers who can turn off a normal alarm without ever waking up. Instead of a snooze or dismiss button, each alarm can be locked hours in advance (Goal Lock) and only turns off once you complete a real wake-up mission.

Cukkoo is currently pre-launch; visitors can join a waitlist for early access. Wake-up missions include math problems, typing or speaking a phrase, a memory game, shaking the phone, a short exercise set, holding the phone steady (balance), and photographing a specific real-world object. Camera and microphone data used to verify a mission is processed entirely on-device and is never uploaded, logged, or seen by analytics. Alarms are engineered to keep ringing through Doze mode, aggressive battery optimization, Do Not Disturb, and a force-closed app.

## Site

- [Homepage](https://cukkoo.app/): Product overview, how Goal Lock works, mission types, FAQ, and the early-access waitlist.
- [Features](https://cukkoo.app/features): Live, animated demos of all eight wake-up missions (math, typing, voice, memory, shake, exercise, balance, photo).
- [Blog](https://cukkoo.app/blog): Articles on sleep science, waking up, and alarm habits.
- [Privacy Policy](https://cukkoo.app/privacy): What data Cukkoo collects (a waitlist email) and what it explicitly does not (no analytics, cookies, or uploaded camera/mic data).`;

export function GET() {
  const posts = Object.entries(POSTS).map(
    ([slug, { metadata }]) =>
      `- [${metadata.title}](${SITE_URL}/blog/${slug}): ${metadata.description}`
  );
  const text = `${INTRO}\n\n## Blog posts\n\n${posts.join("\n")}\n`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
