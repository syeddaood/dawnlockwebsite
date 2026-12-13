"use client";

import { useEffect } from "react";

// How long to wait for the home page to arrive when the link was followed
// from another page.
const WAIT_MS = 10_000;

/**
 * Links to a section of the home page (How it locks, FAQ, Join the waitlist
 * and so on, in the nav bar and the footer) are followed without a page
 * load. The page scrolls to the section, but keyboard focus stays on the
 * link. The next Tab then goes to the link after it, and from the last link
 * in the nav bar that throws the page back to the top.
 *
 * A browser following a plain #link carries on from the section. This does
 * the same: focus moves to the section's heading, so the next Tab reaches
 * the first control in the section and a screen reader says where it is.
 *
 * The heading takes focus, not the section, and without scrolling. The
 * router scrolls to the section and then calls focus() on it; if the
 * section could take that focus, the browser would scroll a second time and
 * centre it on screen.
 */
export default function SectionLinkFocus() {
  useEffect(() => {
    let frame = 0;

    const onClick = (event: MouseEvent) => {
      // The router cancels the browser's own handling of the links it
      // follows in place. Any other link (the hero's #waitlist button, the
      // skip link, a click that opens a new tab) is left to the browser.
      if (!event.defaultPrevented || !(event.target instanceof Element)) return;
      const link = event.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.origin !== window.location.origin || link.hash.length < 2) return;

      const id = decodeURIComponent(link.hash.slice(1));
      const pathname = link.pathname;
      const deadline = performance.now() + WAIT_MS;

      cancelAnimationFrame(frame);
      const moveFocus = () => {
        const section = window.location.pathname === pathname ? document.getElementById(id) : null;
        if (!section) {
          // Followed from another page: the section is not there yet.
          if (performance.now() < deadline) frame = requestAnimationFrame(moveFocus);
          return;
        }
        const target = section.querySelector<HTMLElement>("h1, h2, h3, h4, h5, h6") ?? section;
        if (!target.hasAttribute("data-section-focus")) {
          // Focusable only for as long as it holds focus, so it never
          // becomes something a click or the router can focus later.
          target.setAttribute("data-section-focus", "");
          target.setAttribute("tabindex", "-1");
          target.addEventListener(
            "blur",
            () => {
              target.removeAttribute("tabindex");
              target.removeAttribute("data-section-focus");
            },
            { once: true },
          );
        }
        target.focus({ preventScroll: true });
      };
      moveFocus();
    };

    // On window, so this runs after the router's own click handling.
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("click", onClick);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
