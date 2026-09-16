// List orders for a store.  Run: node list-orders.js [storeId]
// If no storeId is given, uses BARECONNECT_STORE_ID, else your first linked store.
import { api, paginate } from "./client.js";

async function resolveStoreId() {
    const fromArg = process.argv[2];
    if (fromArg) return fromArg;
    if (process.env.BARECONNECT_STORE_ID) return process.env.BARECONNECT_STORE_ID;
    const { data } = await api("/stores?limit=1");
    if (!data || !data.length) throw new Error("No linked stores on this key.");
    return data[0].id;
}

const storeId = await resolveStoreId();
console.log(`Orders for store ${storeId}:\n`);

let count = 0;
for await (const order of paginate(`/stores/${storeId}/orders`, { limit: 25 })) {
    count++;
    const id = order.store_order_id || order.order_id || order.id;
    const paid = order.paid ? "PAID" : "unpaid";
    // fulfilled/delivered are timestamp-or-null on the headless API.
    const fulfilled = order.fulfilled ? "fulfilled" : "unfulfilled";
    const total = order.price_in_store_currency ?? order.price ?? "";
    console.log(`#${id}\t${paid}\t${fulfilled}\t${total}`);
    if (count >= 25) break; // demo cap; remove to page through everything
}
console.log(`\n${count} order(s) shown. Use get-order.js <storeId> <orderId> for full detail (incl. profit).`);
