"use client";

import { useEffect, useRef } from "react";

const MERMAID_THEME_VARIABLES = {
  background: "#15121D",
  primaryColor: "#1D1927",
  primaryTextColor: "#F7F3ED",
  primaryBorderColor: "#2A2635",
  lineColor: "#C9C2D6",
  secondaryColor: "#15121D",
  tertiaryColor: "#0B0A10",
  textColor: "#F7F3ED",
  fontFamily: "var(--font-sans), system-ui, sans-serif",
};

export default function BlogRichContent({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const diagrams = root.querySelectorAll<HTMLElement>(".blog-diagram");
    if (diagrams.length === 0) return;

    let cancelled = false;

    // Diagrams sit mid-article, so fetch mermaid (~430 KB) only once one
    // gets close to the viewport. The margin leaves time to render before
    // the reader reaches it; readers who never scroll that far skip it.
    const load = () => import("mermaid").then(async ({ default: mermaid }) => {
      if (cancelled) return;
      // mermaid measures text synchronously to size node boxes; rendering
      // before the custom webfont is active would size boxes against the
      // fallback font's (narrower) metrics and clip the real font's text.
      await document.fonts.ready;
      if (cancelled) return;
      mermaid.initialize({
        startOnLoad: false,
        theme: "dark",
        themeVariables: MERMAID_THEME_VARIABLES,
        securityLevel: "strict",
      });

      for (let i = 0; i < diagrams.length; i++) {
        const container = diagrams[i];
        const code = container.querySelector("code")?.textContent ?? "";
        try {
          const { svg } = await mermaid.render(`blog-mermaid-${i}`, code);
          if (cancelled) return;
          const rendered = document.createElement("div");
          rendered.className = "blog-diagram-rendered";
          rendered.innerHTML = svg;
          container.prepend(rendered);
          container.classList.add("is-rendered");
        } catch (error) {
          console.error("Mermaid render failed", error);
        }
      }
    });

    let observer: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect();
            load();
          }
        },
        { rootMargin: "600px 0px" }
      );
      diagrams.forEach((diagram) => observer?.observe(diagram));
    } else {
      load();
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [html]);

  // A wide table scrolls sideways inside .blog-table-wrap on small screens.
  // Keyboard users can only scroll it if the wrapper can take focus (Safari
  // doesn't make scroll containers focusable, and the table has no links),
  // so while a wrapper overflows it becomes a named, focusable region. When
  // the table fits, it gets no extra tab stop.
  useEffect(() => {
    const root = ref.current;
    if (!root || !("ResizeObserver" in window)) return;
    const wraps = root.querySelectorAll<HTMLElement>(".blog-table-wrap");
    if (wraps.length === 0) return;

    const update = (wrap: HTMLElement) => {
      if (wrap.scrollWidth > wrap.clientWidth) {
        wrap.setAttribute("tabindex", "0");
        wrap.setAttribute("role", "region");
        wrap.setAttribute("aria-label", "Table, scrolls sideways");
      } else {
        wrap.removeAttribute("tabindex");
        wrap.removeAttribute("role");
        wrap.removeAttribute("aria-label");
      }
    };

    // Watch the table too: its width can change (e.g. a font swap) without
    // the wrapper resizing.
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const wrap = (entry.target as HTMLElement).closest<HTMLElement>(".blog-table-wrap");
        if (wrap) update(wrap);
      }
    });
    wraps.forEach((wrap) => {
      observer.observe(wrap);
      const table = wrap.querySelector("table");
      if (table) observer.observe(table);
    });
    return () => observer.disconnect();
  }, [html]);

  return <div ref={ref} className="blog-content" dangerouslySetInnerHTML={{ __html: html }} />;
}
