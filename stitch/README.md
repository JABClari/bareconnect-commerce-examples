# Stitch — live catalogue in BareX Custom Code

**No key, no API call, no JavaScript.** Stitch is Bareconnect's server-side template engine for
**BareX Custom Code** sections. You write plain HTML and drop in `{{ tokens }}`; Bareconnect renders
your real products, categories, collections and pages into the HTML **on the server** before it
reaches the browser. Great for SEO and first paint.

> Stitch runs **inside the Bareconnect admin's builder**, not on your own frontend. To build a
> storefront on your own stack with a publishable key, see [`../vanilla-storefront`](../vanilla-storefront).

## Use it

1. In the Bareconnect admin, open the **BareX builder** → add a **Custom Code** section.
2. Paste [`product-grid.html`](./product-grid.html).
3. Publish. The grid fills with your live products; the live preview updates as you edit.

## The syntax, in 20 seconds

```html
<!-- one value -->
{{ product.nike-air-1.name }}

<!-- loop (closes with {{ end }}) -->
{{ for product in products }}
  {{ product.name }} — {{ product.price }}
{{ end }}

<!-- conditional (closes with {{ endif }}) -->
{{ if product.comparePrice }}<s>{{ product.comparePrice }}</s>{{ endif }}
```

- **Entities:** `product`, `category`, `collection`, `page` — addressed by their URL **slug**
  (`{{ category.dresses.image }}`).
- **Loop sources:** `products`, `categories`, `collections`, `pages`, `category.SLUG.products`,
  `collection.SLUG.products`. Max 50 items per loop.
- **Product fields:** `name`, `price` (pre-formatted — no currency symbol), `comparePrice` (empty
  unless on sale), `image`, `images`, `url`, `description`, `category`, `collections`, `slug`.
- Unknown slugs render as empty strings (never an error) — guard risky lookups with `{{ if ... }}`.
- Loops close with `{{ end }}`, conditionals with `{{ endif }}` — they are deliberately different so
  an `{{ if }}` nested in a `{{ for }}` doesn't close the loop early.

Full reference: the **stitch** skill in
[`bareconnect-skills`](https://github.com/JABClari/bareconnect-skills/tree/main/skills/stitch).
