import type { Metadata } from "next";
import MissionShowcase from "@/components/MissionShowcase";

const TITLE = "Cukkoo Alarm Clock — Wake-Up Missions";
const DESCRIPTION =
  "See all eight Cukkoo wake-up missions — math, typing, voice, memory, shake, exercise, balance, and photo — with real screenshots from the app.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://cukkoo.app/features",
    types: { "application/rss+xml": "https://cukkoo.app/blog/feed.xml" },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://cukkoo.app/features",
    siteName: "Cukkoo",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Cukkoo logo with the tagline: Solve it. Play it. Beat it. Get up!",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: "/opengraph-image",
        alt: "Cukkoo logo with the tagline: Solve it. Play it. Beat it. Get up!",
      },
    ],
  },
};

export default function FeaturesPage() {
  return <MissionShowcase />;
}
