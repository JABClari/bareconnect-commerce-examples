// Bareconnect Headless (Partner) API client — modern Node (>=20.6), zero dependencies.
//
// SERVER-SIDE ONLY. This uses a SECRET key (full control: orders, catalog, fulfil, refund).
// Never ship it to a browser, a prompt, or a commit.
//
// Env comes from Node's built-in `--env-file` (no dotenv):  node --env-file=.env <script>
// (the npm scripts already pass it). Global fetch + ESM + top-level await are all built in.
const BASE = process.env.BARECONNECT_API || "https://bareconnect.com/api/partner/v1";
const KEY = process.env.BARECONNECT_SECRET_KEY;

if (!KEY || KEY.includes("REPLACE_ME")) {
    console.error(
        "Missing BARECONNECT_SECRET_KEY. Copy .env.example to .env and fill it in (or export it)."
    );
    process.exit(1);
}

/** Call the Headless API. Throws on non-2xx with the API's message. */
export async function api(path, options = {}) {
    const res = await fetch(BASE + path, {
        ...options,
        headers: {
            Authorization: `Bearer ${KEY}`,
            "Content-Type": "application/json",
            Accept: "application/json",
            ...(options.headers || {})
        }
    });
    const text = await res.text();
    let body;
    try {
        body = text ? JSON.parse(text) : {};
    } catch (e) {
        body = { raw: text };
    }
    if (!res.ok) {
        const msg = (body && (body.message || body.error)) || res.statusText;
        throw new Error(`${res.status} ${msg}`);
    }
    return body;
}

/** Walk a cursor-paginated collection (data[] + has_more + next_cursor). */
export async function* paginate(path, { limit = 50 } = {}) {
    let after = "";
    do {
        const sep = path.includes("?") ? "&" : "?";
        const url =
            `${path}${sep}limit=${limit}` +
            (after ? `&after=${encodeURIComponent(after)}` : "");
        const page = await api(url);
        for (const item of page.data || []) yield item;
        after = page.has_more ? page.next_cursor || "" : "";
    } while (after);
}
