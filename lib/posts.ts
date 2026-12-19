import * as whyYourAlarmFails from "@/content/blog/why-your-alarm-fails";
import * as wakeUpEarlyWithoutFeelingGroggy from "@/content/blog/wake-up-early-without-feeling-groggy";
import * as whyYouKeepHittingSnooze from "@/content/blog/why-you-keep-hitting-snooze";
import * as scienceOfSleepCycles from "@/content/blog/science-of-sleep-cycles";
import * as howMuchSleepYouNeedByAge from "@/content/blog/how-much-sleep-you-need-by-age";
import * as whatIsSleepInertia from "@/content/blog/what-is-sleep-inertia";
import * as is5amWakeupWorthIt from "@/content/blog/is-5am-wakeup-worth-it";
import * as cukkooVsAlarmyWayk from "@/content/blog/cukkoo-vs-alarmy-wayk";
import * as wakeUpBuddy from "@/content/blog/wake-up-buddy";
import * as howLongShouldAPowerNapBe from "@/content/blog/how-long-should-a-power-nap-be";
import * as howLongToBuildAWakeUpHabit from "@/content/blog/how-long-to-build-a-wake-up-habit";
import * as whyYouSleepThroughYourAlarm from "@/content/blog/why-you-sleep-through-your-alarm";
import * as alcoholAndWakingUp from "@/content/blog/alcohol-and-waking-up";
import * as nightOwlWakeUpEarlier from "@/content/blog/night-owl-wake-up-earlier";
import { extractHeroImage, extractImageSrcs, type HeroImage } from "@/lib/blog-content";

export type PostMeta = {
  title: string;
  description: string;
  date: string;
  // Date the article itself last changed (body text or in-body links), if
  // after `date`. Used for the sitemap lastmod, BlogPosting dateModified and
  // article:modified_time. Not for meta-only, image or "Related posts"
  // changes. The visible date stays the publish date.
  updated?: string;
  // Optional search-only overrides. `title` is the visible H1 and
  // `description` the visible lede and blog-card text. When those are too
  // long for search results (~60 chars for <title>, ~160 for the meta
  // description), these replace them in the <title> tag and the meta
  // description only. seoTitle is the complete <title>, suffix included.
  seoTitle?: string;
  seoDescription?: string;
};

export type PostModule = {
  metadata: PostMeta;
  body: string;
};

export const POSTS: Record<string, PostModule> = {
  "why-your-alarm-fails": whyYourAlarmFails,
  "wake-up-early-without-feeling-groggy": wakeUpEarlyWithoutFeelingGroggy,
  "why-you-keep-hitting-snooze": whyYouKeepHittingSnooze,
  "science-of-sleep-cycles": scienceOfSleepCycles,
  "how-much-sleep-you-need-by-age": howMuchSleepYouNeedByAge,
  "what-is-sleep-inertia": whatIsSleepInertia,
  "is-5am-wakeup-worth-it": is5amWakeupWorthIt,
  "cukkoo-vs-alarmy-wayk": cukkooVsAlarmyWayk,
  "wake-up-buddy": wakeUpBuddy,
  "how-long-should-a-power-nap-be": howLongShouldAPowerNapBe,
  "how-long-to-build-a-wake-up-habit": howLongToBuildAWakeUpHabit,
  "why-you-sleep-through-your-alarm": whyYouSleepThroughYourAlarm,
  "alcohol-and-waking-up": alcoholAndWakingUp,
  "night-owl-wake-up-earlier": nightOwlWakeUpEarlier,
};

export function getAllPosts(): (PostMeta & {
  slug: string;
  heroImage: HeroImage | null;
  imageSrcs: string[];
})[] {
  return Object.entries(POSTS)
    .map(([slug, mod]) => ({
      slug,
      ...mod.metadata,
      heroImage: extractHeroImage(mod.body),
      imageSrcs: extractImageSrcs(mod.body),
    }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPost(slug: string): PostModule | undefined {
  return POSTS[slug];
}

// Hand-picked "Related posts" for each post, shown under the article.
// Every post appears in at least one other post's list, so none is left
// without an inbound internal link. A post missing from this map (or with
// a stale slug) falls back to the newest other posts. Where an article
// already links to a post in its own text, pick a different one here, so
// the block adds links instead of repeating them.
const RELATED: Record<string, string[]> = {
  "why-your-alarm-fails": ["why-you-keep-hitting-snooze", "cukkoo-vs-alarmy-wayk"],
  "why-you-keep-hitting-snooze": ["why-your-alarm-fails", "what-is-sleep-inertia"],
  "wake-up-early-without-feeling-groggy": ["what-is-sleep-inertia", "science-of-sleep-cycles"],
  "science-of-sleep-cycles": ["how-long-should-a-power-nap-be", "wake-up-early-without-feeling-groggy"],
  "how-much-sleep-you-need-by-age": ["is-5am-wakeup-worth-it", "science-of-sleep-cycles"],
  "what-is-sleep-inertia": ["wake-up-early-without-feeling-groggy", "why-you-sleep-through-your-alarm"],
  "is-5am-wakeup-worth-it": ["how-much-sleep-you-need-by-age", "wake-up-early-without-feeling-groggy"],
  "cukkoo-vs-alarmy-wayk": ["why-your-alarm-fails", "wake-up-buddy"],
  "wake-up-buddy": ["how-long-to-build-a-wake-up-habit", "cukkoo-vs-alarmy-wayk"],
  "how-long-should-a-power-nap-be": ["science-of-sleep-cycles", "how-much-sleep-you-need-by-age"],
  "how-long-to-build-a-wake-up-habit": ["wake-up-buddy", "is-5am-wakeup-worth-it"],
  "why-you-sleep-through-your-alarm": ["what-is-sleep-inertia", "how-much-sleep-you-need-by-age"],
  "alcohol-and-waking-up": ["wake-up-early-without-feeling-groggy", "how-much-sleep-you-need-by-age"],
  "night-owl-wake-up-earlier": ["wake-up-early-without-feeling-groggy", "why-you-sleep-through-your-alarm"],
};

export function getRelatedPosts(slug: string, count = 2) {
  const all = getAllPosts().filter((post) => post.slug !== slug);
  const picked = (RELATED[slug] ?? [])
    .map((s) => all.find((post) => post.slug === s))
    .filter((post): post is (typeof all)[number] => Boolean(post));
  const fill = all.filter((post) => !picked.includes(post));
  return [...picked, ...fill].slice(0, count);
}
