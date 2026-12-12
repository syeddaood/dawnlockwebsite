import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllPosts, getPost } from "@/lib/posts";
import { renderBlogBody, extractHeroImage, type HeroImage } from "@/lib/blog-content";
import BlogRichContent from "@/components/BlogRichContent";
import BlogPostStructuredData from "@/components/BlogPostStructuredData";
import RelatedPosts from "@/components/RelatedPosts";

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};

  const url = `https://cukkoo.app/blog/${slug}`;
  const { title, description, date, updated, seoTitle, seoDescription } = post.metadata;
  const heroImage: HeroImage | null = extractHeroImage(post.body);
  // Width and height let social sites lay out the preview card before the
  // image has downloaded.
  const images = heroImage?.src
    ? [{ url: heroImage.src, alt: heroImage.alt, ...heroImage.size }]
    : undefined;

  return {
    title: seoTitle ?? `${title} — Cukkoo Alarm Clock`,
    description: seoDescription ?? description,
    alternates: {
      canonical: url,
      types: { "application/rss+xml": "https://cukkoo.app/blog/feed.xml" },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "Cukkoo",
      type: "article",
      publishedTime: date,
      ...(updated && { modifiedTime: updated }),
      ...(images && { images }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(images && { images }),
    },
  };
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    // Post dates are plain "YYYY-MM-DD" strings, which JS parses as UTC
    // midnight. Format in UTC too, or a build on a machine west of UTC
    // (e.g. `npm run deploy` from a US laptop) renders the previous day.
    timeZone: "UTC",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const html = renderBlogBody(post.body);
  const heroImage = extractHeroImage(post.body);

  return (
    <article className="relative bg-bg pb-24 pt-32 md:pt-40">
      <BlogPostStructuredData
        slug={slug}
        title={post.metadata.title}
        description={post.metadata.description}
        date={post.metadata.date}
        updated={post.metadata.updated}
        imageSrc={heroImage?.src}
      />
      <div className="mx-auto max-w-2xl px-5">
        <p className="text-step--1 font-mono text-muted">
          {/* dateTime gives programs the date in a form they can read. */}
          <time dateTime={post.metadata.date}>{formatDate(post.metadata.date)}</time>
        </p>
        <h1 className="mt-3 font-display text-step-3 font-bold text-ink">
          {post.metadata.title}
        </h1>
        <p className="mt-4 text-step-0 text-ink-dim">{post.metadata.description}</p>

        <div className="mt-10">
          <BlogRichContent html={html} />
        </div>

        <RelatedPosts slug={slug} />
      </div>
    </article>
  );
}
