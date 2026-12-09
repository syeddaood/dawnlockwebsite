import { getAllPosts } from "@/lib/posts";

export const dynamic = "force-static";

const SITE_URL = "https://cukkoo.app";
const FEED_URL = `${SITE_URL}/blog/feed.xml`;

// Same text as the /blog page's title and meta description.
const TITLE = "Cukkoo Alarm Clock — Blog";
const DESCRIPTION =
  "Notes on wake-up habits, alarm design, and why most alarm clocks fail to get people out of bed, plus what sleep research says about waking up well.";

const escapeXml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

// Post dates are plain "YYYY-MM-DD" strings, which JS parses as UTC midnight.
const rfc822 = (date: string) => new Date(date).toUTCString();

// RSS 2.0 feed of the blog, linked from /blog and every post with
// <link rel="alternate">. Feed readers and search engines use it to find new
// posts. Built from the post list, newest first.
export function GET() {
  const posts = getAllPosts();
  const lastChanged = posts
    .map((post) => post.updated ?? post.date)
    .sort()
    .at(-1);

  const items = posts
    .map((post) => {
      const url = `${SITE_URL}/blog/${post.slug}`;
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${rfc822(post.date)}</pubDate>
      <description>${escapeXml(post.description)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(TITLE)}</title>
    <link>${SITE_URL}/blog</link>
    <description>${escapeXml(DESCRIPTION)}</description>
    <language>en</language>
    <atom:link href="${FEED_URL}" rel="self" type="application/rss+xml" />
${lastChanged ? `    <lastBuildDate>${rfc822(lastChanged)}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
