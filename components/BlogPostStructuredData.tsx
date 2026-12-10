import { SITE_URL, ORGANIZATION_ENTITY, LOGO_URL, BLOG_ID, toJsonLd } from "@/lib/seo";

type Props = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  imageSrc?: string;
};

export default function BlogPostStructuredData({
  slug,
  title,
  description,
  date,
  updated,
  imageSrc,
}: Props) {
  const url = `${SITE_URL}/blog/${slug}`;

  const data = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: date,
    dateModified: updated ?? date,
    author: ORGANIZATION_ENTITY,
    publisher: ORGANIZATION_ENTITY,
    image: imageSrc ? `${SITE_URL}${imageSrc}` : LOGO_URL,
    mainEntityOfPage: url,
    url,
    // Points at the Blog entry on /blog, so the post is tied to the blog
    // it belongs to.
    isPartOf: { "@type": "Blog", "@id": BLOG_ID },
  };

  // Home > Blog > post, matching the URL path, so search results can show
  // the trail instead of the raw URL.
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 3, name: title, item: url },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(data) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbs) }}
      />
    </>
  );
}
