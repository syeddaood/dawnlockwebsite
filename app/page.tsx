import type { Metadata } from "next";
import Hero from "@/components/Hero";
import ExcusesSection from "@/components/ExcusesSection";
import MechanismSection from "@/components/MechanismSection";
import MissionsGrid from "@/components/MissionsGrid";
import ProgressSection from "@/components/ProgressSection";
import PrivacySection from "@/components/PrivacySection";
import HowItWorks from "@/components/HowItWorks";
import FAQSection from "@/components/FAQSection";
import WaitlistSection from "@/components/WaitlistSection";
import StructuredData from "@/components/StructuredData";

// The home canonical lives here, not in the root layout, so 404s and any
// page without its own canonical don't point search engines at the home page.
export const metadata: Metadata = {
  alternates: {
    canonical: "https://cukkoo.app",
    // Lets feed readers and browsers find the blog's RSS feed from here.
    types: { "application/rss+xml": "https://cukkoo.app/blog/feed.xml" },
  },
};

export default function Home() {
  return (
    <>
      <StructuredData />
      <Hero />
      <ExcusesSection />
      <MechanismSection />
      <MissionsGrid />
      <ProgressSection />
      <PrivacySection />
      <HowItWorks />
      <FAQSection />
      <WaitlistSection />
    </>
  );
}
