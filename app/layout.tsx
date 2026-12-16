import type { Metadata, Viewport } from "next";
import { display, sans, mono } from "@/lib/fonts";
import ScrollProgress from "@/components/ScrollProgress";
import Nav from "@/components/Nav";
import SectionLinkFocus from "@/components/SectionLinkFocus";
import Footer from "@/components/Footer";
import "./globals.css";

const TITLE = "Cukkoo Alarm Clock: No-Snooze App for Heavy Sleepers";
const DESCRIPTION =
  "Cukkoo is the alarm clock that locks itself and won't stop ringing until you complete a real wake-up mission. No snooze, no excuses. Coming to iOS and Android.";

export const metadata: Metadata = {
  metadataBase: new URL("https://cukkoo.app"),
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "alarm clock app for heavy sleepers",
    "alarm app no snooze",
    "math alarm clock app",
    "alarm clock app that forces you to wake up",
    "wake up mission alarm app",
    "commitment device alarm app",
    "alarm app that can't be turned off",
    "alarm clock with challenges to turn off",
    "alarm clock app for android",
    "alarm clock app for iphone",
    "best alarm clock app for android",
    "best alarm clock app for iphone",
    "Alarmy alternative",
    "shake to stop alarm app",
    "reliable alarm app android",
    "reliable alarm app ios",
    "alarm app that forces you out of bed",
    "alarm app with puzzles",
  ],
  robots: {
    index: true,
    follow: true,
    // Lets Google show the share image at full width in results and in
    // Discover, not only as a small thumbnail. Every page's share image
    // is at least 1200px wide.
    "max-image-preview": "large",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://cukkoo.app",
    siteName: "Cukkoo",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

// Matches the "accent" color in tailwind.config.ts and manifest.ts's
// theme_color, so mobile browser chrome (e.g. Chrome's address bar) tints
// to match the brand instead of defaulting to white.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#E8742F",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}[data-nojs-open]{max-height:none!important;opacity:1!important}`}</style>
        </noscript>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ScrollProgress />
        <Nav />
        <SectionLinkFocus />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
