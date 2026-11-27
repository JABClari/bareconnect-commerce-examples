# Snippets

Small blocks you can paste into a BareX **Custom Code** section. Each one is a single `.html` file
that follows [`../SKILL.md`](../SKILL.md): scoped `bce-` classes, container queries instead of
window breakpoints, no CSS reset, content visible without JavaScript, and accessible markup.

Each file starts with a comment that says what it does, what to change and which Stitch values it
uses. The store content in them (a candle shop) is made up; replace it with your own.

| Snippet | What it does | Stitch it needs |
|---|---|---|
| [`hero-search.html`](./hero-search.html) | Headline with a store search box (a form to `/shop?query=`) and popular-search links | `store.name` (optional) |
| [`product-row-category.html`](./product-row-category.html) | Newest products of one category in a row that scrolls sideways, with sale and sold-out badges; hidden when the category is empty | `category.SLUG.productCount`, `.name`, `.url`; a loop over `category.SLUG.products sort newest limit 8` |
| [`category-grid.html`](./category-grid.html) | Grid of categories (or collections) with image, name and item count | a loop over `categories sort name limit 6`; `if`/`else` on the image and the count |
| [`new-arrivals.html`](./new-arrivals.html) | Dark band with the newest products in compact cards; hides itself when there are none | a loop over `products sort newest limit 6`; `loop.first` |
| [`faq-details.html`](./faq-details.html) | FAQ on `<details>`/`<summary>`, one open at a time, no JavaScript | none |
| [`phone-menu.html`](./phone-menu.html) | Nav bar with category links; on narrow blocks a menu button opens a native `popover` panel with links and search | `store.logo`, `store.name`; a loop over `categories sort name limit 4` |
| [`contact-whatsapp.html`](./contact-whatsapp.html) | Contact card with a WhatsApp chat button, email button and opening hours; each button shows only when the store has that value | `store.whatsapp`, `store.email`; `if ... or ...` |
| [`reveal-css.html`](./reveal-css.html) | CSS-only reveal on scroll (`animation-timeline: view()`), never below 45% opacity, off for reduced motion; demo story section | none |

## Use them

1. In the BareX builder, add a **Custom Code** section and paste one whole file.
2. Change what the header comment lists (text, a category slug, colours in the `BASE` block).
3. Save, then check the live page, not only the editor preview.

Snippets can share a page. They use the same `BASE` block and their own class names, so pasting
several does not change how any of them looks. Keep each one in its own section.

## Things to know

- **Slugs.** `product-row-category.html` uses the made-up slug `home-scents`. Replace it with your
  category's slug (the last part of its link) in every place it appears, or swap `category` for
  `collection`.
- **Phone menu.** Use it only when the store's built-in navbar is off. It is not sticky on
  purpose: inside a builder section, sticky stops at the end of that section.
- **WhatsApp.** Save the number in Settings, Social links, as digits with the country code and no
  plus sign or spaces.
- **Prices** come pre-formatted with the currency. Don't add a symbol.
- **Stitch values are printed as they are.** A product name with a double quote in it will end an
  `alt="..."` attribute early; keep names plain.

## How they were tested

Each snippet was added as a Custom Code section to a local Bareconnect store and loaded in
headless Chromium at 375 and 1440 wide, alone and all eight together, and inside 1000, 760 and
390px wrappers with a transform. Checked: Stitch tokens resolved to real products and categories
with no raw `{{` left, links return 200, search lands on `/shop?query=`, the menu opens, closes on
the button and on Escape, locks page scroll and covers the screen inside a transformed wrapper,
no console errors, no horizontal overflow, the block fills its wrapper exactly, no unprefixed
classes, the host theme's computed styles unchanged, and each snippet's computed styles identical
alone and next to the others.
