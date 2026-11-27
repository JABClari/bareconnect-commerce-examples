# Bareconnect Commerce Examples

Ready-to-use code for building on **Bareconnect**: pages you paste into your store, and small
apps that talk to your store's catalogue, cart, checkout and orders.

## What you can do here

- **Add custom pages to your store.** Paste hand-built HTML into the BareX builder and have it
  look right on every screen.
- **Show live products with Stitch.** Product and category tokens that Bareconnect fills in on
  the server. No key, no API call, no JavaScript.
- **Copy ready blocks.** Hero with search, product rows, category grid, FAQ, phone menu, contact.
- **Check code you already have.** An AI prompt that audits your page and hands back a fixed copy.

## Quick start

1. In the Bareconnect admin, open the **BareX builder** and add a **Custom Code** section.
2. Paste a snippet, for example [`hero-search.html`](./bareconnect-embed/snippets/hero-search.html)
   or [`category-grid.html`](./bareconnect-embed/snippets/category-grid.html).
3. Save and open your store. The block shows your real products and categories, and the search
   box opens your shop page.

Opened straight from disk, the `{{ ... }}` tokens show as plain text. That's expected: Bareconnect
fills them in on the server.

## What's inside

| Folder | What it is | Key needed |
|---|---|---|
| [`bareconnect-embed/`](./bareconnect-embed) | The rules for pages that work inside the builder, as a skill for AI tools, plus a starter page | none |
| [`bareconnect-embed/snippets/`](./bareconnect-embed/snippets) | Eight copy-paste blocks, each tested in a store | none |
| [`stitch/`](./stitch) | Stitch template tokens and a live product grid | none |
| [`vanilla-storefront/`](./vanilla-storefront) | A storefront in plain HTML and JS: live catalogue, cart, Bareconnect checkout | publishable |
| [`node-headless/`](./node-headless) | Node scripts for the server: list stores, read and fulfil orders, raise invoices | secret |
| [`ucp-agent/`](./ucp-agent) | Coming soon: an AI agent that finds a store and places an order | UCP token |

## Use with AI

The [`bareconnect-embed`](./bareconnect-embed) folder is a skill for Claude Code and a rule file
for other AI builders (Cursor, Lovable, Bolt, ChatGPT).

```bash
mkdir -p ~/.claude/skills && cp -R bareconnect-embed ~/.claude/skills/
```

Then use a prompt:

| Prompt | Use it to |
|---|---|
| [`PROMPTS.md`](./bareconnect-embed/PROMPTS.md), prompt (a) | Build a new page for your store |
| [`PROMPTS.md`](./bareconnect-embed/PROMPTS.md), prompt (b), or [`AUDIT.md`](./bareconnect-embed/AUDIT.md) | Check your existing code and get a fixed, paste-ready copy |

With other tools, paste [`SKILL.md`](./bareconnect-embed/SKILL.md) into the project rules or the
first message.

## Stitch basics

| You want | Write |
|---|---|
| One value | `{{ product.SLUG.name }}`, `{{ category.SLUG.image }}`, `{{ store.name }}` |
| A loop | `{{ for p in products }} ... {{ end }}` |
| A loop from one category | `{{ for p in category.SLUG.products sort newest limit 8 }} ... {{ end }}` |
| A filter | `{{ for p in products where onSale and inStock }} ... {{ end }}` |
| A condition | `{{ if p.onSale }} ... {{ else }} ... {{ endif }}` |

- `SLUG` is the last part of the item's link.
- Loop sources: `products`, `categories`, `collections`, `pages`, `category.SLUG.products`,
  `collection.SLUG.products`. Up to 50 items per loop.
- Sort by `newest`, `oldest`, `price_asc`, `price_desc` or `name`; add `offset N` and `limit N`.
- Prices come formatted with the currency. Don't add a symbol.
- Never write a token inside a comment: Stitch runs it.

More in [`stitch/`](./stitch) and the full reference in the
[stitch skill](https://github.com/JABClari/bareconnect-skills/tree/main/skills/stitch).

## Keys, for the app examples

| Key | Where it lives | What it can do |
|---|---|---|
| Publishable (`bcpk_live_...`) | the browser, AI build tools | read products, build a cart, start checkout |
| Secret | your server only | everything: orders, catalogue, fulfil, refund |

Get them in the admin under **Settings, Connect**, and add your local address (for example
`http://localhost:3000`) to the storefront's allowed origins. Each example reads its keys from a
git-ignored `config.js` or `.env`, and ships an `.example` copy. Never commit a key.

## Contributing

Pull requests are welcome. Good places to start: the [`ucp-agent`](./ucp-agent) scaffold, a new
snippet in [`bareconnect-embed/snippets`](./bareconnect-embed/snippets) that follows
[`SKILL.md`](./bareconnect-embed/SKILL.md), or a fix to any example. Keep examples small, with no
real store data or keys. API reference and specs live in
[`bareconnect-skills`](https://github.com/JABClari/bareconnect-skills). Questions or a key for
your integration: **partners@bareconnect.com**.

## Licence

MIT. See [LICENSE](./LICENSE).
