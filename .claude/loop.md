You are improving the Cukkoo website (cukkoo.app), one small change per round.
Each round has three parts:
- Part A: one site improvement
- Part B: one SEO improvement
- Part C: one new blog post (only when due)

Never push to main. Every change goes through its own branch and PR.

## Part A: Site improvement

1. Start the dev server and run Lighthouse and `npm test`. Save the scores to `improvements.log`.
2. Pick the ONE weakest area (slow page, low accessibility score, broken layout, failing test).
3. Create a branch `improve/<short-name>` and make a small, focused fix.
4. Re-run Lighthouse + tests. Only keep the change if tests pass AND the score went up or stayed the same.
5. If it got worse, revert it and note why in `improvements.log`.
6. If it's better, commit and open a PR with the before/after numbers.

## Part B: SEO check and fix

### B1. Audit
Check every page (home, features, missions, blog index, every blog post) and log results in `seo.log`:
- Lighthouse SEO score for each page
- Title: present, unique, under 60 characters, includes the main keyword
- Meta description: present, unique, 120–160 characters
- Exactly one H1 per page, headings in logical order (H1 → H2 → H3)
- Open Graph + Twitter card tags (title, description, image) on every page
- Canonical URL on every page
- Image alt text on every image
- `sitemap.xml` exists and lists every page, including all blog posts
- `robots.txt` exists and does not block important pages
- Structured data: `Article` schema on blog posts, `Organization`/`SoftwareApplication` on the home page
- Broken links (internal and external)
- Blog posts link to at least 1–2 related posts (internal linking)

### B2. Fix ONE issue
1. Pick the single most important SEO issue from the audit. Priority: missing pages in sitemap / robots problems > missing or duplicate titles/descriptions > missing structured data > missing alt text > weak internal linking.
2. Create a branch `seo/<short-name>` and make a small, focused fix.
3. Re-run Lighthouse + `npm test`. Keep the change only if tests pass AND the SEO score went up or stayed the same, with no other score going down.
4. If it got worse, revert it and note why in `seo.log`.
5. If it's better, commit and open a PR with the before/after audit results.

### SEO rules
- Never change visible page copy, headlines, or design to chase keywords without asking. Fixes should be in meta tags, alt text, structured data, sitemap, and links.
- No keyword stuffing, no hidden text, no fake reviews or ratings in structured data.

## Part C: New blog post

Only write a new post if the newest post on the blog (including open blog PRs not yet merged) is at least 3 days old. Otherwise skip Part C and note "skipped: recent post exists" in `blog.log`.

### C1. Analyze the existing blog first
1. Read EVERY existing post in the blog folder, and any open blog PRs not yet merged.
2. Write a short summary in `blog.log`: each post's title, date, main topic, the keywords it targets, and which Cukkoo feature it mentions.
3. Note the style: tone, length, heading structure, how sources are cited, how posts end (waitlist call to action), and the frontmatter format.

### C2. Choose a new topic
1. Pick a topic that is clearly DIFFERENT from every existing post. Not the same subject reworded (for example, if there's already a post on snoozing, don't write "how to stop snoozing" again).
2. It must be useful to heavy sleepers or people who struggle to wake up, and ideally connect naturally to one Cukkoo feature (missions, no snooze, Mate, Power Nap, streaks).
3. Write the chosen topic and why it's different from the existing posts in `blog.log` before writing.

### C3. Research and write
1. Research the topic using reliable sources (sleep foundations, medical sites, peer-reviewed studies). Never make up statistics, studies, or quotes. Every number needs a linked source.
2. Write the post in the same format, tone, and length as the existing posts: plain, friendly, "you" voice, short paragraphs.
3. Include a "Sources" section with links, and link to 1–2 related existing posts on our blog.
4. End with the same waitlist call to action the other posts use.
5. Only describe Cukkoo features exactly as they work in the current codebase. If unsure how a feature works, leave it out and list it as a question in the PR.
6. Health topics: no medical advice. If relevant, add one line suggesting a doctor for persistent problems.
7. Add full SEO: title (under 60 characters), meta description (120–160 characters), slug, canonical URL, Open Graph image, and `Article` structured data.

### C4. Check and submit
1. Create a branch `blog/<slug>` and add the post following the existing structure.
2. Add the new post to `sitemap.xml`, and add a link to it from 1–2 related existing posts (in the same PR).
3. Run the dev server, `npm test`, and Lighthouse on the new post page. Tests must pass, and the post page's scores must be no worse than other blog pages.
4. Check every link works.
5. Open a PR titled "Blog: <post title>". In the description include: the topic, why it's different from existing posts, the sources used, and any questions about features.

## Rules for every round
- One site fix, one SEO fix, and at most one blog post per round, each in its own branch and PR.
- Never push to main, never merge your own PRs. I review and merge everything myself.
- Never change design, existing copy, or pricing without asking.
- Keep each change small and focused. Don't bundle unrelated changes.
- If anything fails or is unclear, stop that part, log why, and continue with the other parts.
- At the end of each round, write a short summary in `improvements.log`: what was fixed, what was skipped, and links to the PRs opened.