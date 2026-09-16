# Vanilla Storefront

A complete storefront in **plain HTML + CSS + JavaScript — zero dependencies, no build step**. It
reads a live Bareconnect catalog, builds a cart, and hands off to Bareconnect-hosted checkout using
only a **publishable key**.

This is the smallest honest example of the [Storefront API](https://github.com/bareconnect/bareconnect-skills/blob/main/openapi/storefront.v1.yaml):
if you can read this, you can wire any frontend (React, Vue, Svelte, an AI-built page) to Bareconnect.

## What it does
- Lists live products (`GET /products`) and renders price in the **store's own currency**.
- Creates a cart (`POST /carts`), adds/adjusts lines (`POST`/`PATCH /carts/{token}/items`).
- Persists the cart token in `localStorage` so it survives refreshes.
- Requests a hosted checkout URL (`POST /carts/{token}/checkout`) and redirects. **Payment never
  touches this site** — Bareconnect collects it and creates the order.

## Run it

1. **Get your keys** — Bareconnect admin → **Settings → Connect** → copy your store reference
   (`bcs_…`) and **publishable** key (`bcpk_live_…`).
2. **Configure** — copy the example config and fill it in:
   ```bash
   cp config.example.js config.js
   ```
   Edit `config.js` with your `storeRef` and `publishableKey`. (`config.js` is git-ignored.)
3. **Allow your origin** — in the storefront's **allowed origins**, add where you'll serve this
   (e.g. `http://localhost:3000`). Browsers block cross-origin API calls otherwise (you'd see a
   `403`).
4. **Serve the folder** over http (not `file://`, which breaks `fetch`):
   ```bash
   npx serve .          # or: python -m http.server 3000
   ```
   Open the printed URL.

## Files
| File | Role |
|---|---|
| `index.html` | Markup: product grid + cart drawer |
| `app.js` | The whole API client + UI logic (read this — it's the point) |
| `styles.css` | Minimal styling |
| `config.example.js` | Copy to `config.js` (git-ignored) and add your keys |

## Notes & gotchas
- **Publishable key only.** It can read products and drive a cart. It cannot read orders or touch
  the admin — there is no such endpoint for it (`401`/`403` if you try). Manage the store in the
  Bareconnect admin.
- **Currency:** always render `price.currency` from the API (GHS, NGN, KES, USD, …). Never assume GHS.
- **Errors worth handling:** `401` bad/missing key, `403` feature or origin not allowed, `409`
  out_of_stock, `422` invalid input. `app.js` surfaces the API's message.
- **No secret key here, ever.** For server-side work (orders, catalog, refunds) use
  [`../node-headless`](../node-headless) with a secret key.

Full request/response shapes: [`storefront.v1.yaml`](https://github.com/bareconnect/bareconnect-skills/blob/main/openapi/storefront.v1.yaml).
