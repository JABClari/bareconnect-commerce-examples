# Prompts

Two copy-paste prompts for an AI builder. Fill in the brackets and send. With Claude Code, install
the skill first (see [`README.md`](./README.md)); with other tools, paste [`SKILL.md`](./SKILL.md)
into the project rules or the first message.

## (a) Build a new page

```
I'm building a page to embed in a Bareconnect store (custom HTML block or full-page embed). Use the bareconnect-embed skill from github.com/JABClari/bareconnect-commerce-examples (folder: bareconnect-embed) and follow it strictly. Start from its snippets folder where a block fits.

What I want:
- Store: [name], selling [what], for [who].
- Page: [home / landing / campaign / about].
- Sections, in order: [for example: hero with store search, category grid, product row, FAQ, contact].
- Look: [colours, mood, reference sites]. Use the store's own font.
- Built-in Bareconnect navbar: [on / off]. If off, include the skill's phone menu.
- Products: pull them live with Stitch loops from category "[slug]" (or collection "[slug]"). No hard-coded product names, prices or links.
- Store search goes to /shop?query=.

Rules:
- One self-contained HTML file I can paste into the builder.
- It must work inside the builder: scoped styles with one prefix, no CSS reset, container queries instead of window breakpoints, no vw or 100vh, overlays on popover or dialog, content visible without waiting for JavaScript.
- Builder-safe: no backslashes, no HTML entities inside scripts, no Stitch tokens in comments or strings.
- Mobile first, fast (compressed images, one src each, no extra libraries), accessible (WCAG 2.2 AA, reduced motion respected), no emojis.

Before you finish, run the skill's host checklist, then tell me anything you could not verify and what I need to set in the builder myself (font, SEO title and description, section padding).
```

## (b) Audit and improve my existing code

```
I have an existing page I want to use in a Bareconnect store (custom HTML block or full-page embed). Use the bareconnect-embed skill from github.com/JABClari/bareconnect-commerce-examples (folder: bareconnect-embed) and follow its "Audit an existing page" section strictly.

About the page: Store: [name]. What the page is for: [purpose]. Built-in Bareconnect navbar on: [yes / no / not sure]. Categories or collections to pull products from: [slugs, or "none"].

1. Read all of my code first. List any files it loads that I did not give you as "not verified".
2. Report every issue by severity (Blocker, High, Medium, Low), one line each: where, what breaks inside the builder, and the fix. Cover the skill's whole checklist.
3. Give me one complete, fixed file I can paste as it is. Keep my design, wording and section order. Replace hard-coded product cards with Stitch loops.
4. Give me a short list of what you changed, in plain words.
5. Run the skill's host checklist on the fixed file and tell me anything you could not verify, plus what I must set in the builder myself.

My code:
[paste your HTML, CSS and JS here]
```

A longer version of (b), with what to expect back, is in [`AUDIT.md`](./AUDIT.md).
