/**
 * Bareconnect Storefront API — vanilla example (zero dependencies).
 *
 * Flow: list live products -> create a cart -> add/adjust items -> hand off to Bareconnect-hosted
 * checkout. Uses only the PUBLISHABLE key (read + cart only); no admin, no payment handling here.
 *
 * API reference + OpenAPI spec: bareconnect-skills/openapi/storefront.v1.yaml
 */

const API = "https://bareconnect.com/api/storefront/v1";

const cfg = window.BARECONNECT_CONFIG || {};
if (!cfg.storeRef || !cfg.publishableKey || cfg.storeRef.includes("REPLACE_ME")) {
    setStatus(
        "Set your keys first: copy config.example.js to config.js and fill in your store reference + publishable key.",
        true
    );
}

// --- tiny API client --------------------------------------------------------
async function api(path, options = {}) {
    const res = await fetch(API + path, {
        ...options,
        headers: {
            "X-Bareconnect-Store": cfg.storeRef,
            "X-Bareconnect-Key": cfg.publishableKey,
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });
    if (!res.ok) {
        let body = {};
        try { body = await res.json(); } catch (e) {}
        // 401 bad key, 403 feature/origin not allowed, 409 out_of_stock, 422 invalid input
        throw new Error(body.message || body.error || `Request failed (${res.status})`);
    }
    return res.json();
}

// --- money ------------------------------------------------------------------
// Always render in the store's own currency (GHS, NGN, KES, USD, ...). Never assume.
function money(amount, currency) {
    if (amount == null) return "";
    try {
        return new Intl.NumberFormat(undefined, { style: "currency", currency: currency || "USD" }).format(amount);
    } catch (e) {
        return `${currency || ""} ${Number(amount).toFixed(2)}`.trim();
    }
}

// --- products ---------------------------------------------------------------
async function loadProducts() {
    setStatus("Loading products…");
    try {
        const { data, meta } = await api("/products?limit=20");
        renderProducts(data, (meta && meta.currency) || null);
        setStatus(data.length ? "" : "No products published yet.");
    } catch (e) {
        setStatus(e.message, true);
    }
}

function renderProducts(products, currency) {
    const grid = document.getElementById("grid");
    grid.innerHTML = products.map(p => {
        const soldOut = p.availability === "out_of_stock";
        const cur = (p.price && p.price.currency) || currency;
        const compare = p.price && p.price.compare_at_price;
        return `
        <article class="card">
            <div class="thumb">${p.image ? `<img loading="lazy" decoding="async" src="${escapeAttr(p.image)}" alt="${escapeAttr(p.title)}">` : ""}</div>
            <h3 class="title">${escapeHtml(p.title)}</h3>
            <div class="price">
                <span>${money(p.price && p.price.amount, cur)}</span>
                ${compare ? `<s class="compare">${money(compare, cur)}</s>` : ""}
            </div>
            <button class="add-btn" data-handle="${escapeAttr(p.handle)}" ${soldOut ? "disabled" : ""}>
                ${soldOut ? "Sold out" : "Add to cart"}
            </button>
        </article>`;
    }).join("");

    grid.querySelectorAll(".add-btn:not([disabled])").forEach(btn => {
        btn.addEventListener("click", () => addToCart(btn.dataset.handle, btn));
    });
}

// --- cart (token persisted per browser) -------------------------------------
let cartToken = localStorage.getItem("bc_cart_token");

async function ensureCart() {
    if (cartToken) return cartToken;
    const { data } = await api("/carts", { method: "POST", body: JSON.stringify({}) });
    cartToken = data.token;
    localStorage.setItem("bc_cart_token", cartToken);
    return cartToken;
}

async function addToCart(handle, btn) {
    try {
        if (btn) { btn.disabled = true; btn.textContent = "Adding…"; }
        await ensureCart();
        const { data } = await api(`/carts/${cartToken}/items`, {
            method: "POST",
            body: JSON.stringify({ handle, quantity: 1 })
        });
        renderCart(data);
        openCart();
    } catch (e) {
        setStatus(e.message, true);
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = "Add to cart"; }
    }
}

async function refreshCart() {
    if (!cartToken) return;
    try {
        const { data } = await api(`/carts/${cartToken}`);
        renderCart(data);
    } catch (e) {
        // Cart expired / not found — forget it and start fresh next add.
        localStorage.removeItem("bc_cart_token");
        cartToken = null;
        renderCart(null);
    }
}

async function setQty(lineId, quantity) {
    try {
        const { data } = await api(`/carts/${cartToken}/items/${lineId}`, {
            method: "PATCH",
            body: JSON.stringify({ quantity }) // quantity 0 removes the line
        });
        renderCart(data);
    } catch (e) {
        setStatus(e.message, true);
    }
}

function renderCart(cart) {
    const items = (cart && cart.items) || [];
    const count = (cart && cart.item_count) || 0;
    const cur = cart && cart.currency;

    const badge = document.getElementById("cartCount");
    badge.textContent = count;
    badge.hidden = count === 0;

    document.getElementById("subtotal").textContent = cart ? money(cart.subtotal, cur) : "—";
    document.getElementById("checkoutBtn").disabled = count === 0;

    const box = document.getElementById("cartItems");
    if (!items.length) {
        box.innerHTML = `<p class="empty">Your cart is empty.</p>`;
        return;
    }
    box.innerHTML = items.map(it => `
        <div class="line">
            <div class="line-thumb">${it.image ? `<img src="${escapeAttr(it.image)}" alt="">` : ""}</div>
            <div class="line-main">
                <div class="line-title">${escapeHtml(it.title || "Item")}</div>
                ${it.variant ? `<div class="line-variant">${escapeHtml(Object.values(it.variant).join(" / "))}</div>` : ""}
                <div class="line-price">${money(it.line_total, it.currency || cur)}</div>
            </div>
            <div class="qty">
                <button class="icon-btn" data-line="${escapeAttr(it.line_id)}" data-qty="${it.quantity - 1}" aria-label="Decrease">−</button>
                <span>${it.quantity}</span>
                <button class="icon-btn" data-line="${escapeAttr(it.line_id)}" data-qty="${it.quantity + 1}" aria-label="Increase">+</button>
            </div>
        </div>
    `).join("");

    box.querySelectorAll("[data-line]").forEach(btn => {
        btn.addEventListener("click", () => setQty(btn.dataset.line, Number(btn.dataset.qty)));
    });
}

async function checkout() {
    try {
        const { data } = await api(`/carts/${cartToken}/checkout`, { method: "POST" });
        // Redirect to the store's Bareconnect-hosted checkout. It rebuilds the cart, collects
        // payment + delivery, and creates the order. We never handle payment here.
        window.location.href = data.checkout_url;
    } catch (e) {
        setStatus(e.message, true);
    }
}

// --- cart drawer open/close -------------------------------------------------
function openCart() {
    document.getElementById("cartDrawer").hidden = false;
    document.getElementById("cartOverlay").hidden = false;
}
function closeCart() {
    document.getElementById("cartDrawer").hidden = true;
    document.getElementById("cartOverlay").hidden = true;
}

// --- helpers ----------------------------------------------------------------
function setStatus(msg, isError) {
    const el = document.getElementById("status");
    el.textContent = msg || "";
    el.classList.toggle("error", !!isError);
    el.hidden = !msg;
}
function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => (
        { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
}
function escapeAttr(s) { return escapeHtml(s); }

// --- wire up ----------------------------------------------------------------
document.getElementById("cartBtn").addEventListener("click", openCart);
document.getElementById("cartClose").addEventListener("click", closeCart);
document.getElementById("cartOverlay").addEventListener("click", closeCart);
document.getElementById("checkoutBtn").addEventListener("click", checkout);

if (cfg.storeRef && !String(cfg.storeRef).includes("REPLACE_ME")) {
    loadProducts();
    refreshCart();
}
