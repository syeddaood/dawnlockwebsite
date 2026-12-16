import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/posts";
import { contentSrcset } from "@/lib/blog-content";
import Reveal from "@/components/Reveal";
import BlogIndexStructuredData from "@/components/BlogIndexStructuredData";
import { MOTION, staggerDelay } from "@/lib/motion";
import { FEED_ALTERNATES } from "@/lib/seo";

export const dynamic = "force-static";

const TITLE = "Cukkoo Alarm Clock — Blog";
const DESCRIPTION =
  "Notes on wake-up habits, alarm design, and why most alarm clocks fail to get people out of bed, plus what sleep research says about waking up well.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "https://cukkoo.app/blog",
    types: FEED_ALTERNATES,
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://cukkoo.app/blog",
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

export default function BlogIndexPage() {
  const posts = getAllPosts();

  return (
    <section className="relative bg-bg pb-24 pt-32 md:pt-40">
      <BlogIndexStructuredData
        name={TITLE}
        description={DESCRIPTION}
        posts={posts.map((post) => ({
          slug: post.slug,
          title: post.title,
          description: post.description,
          date: post.date,
          updated: post.updated,
          imageSrc: post.heroImage?.src,
        }))}
      />
      <div className="mx-auto max-w-6xl px-5">
        <div className="max-w-2xl">
          <p className="text-step--1 font-semibold uppercase tracking-[0.18em] text-accent">
            The blog
          </p>
          <h1 className="mt-3 font-display text-step-3 font-bold text-ink">
            Cukkoo alarm clock: notes on waking up.
          </h1>
        </div>

        <div className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <Reveal
              key={post.slug}
              direction="down"
              distance={MOTION.slide}
              duration={MOTION.durationNormal}
              ease={MOTION.easeStandard}
              delay={staggerDelay(i, MOTION.staggerShot, MOTION.staggerSection)}
            >
              {/* Named by the title alone; otherwise screen readers announce
                  the image alt, date, title and description as one link. */}
              <Link
                href={`/blog/${post.slug}`}
                aria-labelledby={`post-card-${post.slug}`}
                className="flex h-full flex-col overflow-hidden rounded-l border border-border bg-surface transition hover:border-white/30"
              >
                {post.heroImage?.src ? (
                  <div className="relative aspect-[3/2] w-full overflow-hidden border-b border-border">
                    {/* A plain <img>, not next/image: the host does not
                        resize images, so next/image sent the full-size
                        original to every card. This srcset points at the
                        pre-sized copies the post pages already use. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.heroImage.src}
                      srcSet={
                        contentSrcset(
                          post.heroImage.src,
                          post.heroImage.size?.width ?? 1280,
                        ) ?? undefined
                      }
                      sizes="(min-width: 1024px) 368px, (min-width: 640px) 50vw, 100vw"
                      alt={post.heroImage.alt}
                      // The first row is on screen when the page opens (three
                      // cards on desktop, one on a phone), so those images
                      // load straight away; the rest wait until scrolled to.
                      loading={i < 3 ? "eager" : "lazy"}
                      fetchPriority={i === 0 ? "high" : undefined}
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover text-transparent"
                    />
                  </div>
                ) : (
                  post.heroImage && (
                    <div className="flex aspect-[3/2] flex-col items-center justify-center gap-1 border-b border-dashed border-border bg-bg/40 px-6 text-center">
                      <p className="text-step--1 font-semibold uppercase tracking-[0.14em] text-muted">
                        Image placeholder
                      </p>
                      <p className="line-clamp-2 text-step--1 text-ink-dim">
                        {post.heroImage.alt}
                      </p>
                    </div>
                  )
                )}
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-step--1 font-mono text-muted">
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                  </p>
                  <h2
                    id={`post-card-${post.slug}`}
                    className="mt-2 line-clamp-2 font-display text-step-1 font-bold text-ink"
                  >
                    {post.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-step--1 text-ink-dim">
                    {post.description}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
