import { marked } from "marked";

type Block =
  | { type: "markdown"; content: string }
  | { type: "hero_image"; description: string; alt: string; src?: string; size?: ImageSize }
  | { type: "image"; description: string; alt: string; src?: string; size?: ImageSize }
  | { type: "tldr"; text: string }
  | { type: "tip"; text: string }
  | { type: "quote"; text: string }
  | { type: "mermaid"; code: string }
  | { type: "chart"; spec: ChartSpec };

type ChartSpec = {
  type: "bar";
  title: string;
  labels: string[];
  values: number[];
};

// size is set whenever src is: the declared size, or the 1280x720 default.
export type HeroImage = { description: string; alt: string; src?: string; size?: ImageSize };

type ImageSize = { width: number; height: number };

// Most post images are 1280x720. One that isn't declares its real size, so it
// is shown whole instead of being cropped to 16:9 by .blog-image img.
const DEFAULT_IMAGE_SIZE: ImageSize = { width: 1280, height: 720 };

// src is optional: "[HERO_IMAGE: desc | alt: text]" renders a placeholder,
// "[HERO_IMAGE: desc | alt: text | src: /path.jpg]" renders the real image,
// and "... | src: /path.png | size: 1200x630]" gives its pixel size.
const HERO_IMAGE_RE = /^\[HERO_IMAGE:\s*(.+?)\s*\|\s*alt:\s*(.+?)(?:\s*\|\s*src:\s*(.+?))?(?:\s*\|\s*size:\s*(\d+)x(\d+))?\]$/;
const IMAGE_RE = /^\[IMAGE:\s*(.+?)\s*\|\s*alt:\s*(.+?)(?:\s*\|\s*src:\s*(.+?))?(?:\s*\|\s*size:\s*(\d+)x(\d+))?\]$/;

function parseSize(width?: string, height?: string): ImageSize | undefined {
  return width && height ? { width: Number(width), height: Number(height) } : undefined;
}
const TLDR_RE = /^\[TLDR:\s*(.+?)\]$/;
const TIP_RE = /^\[TIP:\s*(.+?)\]$/;
const QUOTE_RE = /^\[QUOTE:\s*(.+?)\]$/;
const CHART_RE = /^\[CHART:\s*(\{.*\})\]$/;

function parseBlocks(body: string): Block[] {
  const lines = body.split("\n");
  const blocks: Block[] = [];
  let buffer: string[] = [];

  const flush = () => {
    if (buffer.length) {
      blocks.push({ type: "markdown", content: buffer.join("\n") });
      buffer = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    const hero = line.match(HERO_IMAGE_RE);
    if (hero) {
      flush();
      blocks.push({ type: "hero_image", description: hero[1], alt: hero[2], src: hero[3], size: parseSize(hero[4], hero[5]) });
      continue;
    }

    const image = line.match(IMAGE_RE);
    if (image) {
      flush();
      blocks.push({ type: "image", description: image[1], alt: image[2], src: image[3], size: parseSize(image[4], image[5]) });
      continue;
    }

    const tldr = line.match(TLDR_RE);
    if (tldr) {
      flush();
      blocks.push({ type: "tldr", text: tldr[1] });
      continue;
    }

    const tip = line.match(TIP_RE);
    if (tip) {
      flush();
      blocks.push({ type: "tip", text: tip[1] });
      continue;
    }

    const quote = line.match(QUOTE_RE);
    if (quote) {
      flush();
      blocks.push({ type: "quote", text: quote[1] });
      continue;
    }

    const chart = line.match(CHART_RE);
    if (chart) {
      flush();
      try {
        blocks.push({ type: "chart", spec: JSON.parse(chart[1]) });
      } catch {
        buffer.push(lines[i]);
      }
      continue;
    }

    if (line === "```mermaid") {
      flush();
      const code: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== "```") {
        code.push(lines[i]);
        i++;
      }
      blocks.push({ type: "mermaid", code: code.join("\n") });
      continue;
    }

    buffer.push(lines[i]);
  }
  flush();

  return blocks;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// The article column never exceeds 632px (max-w-2xl minus px-5 padding), on
// any viewport, so a content image's full 1280w original is only ever
// needed for a ~2x-DPR desktop screen. Offering smaller candidates lets the
// browser skip downloading the full-size file on phones and most laptops.
// Applies to every content image (hero and inline alike) — they all sit in
// the same max-w-2xl column.
const IMAGE_SIZES = "(min-width: 672px) 632px, calc(100vw - 40px)";

export function contentSrcset(src: string, width: number): string | null {
  const match = src.match(/^(.*)(\.\w+)$/);
  if (!match) return null;
  const [, stem, ext] = match;
  // 750w fills the gap between 640w and 960w: on common mobile emulation
  // (~372px CSS-wide image box at ~1.75x DPR) the required resource width
  // lands around 650px — just over 640w — so without a middle tier the
  // browser has to jump straight to 960w, downloading ~2x more than needed.
  const candidates = [640, 750, 960]
    .map((w) => `${stem}-${w}w${ext} ${w}w`)
    .concat([`${src} ${width}w`]);
  return candidates.join(", ");
}

function renderImageBlock(
  { description, alt, src, size = DEFAULT_IMAGE_SIZE }: { description: string; alt: string; src?: string; size?: ImageSize },
  isHero: boolean,
): string {
  if (src) {
    const srcset = contentSrcset(src, size.width);
    const responsiveAttrs = srcset ? ` srcset="${escapeHtml(srcset)}" sizes="${escapeHtml(IMAGE_SIZES)}"` : "";
    // The stylesheet crops images to 16:9; one of another shape keeps its own.
    const shapeAttr =
      size.width * 9 === size.height * 16 ? "" : ` style="aspect-ratio: ${size.width} / ${size.height}"`;
    return `<figure class="blog-image${isHero ? " blog-image-hero" : ""}">
  <img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" width="${size.width}" height="${size.height}" loading="${isHero ? "eager" : "lazy"}"${isHero ? ' fetchpriority="high"' : ""}${responsiveAttrs}${shapeAttr} />
</figure>`;
  }
  return `<figure class="blog-image-placeholder${isHero ? " blog-image-placeholder-hero" : ""}">
  <p class="blog-image-placeholder-label">${isHero ? "Hero image" : "Image"} placeholder</p>
  <p class="blog-image-placeholder-desc">${escapeHtml(description)}</p>
  <figcaption class="blog-image-placeholder-alt">Alt: ${escapeHtml(alt)}</figcaption>
</figure>`;
}

// A diagram's text alternative comes from mermaid's own accTitle/accDescr
// lines. They're taken out of the code (so the drawing and the no-JS
// fallback look the same) and become the container's label: with role="img",
// screen readers hear that one description instead of the raw mermaid code
// before render or a flat list of box labels after it.
function renderMermaid(source: string): string {
  const label: string[] = [];
  const code = source
    .split("\n")
    .filter((line) => {
      const acc = line.match(/^\s*acc(?:Title|Descr):\s*(.+)$/);
      if (acc) label.push(acc[1].trim());
      return !acc;
    })
    .join("\n");
  const a11y = label.length
    ? ` role="img" aria-label="${escapeHtml(label.join(" "))}"`
    : "";
  return `<div class="blog-diagram"${a11y}>
  <pre class="blog-diagram-fallback"><code>${escapeHtml(code)}</code></pre>
</div>`;
}

function renderBarChart(spec: ChartSpec): string {
  const { title, labels, values } = spec;
  const max = Math.max(...values, 0);

  const longestLabelLength = Math.max(...labels.map((label) => label.length), 0);
  const slot = Math.max(56, longestLabelLength * 6.5 + 8);
  const barWidth = 24;
  const padding = 16;
  const plotTop = 28;
  const plotBottom = 170;
  const labelY = plotBottom + 22;
  const width = labels.length * slot + padding * 2;
  const height = labelY + 16;

  const bars = labels
    .map((label, i) => {
      const value = values[i] ?? 0;
      const barHeight = max > 0 ? (value / max) * (plotBottom - plotTop) : 0;
      const barTop = plotBottom - barHeight;
      const barX = padding + i * slot + (slot - barWidth) / 2;
      const squareOverlayHeight = Math.min(4, barHeight);
      return `<g>
    <rect class="blog-chart-bar" x="${barX}" y="${barTop}" width="${barWidth}" height="${barHeight}" rx="4" ry="4">
      <title>${escapeHtml(label)}: ${value}</title>
    </rect>
    <rect class="blog-chart-bar" x="${barX}" y="${plotBottom - squareOverlayHeight}" width="${barWidth}" height="${squareOverlayHeight}" />
    <text class="blog-chart-value" x="${barX + barWidth / 2}" y="${barTop - 8}" text-anchor="middle">${value}</text>
    <text class="blog-chart-label" x="${barX + barWidth / 2}" y="${labelY}" text-anchor="middle">${escapeHtml(label)}</text>
  </g>`;
    })
    .join("\n");

  const tableRows = labels
    .map((label, i) => `<tr><th scope="row">${escapeHtml(label)}</th><td>${values[i] ?? 0}</td></tr>`)
    .join("\n");

  return `<figure class="blog-chart">
  <p class="blog-chart-title">${escapeHtml(title)}</p>
  <svg class="blog-chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(title)}">
    <line class="blog-chart-axis" x1="${padding}" y1="${plotBottom}" x2="${width - padding}" y2="${plotBottom}" />
    ${bars}
  </svg>
  <div class="blog-chart-table">
  <table>
    <caption>${escapeHtml(title)}</caption>
    <thead><tr><th scope="col">Label</th><th scope="col">Value</th></tr></thead>
    <tbody>
    ${tableRows}
    </tbody>
  </table>
  </div>
</figure>`;
}

function addTableRowHeaders(html: string): string {
  // marked only marks the top row as <th> (column headers); screen readers
  // also need the first cell of each body row associated as a row header.
  return html.replace(/<tbody>([\s\S]*?)<\/tbody>/g, (_match, body: string) => {
    const withRowHeaders = body.replace(/<tr>([\s\S]*?)<\/tr>/g, (_rowMatch, row: string) => {
      const row2 = row.replace(/<td>([\s\S]*?)<\/td>/, (_cellMatch, cell: string) => {
        return `<th scope="row">${cell}</th>`;
      });
      return `<tr>${row2}</tr>`;
    });
    return `<tbody>${withRowHeaders}</tbody>`;
  });
}

function fillEmptyCornerCells(html: string): string {
  // An empty top-left cell (a table whose first column holds row labels) is
  // a header with no text; screen readers announce it as a blank header.
  // It labels nothing, so it should be a plain <td>.
  return html.replace(/<thead>([\s\S]*?)<\/thead>/g, (_match, head: string) => {
    return `<thead>${head.replace(/<th(\s[^>]*)?>\s*<\/th>/g, "<td$1></td>")}</thead>`;
  });
}

function renderBlock(block: Block): string {
  switch (block.type) {
    case "markdown": {
      const html = marked.parse(block.content, { async: false }) as string;
      // A wide table (e.g. a feature-comparison table) would otherwise force
      // the whole page to scroll horizontally on narrow viewports.
      return addTableRowHeaders(fillEmptyCornerCells(html))
        .replace(/<table>/g, '<div class="blog-table-wrap"><table>')
        .replace(/<\/table>/g, "</table></div>");
    }
    case "hero_image":
      return renderImageBlock(block, true);
    case "image":
      return renderImageBlock(block, false);
    case "tldr":
      return `<div class="blog-callout blog-callout-tldr"><p class="blog-callout-label">TL;DR</p><p>${marked.parseInline(block.text, { async: false })}</p></div>`;
    case "tip":
      return `<div class="blog-callout blog-callout-tip"><p class="blog-callout-label">Tip</p><p>${marked.parseInline(block.text, { async: false })}</p></div>`;
    case "quote":
      return `<blockquote class="blog-pullquote">${marked.parseInline(block.text, { async: false })}</blockquote>`;
    case "mermaid":
      return renderMermaid(block.code);
    case "chart":
      return renderBarChart(block.spec);
  }
}

export function renderBlogBody(body: string): string {
  return parseBlocks(body).map(renderBlock).join("\n");
}

export function extractHeroImage(body: string): HeroImage | null {
  for (const line of body.split("\n")) {
    const match = line.trim().match(HERO_IMAGE_RE);
    if (match) {
      const src = match[3];
      const size = src ? parseSize(match[4], match[5]) ?? DEFAULT_IMAGE_SIZE : undefined;
      return { description: match[1], alt: match[2], src, size };
    }
  }
  return null;
}

export function extractImageSrcs(body: string): string[] {
  const srcs: string[] = [];
  for (const rawLine of body.split("\n")) {
    const line = rawLine.trim();
    const match = line.match(HERO_IMAGE_RE) ?? line.match(IMAGE_RE);
    if (match?.[3]) srcs.push(match[3]);
  }
  return srcs;
}
