import { FAQS } from "@/lib/content";
import { SITE_URL, ORG_NAME, ORGANIZATION_ENTITY, APP_ID, WEBSITE_ID, toJsonLd } from "@/lib/seo";

// A reference to the Organization node below by its @id, so the site and
// the app each say who is behind them without describing the organization
// a second time.
const ORGANIZATION_REF = { "@id": ORGANIZATION_ENTITY["@id"] };

export default function StructuredData() {
  const data = [
    { "@context": "https://schema.org", ...ORGANIZATION_ENTITY },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: ORG_NAME,
      alternateName: ["Cukkoo app", "Cukkoo alarm"],
      url: SITE_URL,
      publisher: ORGANIZATION_REF,
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "@id": APP_ID,
      name: ORG_NAME,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Android, iOS",
      url: SITE_URL,
      description:
        "Cukkoo is an alarm clock app for heavy sleepers. It locks itself before it rings and won't stop until you complete a real wake-up mission — no snooze, no dismiss.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      publisher: ORGANIZATION_REF,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.a,
        },
      })),
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: toJsonLd(data) }}
    />
  );
}
