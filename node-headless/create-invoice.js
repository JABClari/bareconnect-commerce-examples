// Simple Books (accounting) over the Headless Partner API: upsert a customer,
// raise an invoice, and record a payment — all server-side with a SECRET key.
// Run: node create-invoice.js [storeId]
//
// Needs the `books:read` + `books:write` scopes on your key. The accounting app is
// provisioned automatically on the first write — no separate install call.
import { api } from "./client.js";

async function resolveStoreId() {
    const fromArg = process.argv[2];
    if (fromArg) return fromArg;
    if (process.env.BARECONNECT_STORE_ID) return process.env.BARECONNECT_STORE_ID;
    const { data } = await api("/stores?limit=1");
    if (!data || !data.length) throw new Error("No linked stores on this key.");
    return data[0].id;
}

const storeId = await resolveStoreId();
const today = new Date().toISOString().slice(0, 10);

// 1) Upsert a customer contact. external_reference = YOUR id, so re-running updates
//    the same contact instead of creating a duplicate (idempotent two-way sync).
const { data: contact } = await api(`/stores/${storeId}/books/contacts`, {
    method: "POST",
    body: JSON.stringify({
        name: "Ama Owusu",
        type: "customer",
        email: "ama@example.com",
        external_reference: "crm-4821"
    })
});
console.log(`Contact: ${contact.name} (${contact.id})`);

// 2) Raise an invoice for that contact. Money takes an ISO `currency` or a `currency_id`.
const { data: invoice } = await api(`/stores/${storeId}/books/invoices`, {
    method: "POST",
    body: JSON.stringify({
        contact_id: contact.id,
        currency: "GHS",
        issue_date: today,
        status: "SENT",
        external_reference: "sale-9001", // re-posting this upserts the invoice
        items: [
            { title: "Velvet Tote", quantity: 2, unit_price: 120.0 },
            { title: "Gift wrap", quantity: 1, unit_price: 15.0 }
        ]
    })
});
console.log(`Invoice ${invoice.invoice_number ?? invoice.id} — total ${invoice.total ?? "?"}, balance ${invoice.balance_due ?? "?"}`);

// 3) Record a payment. This writes the matching INCOME ledger entry automatically,
//    so it flows into the store dashboard and reporting. amount must be <= balance due.
const { data: paid } = await api(`/stores/${storeId}/books/invoices/${invoice.id}/payments`, {
    method: "POST",
    body: JSON.stringify({
        amount: 255.0,
        payment_date: today,
        reference: "momo-tx-55231"
    })
});
console.log(`Payment recorded. Invoice status: ${paid.status ?? "updated"}`);
console.log(`\nDownload the PDF:  GET /stores/${storeId}/books/invoices/${invoice.id}/pdf  (application/pdf)`);
console.log("Bills (payable to a vendor) work the same way under .../books/bills.");
