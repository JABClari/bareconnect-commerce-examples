// Mark an order fulfilled (fires the order.fulfilled webhook/event).
// Run: node --env-file=.env fulfill-order.js <storeId> <orderId>
import { api } from "./client.js";

const [storeId, orderId] = process.argv.slice(2);
if (!storeId || !orderId) {
    console.error("usage: node --env-file=.env fulfill-order.js <storeId> <orderId>");
    process.exit(1);
}

const res = await api(`/stores/${storeId}/orders/${orderId}/fulfill`, { method: "PATCH" });
console.log("Fulfilled:", JSON.stringify(res, null, 2));
