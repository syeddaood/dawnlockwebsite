import Link from "next/link";
import { getRelatedPosts } from "@/lib/posts";

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    // "YYYY-MM-DD" parses as UTC midnight; format in UTC so builds west of
    // UTC don't render the previous day.
    timeZone: "UTC",
  });
}

export default function RelatedPosts({ slug }: { slug: string }) {
  const posts = getRelatedPosts(slug);
  if (posts.length === 0) return null;

  return (
    <nav aria-labelledby="related-posts-heading" className="mt-16 border-t border-border pt-10">
      <h2 id="related-posts-heading" className="font-display text-step-2 font-bold text-ink">
        Related posts
      </h2>
      <ul className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-2">
        {posts.map((post) => (
          <li key={post.slug}>
            {/* Named by the title alone, not date + title + description. */}
            <Link
              href={`/blog/${post.slug}`}
              aria-labelledby={`related-${post.slug}`}
              className="flex h-full flex-col rounded-l border border-border bg-surface p-6 transition hover:border-white/30"
            >
              <p className="text-step--1 font-mono text-muted">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
              </p>
              <h3 id={`related-${post.slug}`} className="mt-2 font-display text-step-1 font-bold text-ink">
                {post.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-step--1 text-ink-dim">{post.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
