import { SITE_URL, ORGANIZATION_ENTITY, BLOG_ID, WEBSITE_ID, toJsonLd } from "@/lib/seo";

type Props = {
  name: string;
  description: string;
  posts: { slug: string; title: string; description: string; date: string; updated?: string; imageSrc?: string }[];
};

// Blog node for /blog, listing the same posts the index shows. Each post
// page carries its own full BlogPosting; these are the summary entries.
export default function BlogIndexStructuredData({ name, description, posts }: Props) {
  const url = `${SITE_URL}/blog`;

  const data = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": BLOG_ID,
    name,
    description,
    url,
    // The blog is a section of the site described on the home page.
    isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID },
    publisher: ORGANIZATION_ENTITY,
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      // Same as the post page's own BlogPosting.
      dateModified: post.updated ?? post.date,
      url: `${SITE_URL}/blog/${post.slug}`,
      ...(post.imageSrc && { image: `${SITE_URL}${post.imageSrc}` }),
    })),
  };

  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(data) }} />
  );
}
