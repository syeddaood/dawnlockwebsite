import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Cloudflare serves its own endpoints under /cdn-cgi/ on this domain,
      // and adds a script from there to every live page. They are not site
      // content, and Cloudflare's guidance is to keep crawlers out of them:
      // https://developers.cloudflare.com/fundamentals/reference/cdn-cgi-endpoint/
      disallow: "/cdn-cgi/",
    },
    sitemap: "https://cukkoo.app/sitemap.xml",
  };
}
