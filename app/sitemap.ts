import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { PRIVACY_LAST_UPDATED } from "@/lib/privacy";

const SITE_URL = "https://cukkoo.app";

const HOME_APP_SHOTS = [
  "alarms-dismiss",
  "ring-now",
  "math-mission",
  "streaks",
  "garden",
  "report",
  "settings",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts(); // newest first
  return [
    {
      url: SITE_URL,
      // Last significant change: the six app screenshots got alt text
      // that says what each one shows, live on 2026-12-12 (after the FAQ
      // copy on 11-23, the footer Privacy link on 11-24, the Organization
      // logo in structured data on 12-04, the meta description on 12-05
      // and the linked site, app and organization entries in the
      // structured data on 12-10).
      lastModified: "2026-12-12",
      changeFrequency: "weekly",
      priority: 1,
      images: HOME_APP_SHOTS.map((shot) => `${SITE_URL}/app-shots/${shot}.png`),
    },
    {
      url: `${SITE_URL}/features`,
      // The mission screenshots were replaced by live animated demos on
      // 2026-11-23, so the page has no images to list. Last significant
      // change: the meta description was rewritten to say so, live on
      // 2026-12-12 (after the page's structured data was added on 12-06
      // and tied to the site's own entry on 12-11).
      lastModified: "2026-12-12",
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/blog`,
      // The index changes whenever a post is published.
      lastModified: posts[0]?.date ?? "2026-11-19",
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/privacy`,
      // The same day the page shows as "Last updated".
      lastModified: PRIVACY_LAST_UPDATED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.updated ?? post.date,
      changeFrequency: "monthly" as const,
      priority: 0.5,
      ...(post.imageSrcs.length > 0 && {
        images: post.imageSrcs.map((src) => `${SITE_URL}${src}`),
      }),
    })),
  ];
}
