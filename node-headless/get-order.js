// Fetch one order in full (includes the profit block).
// Run: node get-order.js <storeId> <orderId>
import { api } from "./client.js";

const [storeId, orderId] = process.argv.slice(2);
if (!storeId || !orderId) {
    console.error("usage: node get-order.js <storeId> <orderId>");
    process.exit(1);
}

const { data } = await api(`/stores/${storeId}/orders/${orderId}`);
console.log(JSON.stringify(data, null, 2));
