# Node Headless (server-side)

Talk to the Bareconnect **Headless (Partner) API** from a server using a **secret key**: list your
linked stores, read orders (with the profit block), and fulfil an order — the things a publishable
key can't do. **Modern Node (>= 20.6), zero dependencies** (built-in `fetch`, ESM, top-level
`await`, and `--env-file`).

> The counterpart for browser/frontend shopping is [`../vanilla-storefront`](../vanilla-storefront)
> (publishable key). Server work lives here.

## The one rule
The **secret key runs on your server only** — never in a browser, a prompt, an AI tool, or a commit.
`.env` is git-ignored.

## Setup
1. Get a secret/management key: **partners@bareconnect.com**.
2. Configure:
   ```bash
   cp .env.example .env
   ```
   Put your `BARECONNECT_SECRET_KEY` in `.env` (and optionally a `BARECONNECT_STORE_ID`).
3. Node **20.6+** required (for `--env-file`). Check with `node -v`.

## Run
```bash
npm run stores                       # list linked stores
npm run orders                       # orders for your first store (or BARECONNECT_STORE_ID)
npm run orders -- <storeId>          # orders for a specific store
npm run order  -- <storeId> <id>     # one order, full detail incl. profit
npm run fulfill -- <storeId> <id>    # mark an order fulfilled
```
Or call Node directly (note the built-in env flag — no dotenv needed):
```bash
node --env-file=.env list-orders.js
```

## Files
| File | Role |
|---|---|
| `client.js` | The API wrapper: bearer auth, error handling, cursor `paginate()` |
| `list-stores.js` | `GET /stores` |
| `list-orders.js` | `GET /stores/{id}/orders` (cursor-paginated) |
| `get-order.js` | `GET /stores/{id}/orders/{orderId}` (includes the profit block) |
| `fulfill-order.js` | `PATCH /stores/{id}/orders/{orderId}/fulfill` |
| `create-invoice.js` | Simple Books: upsert a contact, raise an invoice, record a payment (needs `books:read` + `books:write`) |
| `.env.example` | Copy to `.env` (git-ignored) |

## The API
- Base: `https://bareconnect.com/api/partner/v1` (override with `BARECONNECT_API`).
- Auth: `Authorization: Bearer <secret key>`.
- Cursor pagination: `?after=<cursor>&limit=<n>` → responses carry `data[]`, `has_more`, `next_cursor`
  (`client.js`'s `paginate()` walks it for you).
- More you can do (not scripted here, to avoid guessing request bodies — see the spec):
  create/update products (`POST`/`PATCH /stores/{id}/products`), product images, mark delivered,
  confirm payment (BYOP), external-orders import. Full request/response shapes:
  [`openapi/headless.v1.yaml`](https://github.com/bareconnect/bareconnect-skills/blob/main/openapi/headless.v1.yaml).
