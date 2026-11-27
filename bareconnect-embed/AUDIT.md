# Audit and improve existing code

Use this when you already have a page (HTML, CSS, JS) and want to know whether it will work in a
Bareconnect **Custom Code** section, and how to fix it. Copy the prompt, fill in the brackets, and
paste your code under it. It works with Claude Code (with the skill installed) and with other AI
tools (paste [`SKILL.md`](./SKILL.md) first).

```
I have an existing page I want to use in a Bareconnect store (custom HTML block or full-page embed). Use the bareconnect-embed skill from github.com/JABClari/bareconnect-commerce-examples (folder: bareconnect-embed) and follow its "Audit an existing page" section strictly.

About the page: Store: [name]. What the page is for: [purpose]. Built-in Bareconnect navbar on: [yes / no / not sure]. Categories or collections to pull products from: [slugs, or "none"].

Do this, in order:
1. Read all of my code below before saying anything. List any files it loads that I did not give you as "not verified".
2. Report every issue by severity (Blocker, High, Medium, Low), one line each: where (line or selector), what breaks inside the builder, and the fix. Cover the skill's whole checklist: global selectors and resets, unprefixed names, @media widths and vw/vh/100vh, position fixed and sticky inside transformed builder wrappers, scripts waiting for DOMContentLoaded or load, content hidden until JavaScript runs, external libraries, iframes and fonts, styles inside the markup, hard-coded products that should be Stitch loops, Stitch tokens in comments or strings, form actions (store search must be GET /shop with a field named query), backslashes and entities in scripts, images, SEO tags inside the embed, accessibility, performance and size.
3. Give me one complete, fixed file I can paste into the builder as it is. Keep my design, wording and section order; change only what the host breaks or what the checklist requires. Replace hard-coded product cards with Stitch loops from the slugs above.
4. Give me a short list of what you changed, in plain words.
5. Run the skill's host checklist on the fixed file and tell me anything you could not verify, plus what I must set in the builder myself (font, SEO title and description, section padding).

My code:
[paste your HTML, CSS and JS here]
```

## What you get back

- **Issues by severity.** Blockers first (things that break the page or the store), then High,
  Medium and Low.
- **A fixed file.** One paste-ready file, not a diff.
- **A change list** you can follow without reading code.
- **Open questions:** what could not be checked, and what to set in the builder.

The checklist behind it is in [`SKILL.md`](./SKILL.md), section **Audit an existing page**. To
build a new page instead, use prompt (a) in [`PROMPTS.md`](./PROMPTS.md).
