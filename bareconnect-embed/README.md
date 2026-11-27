# bareconnect-embed — pages that survive the BareX builder

A skill (and plain checklist) for building a hand-made, single-file page — a landing page, a shop home,
a campaign page — that you paste into a Bareconnect **BareX Custom Code** section or full-page embed.

A page that looks perfect on its own often breaks inside a builder: it spills off the right edge of the
editor canvas, the store's theme recolours its headings, modals open halfway down the page, scripts run
before the HTML exists, and some characters don't survive the save. [`SKILL.md`](./SKILL.md) collects
the rules that prevent each of those, learned from real store pages, plus a test list to run before
shipping.

## What's inside

| File | What it is |
|---|---|
| [`SKILL.md`](./SKILL.md) | The rules, with code: container queries instead of `@media`, prefixing, no CSS reset, top-level styles, popovers, CSS-first reveals, zero backslashes, Stitch-safe comments, store search, images, SEO, accessibility, host tests |
| [`example/index.html`](./example/index.html) | A minimal page that follows the rules: hero with store search, a Stitch product rail, a `<details>` FAQ, CSS-only reveals, one tiny script |
| [`snippets/`](./snippets) | Eight copy-paste blocks (hero search, category product row, category grid, new arrivals, FAQ, phone menu, contact and WhatsApp, CSS reveal), each tested in a local Bareconnect store |
| [`PROMPTS.md`](./PROMPTS.md) | Two prompts for AI builders: build a new page, or audit and improve existing code |
| [`AUDIT.md`](./AUDIT.md) | The audit prompt in full: issues by severity, a fixed paste-ready file and a change list |

## Use it with Claude Code

Copy the folder into your skills directory, either for one project or for every project:

```bash
# one project
mkdir -p .claude/skills && cp -R bareconnect-embed .claude/skills/

# all projects
mkdir -p ~/.claude/skills && cp -R bareconnect-embed ~/.claude/skills/
```

Claude Code picks the skill up from its frontmatter and uses it whenever you ask for a page to embed
in Bareconnect, or when an embedded page misbehaves. You can also call it by name: "use the
bareconnect-embed skill to build a landing page for my store".

Other AI builders (Cursor, Lovable, Bolt, ChatGPT): paste `SKILL.md` into the project rules or the
first message.

## Already have a page?

Ask whether it will work in the builder with the prompt in [`AUDIT.md`](./AUDIT.md). The skill's
**Audit an existing page** section walks the agent through every known host problem, reports
them by severity and hands back a fixed file.

## Use it as plain guidance

Read [`SKILL.md`](./SKILL.md) top to bottom once, then follow its **Order of work** for each new page.
The short version:

1. Size with container queries and `cqi`, never `@media` widths or `vw`.
2. Prefix every class, variable and ID.
3. Put `<style>` and font links at the top level, before the page root.
4. Don't hide anything until JS runs; reveals and menus in CSS and native `popover`.
5. No backslashes, emoji or HTML entities in the script; no `{{` in comments.
6. Test in a narrow canvas, with hostile CSS, and again **after saving** in the builder.

## Try the example

1. In the Bareconnect admin, open the **BareX builder** and add a **Custom Code** section.
2. Paste [`example/index.html`](./example/index.html) and save.
3. The product rail fills with your live products through Stitch (see [`../stitch`](../stitch)); the
   search box opens your shop page filtered by what was typed.

Opened straight from disk, the Stitch tokens show as raw text. That's expected: Bareconnect renders
them on the server.
