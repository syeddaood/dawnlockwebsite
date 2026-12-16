export const SITE_URL = "https://cukkoo.app";
export const ORG_NAME = "Cukkoo";
export const LOGO_URL = `${SITE_URL}/icons/icon-512.png`;
// Stable @id for the app's SoftwareApplication node, so other pages can
// refer to the same entity instead of describing a second app.
export const APP_ID = `${SITE_URL}/#app`;
// Stable @id for the WebSite node on the home page.
export const WEBSITE_ID = `${SITE_URL}/#website`;
// Stable @id for the Blog node on /blog, so each post can say it belongs
// to that blog.
export const BLOG_ID = `${SITE_URL}/blog#blog`;

// The blog's RSS feed, as every page's <link rel="alternate">. The title is
// what a browser or feed reader shows when it offers the feed to subscribe
// to; without one it has only the address to show. Same name as the feed's
// own <title> and the /blog page.
export const FEED_ALTERNATES = {
  "application/rss+xml": [
    { url: `${SITE_URL}/blog/feed.xml`, title: "Cukkoo Alarm Clock — Blog" },
  ],
};

// TODO: add real social profile URLs once they exist, e.g.
// ["https://twitter.com/cukkooapp", "https://instagram.com/cukkooapp"]
// then spread them into ORGANIZATION_JSON_LD as `sameAs`.
export const SAME_AS: string[] = [];

// No "@context" here — this object is reused both as a standalone top-level
// JSON-LD node (where callers add "@context") and nested inside other nodes
// (author/publisher), where a repeated "@context" would be redundant.
export const ORGANIZATION_ENTITY = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: ORG_NAME,
  url: SITE_URL,
  // Google's structured data guidelines require publisher/author logo to be
  // an ImageObject, not a bare URL string — a plain string passes schema.org's
  // own looser validation but fails Google's Article/Organization rich-result
  // checks. See https://developers.google.com/search/docs/appearance/structured-data/article
  logo: {
    "@type": "ImageObject",
    url: LOGO_URL,
  },
  ...(SAME_AS.length > 0 && { sameAs: SAME_AS }),
};

/**
 * JSON.stringify with "<" escaped, so a closing </script> (or an HTML tag)
 * embedded in any string value can't break out of the ld+json script tag.
 */
export function toJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
