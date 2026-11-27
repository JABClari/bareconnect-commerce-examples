# Bareconnect — Commerce Examples

Runnable example code for building on **Bareconnect**, the commerce backend — products, carts,
orders, checkout, payments, and an admin — that your storefront or app talks to.

This is the **run** repo. Its companion, [`bareconnect-skills`](https://github.com/bareconnect/bareconnect-skills),
is the **read** repo: API reference, machine-readable OpenAPI specs, and AI-builder skills. Read there,
run here.

| | Repo | What it is |
|---|---|---|
| 📖 | `bareconnect-skills` | API reference, OpenAPI specs, AI-builder skills (Lovable, Cursor, Bolt, Claude, …) |
| ▶️ | **`bareconnect-commerce-examples`** (this repo) | Clone-and-run example apps that talk to a real Bareconnect store |

---

## Examples

| Example | Stack | Key it uses | What it shows |
|---|---|---|---|
| [`vanilla-storefront`](./vanilla-storefront) | HTML + JS, **zero dependencies** | publishable | Live catalog → cart → Bareconnect-hosted checkout |
| [`node-headless`](./node-headless) | **Node 20.6+, zero dependencies** | secret (server-side) | List stores, read orders (with profit), fulfil, and raise Simple Books invoices — server-to-server |
| [`stitch`](./stitch) | HTML in the BareX builder | **none** (server-rendered) | Live products & categories inside a Custom Code section via Stitch tokens |
| [`bareconnect-embed`](./bareconnect-embed) | HTML + CSS in the BareX builder, **skill for Claude Code / AI builders** | **none** | Rules, a test list and a starter page for hand-built pages that survive the builder's Custom Code embed |
| [`ucp-agent`](./ucp-agent) _(soon)_ | Node 20.6+ | UCP token | An AI agent discovers a store and places an order |

> [`vanilla-storefront`](./vanilla-storefront), [`node-headless`](./node-headless),
> [`stitch`](./stitch) and [`bareconnect-embed`](./bareconnect-embed) are complete and runnable today. Examples marked _(soon)_ are scaffolded with a
> README + the spec they build on, and are the best place to contribute.

---

## Two kinds of key — pick by where your code runs

Bareconnect issues two credentials; the difference is simply **where the key can safely live**.

- **Publishable key** (`bcpk_live_…`) → the browser / AI build tools. Safe to expose. Can **shop**:
  read published products, build a cart, start checkout. Cannot touch the admin. Used by
  [`vanilla-storefront`](./vanilla-storefront).
- **Secret key** → your server only. Never in a browser, a prompt, or a commit. Can do **everything**
  (orders, catalog, fulfil, refund). Used by [`node-headless`](./node-headless).

> **Rule of thumb:** code in a browser → **publishable** key. Code on a server you control → you may
> use a **secret** key. Never put a secret key anywhere a user could see it.

Every example reads its keys from a **git-ignored** `config.js` / `.env` (each ships a
`.example` you copy). Nothing secret is ever committed.

---

## Getting your keys

1. Create a store on [Bareconnect](https://bareconnect.com).
2. In the admin, open **Settings → Connect**.
3. Copy your **Store reference** (`bcs_…`) and **publishable key** (`bcpk_live_…`). For server
   examples, request a **secret key** there too.
4. Add your local dev origin (e.g. `http://localhost:3000`) to the storefront's **allowed origins**
   so the browser example isn't blocked by CORS.

---

## Support

- Reference & specs: [`bareconnect-skills`](https://github.com/bareconnect/bareconnect-skills)
- A key for your integration / questions: **partners@bareconnect.com**

## License

MIT — see [LICENSE](./LICENSE).
