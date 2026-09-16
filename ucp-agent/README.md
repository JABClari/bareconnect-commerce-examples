# UCP Agent (scaffold — contribute here)

An example of an **autonomous AI agent** discovering a Bareconnect store and placing an order over
**UCP** — the Universal Commerce Protocol that makes stores shoppable by agents and marketplaces.
Node 18+ (built-in `fetch`).

> Status: **scaffold.** The flagship, fully-runnable example today is
> [`../vanilla-storefront`](../vanilla-storefront). This folder is where the agent-commerce example
> lands.

## The shape it will take
- Discover a store / its catalog via the UCP directory + endpoints.
- Build an order as an agent, using a UCP token (per the token tiers).
- Show the discover → select → purchase loop end-to-end.

## Build it against the real spec
- UCP overview: [`bareconnect-skills/ucp/README.md`](https://github.com/bareconnect/bareconnect-skills/blob/main/ucp/README.md)
- Protocol, token tiers, directory, security, endpoints: the UCP docs referenced there.

## Related
- Human/browser shopping instead of an agent → [`../vanilla-storefront`](../vanilla-storefront).
- Your own server/admin stack → [`../node-headless`](../node-headless).

Questions / a token for your integration: **partners@bareconnect.com**.
