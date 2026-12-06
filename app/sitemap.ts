import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";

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

const FEATURES_APP_SHOTS = [
  "math-mission",
  "typing-mission",
  "voice-mission",
  "memory-mission",
  "shake-mission",
  "exercise-mission",
  "balance-mission",
  "object-hunt-mission",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts(); // newest first
  return [
    {
      url: SITE_URL,
      lastModified: "2026-11-19",
      changeFrequency: "weekly",
      priority: 1,
      images: HOME_APP_SHOTS.map((shot) => `${SITE_URL}/app-shots/${shot}.png`),
    },
    {
      url: `${SITE_URL}/features`,
      lastModified: "2026-11-19",
      changeFrequency: "weekly",
      priority: 0.8,
      images: FEATURES_APP_SHOTS.map((shot) => `${SITE_URL}/app-shots/${shot}.png`),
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
      lastModified: "2026-11-24",
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.date,
      changeFrequency: "monthly" as const,
      priority: 0.5,
      ...(post.imageSrcs.length > 0 && {
        images: post.imageSrcs.map((src) => `${SITE_URL}${src}`),
      }),
    })),
  ];
}
