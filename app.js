// Simple cart using localStorage

const CART_KEY = "precisionTechCart";
const USER_KEY = "precisionTechUser";

function createLoginModal() {
    if (document.getElementById("login-modal")) return;

    const modal = document.createElement("div");
    modal.id = "login-modal";
    modal.className = "modal hidden";
    modal.innerHTML = `
        <div class="modal-panel">
            <button class="modal-close" id="login-close" type="button" aria-label="Close login">×</button>
            <h3>Welcome back</h3>
            <p>Sign in to save your cart, track orders, and get support faster.</p>
            <form id="login-form" class="support-form">
                <div class="form-row">
                    <label for="login-name">Name</label>
                    <input id="login-name" name="name" type="text" placeholder="Alex" required>
                </div>
                <div class="form-row">
                    <label for="login-email">Email</label>
                    <input id="login-email" name="email" type="email" placeholder="alex@domain.com" required>
                </div>
                <button class="pt-btn primary" type="submit">Sign in</button>
                <p id="login-status" class="support-note">Use any email to continue in demo mode.</p>
            </form>
        </div>
    `;

    document.body.appendChild(modal);
}

function initLogin() {
    createLoginModal();

    const modal = document.getElementById("login-modal");
    const form = document.getElementById("login-form");
    const status = document.getElementById("login-status");
    const closeBtn = document.getElementById("login-close");
    const toggles = document.querySelectorAll(".login-toggle");

    const storedUser = localStorage.getItem(USER_KEY);
    if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (status) {
            status.textContent = `Signed in as ${parsed.name}`;
        }
        toggles.forEach((btn) => {
            btn.textContent = "Account";
        });
    }

    toggles.forEach((btn) => {
        btn.addEventListener("click", () => {
            modal.classList.remove("hidden");
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
    }

    if (modal) {
        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                modal.classList.add("hidden");
            }
        });
    }

    if (form) {
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const name = form.querySelector("#login-name").value.trim() || "Guest";
            const email = form.querySelector("#login-email").value.trim();
            const user = { name, email };
            localStorage.setItem(USER_KEY, JSON.stringify(user));
            if (status) {
                status.textContent = `Signed in as ${name}`;
            }
            toggles.forEach((btn) => {
                btn.textContent = "Account";
            });
            modal.classList.add("hidden");
        });
    }
}

function loadCart() {
    try {
        const raw = localStorage.getItem(CART_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount(cart);
}

function updateCartCount(cart = null) {
    const countEl = document.getElementById("cart-count");
    if (!countEl) return;
    const items = cart || loadCart();
    const totalQty = items.reduce((sum, item) => sum + (item.qty || 1), 0);
    countEl.textContent = totalQty;
}

function addToCart(item) {
    const cart = loadCart();
    const existing = cart.find(
        (c) => c.name === item.name && c.type === item.type && c.details === item.details
    );
    if (existing) {
        existing.qty += item.qty || 1;
    } else {
        cart.push({ ...item, qty: item.qty || 1 });
    }
    saveCart(cart);
}

// Attach add-to-cart buttons

function initAddToCartButtons() {
    document.querySelectorAll(".add-to-cart").forEach((btn) => {
        btn.addEventListener("click", () => {
            const name = btn.dataset.name;
            const price = parseFloat(btn.dataset.price || "0");
            const type = btn.dataset.type || "prebuilt";

            addToCart({
                name,
                price,
                type,
                details: "",
                qty: 1,
            });
        });
    });
}

// Builder logic

function parseOptionValue(value) {
    const [label, price] = value.split("|");
    return { label, price: parseFloat(price || "0") };
}

function updateBuilderSummary() {
    const form = document.getElementById("builder-form");
    if (!form) return;

    const selects = form.querySelectorAll("select[data-price]");
    const summaryList = document.getElementById("builder-summary-list");
    const totalEl = document.getElementById("builder-total-price");

    let total = 0;
    const lines = [];

    selects.forEach((sel) => {
        const { label, price } = parseOptionValue(sel.value);
        total += price;
        const labelText = sel.previousElementSibling
            ? sel.previousElementSibling.textContent
            : "Component";
        lines.push(`${labelText}: ${label} (£${price})`);
    });

    summaryList.innerHTML = "";
    lines.forEach((line) => {
        const li = document.createElement("li");
        li.textContent = line;
        summaryList.appendChild(li);
    });

    totalEl.textContent = `£${total}`;
    return { total, lines };
}

function initBuilder() {
    const form = document.getElementById("builder-form");
    if (!form) return;

    form.querySelectorAll("select[data-price]").forEach((sel) => {
        sel.addEventListener("change", updateBuilderSummary);
    });

    updateBuilderSummary();

    const addBtn = document.getElementById("builder-add-cart");
    addBtn.addEventListener("click", () => {
        const summary = updateBuilderSummary();
        if (!summary) return;

        const details = summary.lines.join(" | ");
        addToCart({
            name: "Custom Precision Build",
            price: summary.total,
            type: "custom",
            details,
            qty: 1,
        });

        alert("Custom build added to cart.");
    });
}

// Cart page logic

function renderCart() {
    const container = document.getElementById("cart-items");
    if (!container) return;

    const cart = loadCart();
    container.innerHTML = "";

    if (cart.length === 0) {
        container.innerHTML = `<p style="padding: 12px; font-size: 14px;">Your cart is empty.</p>`;
        updateCartTotals(cart);
        return;
    }

    cart.forEach((item, index) => {
        const row = document.createElement("div");
        row.className = "cart-item";

        const main = document.createElement("div");
        main.className = "cart-item-main";

        const name = document.createElement("div");
        name.className = "cart-item-name";
        name.textContent = item.name;

        const meta = document.createElement("div");
        meta.className = "cart-item-meta";
        meta.textContent = `${item.type === "custom" ? "Custom Build" : "Prebuilt"} • £${item.price} × ${item.qty}`;

        if (item.details) {
            const details = document.createElement("div");
            details.className = "cart-item-meta";
            details.textContent = item.details;
            main.appendChild(details);
        }

        main.prepend(name);
        main.appendChild(meta);

        const actions = document.createElement("div");
        actions.className = "cart-item-actions";

        const lineTotal = document.createElement("span");
        lineTotal.textContent = `£${item.price * item.qty}`;

        const remove = document.createElement("span");
        remove.className = "cart-remove";
        remove.textContent = "Remove";
        remove.addEventListener("click", () => {
            cart.splice(index, 1);
            saveCart(cart);
            renderCart();
        });

        actions.appendChild(lineTotal);
        actions.appendChild(remove);

        row.appendChild(main);
        row.appendChild(actions);

        container.appendChild(row);
    });

    updateCartTotals(cart);
}

function updateCartTotals(cart) {
    const subtotalEl = document.getElementById("cart-subtotal");
    const buildFeeEl = document.getElementById("cart-build-fee");
    const totalEl = document.getElementById("cart-total");

    if (!subtotalEl || !buildFeeEl || !totalEl) return;

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const buildFee = cart.length > 0 ? 49 : 0; // simple flat build fee
    const total = subtotal + buildFee;

    subtotalEl.textContent = `£${subtotal}`;
    buildFeeEl.textContent = `£${buildFee}`;
    totalEl.textContent = `£${total}`;
}

// Product page simple data

const PRODUCT_DATA = {
    "pb-strike": {
        name: "Precision Strike",
        price: 999,
        specs: "RTX 4060 • Ryzen 5 5600 • 16GB DDR4 • 1TB NVMe",
        bullets: [
            "Perfect for 1080p esports titles",
            "Wi‑Fi 6 & Windows 11 Home",
            "3‑Year Warranty",
        ],
        tag: "1080p Esports",
    },
    "pb-apex": {
        name: "Precision Apex",
        price: 1699,
        specs: "RTX 4070 • Ryzen 7 7800X3D • 32GB DDR5 • 2TB NVMe",
        bullets: [
            "1440p ultra settings in modern titles",
            "ARGB case with tempered glass",
            "Windows 11 Pro",
        ],
        tag: "1440p Ultra",
    },
    "pb-titan": {
        name: "Precision Titan",
        price: 2499,
        specs: "RTX 4080 • Intel i9 • 64GB DDR5 • 4TB NVMe",
        bullets: [
            "4K gaming & heavy content creation",
            "360mm AIO liquid cooling",
            "Windows 11 Pro",
        ],
        tag: "4K Creator",
    },
};

function initProductPage() {
    const page = document.body.dataset.page;
    if (page !== "product") return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || "pb-strike";
    const data = PRODUCT_DATA[id] || PRODUCT_DATA["pb-strike"];

    const nameEl = document.getElementById("product-name");
    const specsEl = document.getElementById("product-specs");
    const bulletsEl = document.getElementById("product-bullets");
    const priceEl = document.getElementById("product-price");
    const tagEl = document.getElementById("product-tag");
    const addBtn = document.getElementById("product-add-cart");

    nameEl.textContent = data.name;
    specsEl.textContent = data.specs;
    priceEl.textContent = `£${data.price}`;
    tagEl.textContent = data.tag;

    bulletsEl.innerHTML = "";
    data.bullets.forEach((b) => {
        const li = document.createElement("li");
        li.textContent = b;
        bulletsEl.appendChild(li);
    });

    addBtn.dataset.name = data.name;
    addBtn.dataset.price = data.price;
    addBtn.addEventListener("click", () => {
        addToCart({
            name: data.name,
            price: data.price,
            type: "prebuilt",
            details: data.specs,
            qty: 1,
        });
        alert("Product added to cart.");
    });
}

// Support form (demo)

function buildMailtoLink(recipient, subject, body) {
    return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function initSupportForm() {
    const form = document.getElementById("support-form");
    if (!form) return;

    const feedback = document.getElementById("support-feedback");

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = form.querySelector("#support-name").value.trim();
        const email = form.querySelector("#support-email").value.trim();
        const topic = form.querySelector("#support-topic").value;
        const message = form.querySelector("#support-message").value.trim();

        const subject = `Precision Tech Support Request — ${topic}`;
        const body = [
            `Name: ${name || "Not provided"}`,
            `Email: ${email || "Not provided"}`,
            `Topic: ${topic}`,
            "",
            message || "No message provided.",
        ].join("\n");

        const mailtoLink = buildMailtoLink("sale.PrecisionTech@gmail.com", subject, body);
        window.location.href = mailtoLink;

        if (feedback) {
            feedback.textContent = "Opening your email app with your request for Precision Tech…";
        }
        form.reset();
    });
}

// Checkout button

function createCheckoutModal() {
    if (document.getElementById("checkout-modal")) return;

    const modal = document.createElement("div");
    modal.id = "checkout-modal";
    modal.className = "modal hidden";
    modal.innerHTML = `
        <div class="modal-panel checkout-panel">
            <button class="modal-close" id="checkout-close" type="button" aria-label="Close checkout">×</button>
            <h3>Secure checkout</h3>
            <p>Enter your shipping details and complete payment. Your order will be emailed to us for processing.</p>
            <div id="checkout-form-pane">
                <form id="checkout-form" class="support-form">
                    <div class="checkout-grid">
                        <div class="form-row full">
                            <label for="checkout-name">Full name</label>
                            <input id="checkout-name" name="name" type="text" required>
                        </div>
                        <div class="form-row full">
                            <label for="checkout-email">Email</label>
                            <input id="checkout-email" name="email" type="email" required>
                        </div>
                        <div class="form-row full">
                            <label for="checkout-address">Shipping address</label>
                            <input id="checkout-address" name="address" type="text" required>
                        </div>
                        <div class="form-row">
                            <label for="checkout-city">City</label>
                            <input id="checkout-city" name="city" type="text" required>
                        </div>
                        <div class="form-row">
                            <label for="checkout-postcode">Postcode</label>
                            <input id="checkout-postcode" name="postcode" type="text" required>
                        </div>
                        <div class="form-row">
                            <label for="checkout-country">Country</label>
                            <input id="checkout-country" name="country" type="text" value="United Kingdom" required>
                        </div>
                        <div class="form-row">
                            <label for="checkout-phone">Phone</label>
                            <input id="checkout-phone" name="phone" type="tel" required>
                        </div>
                        <div class="form-row full">
                            <label for="checkout-payment">Payment method</label>
                            <select id="checkout-payment" name="payment" required>
                                <option value="">-- Select --</option>
                                <option value="Credit Card">Credit Card</option>
                                <option value="PayPal">PayPal</option>
                                <option value="Bank Transfer">Bank Transfer</option>
                            </select>
                        </div>
                        <div class="form-row full" id="card-details" style="display:none;">
                            <label for="checkout-card">Card number</label>
                            <input id="checkout-card" name="card" type="text" placeholder="1234 5678 9012 3456">
                            <label for="checkout-expiry">Expiry date</label>
                            <input id="checkout-expiry" name="expiry" type="text" placeholder="MM/YY">
                            <label for="checkout-cvv">CVV</label>
                            <input id="checkout-cvv" name="cvv" type="password" placeholder="123">
                        </div>
                        <div class="form-row full" id="paypal-details" style="display:none;">
                            <label for="checkout-paypal">PayPal email</label>
                            <input id="checkout-paypal" name="paypal" type="email" placeholder="you@example.com">
                        </div>
                        <div class="form-row full" id="bank-details" style="display:none;">
                            <label for="checkout-bank">Bank transfer reference</label>
                            <input id="checkout-bank" name="bank" type="text" placeholder="Invoice reference">
                        </div>
                        <div class="checkout-summary full">
                            <h4>Order summary</h4>
                            <ul id="checkout-summary-list" class="checkout-summary-list"></ul>
                            <div class="builder-total">
                                <span>Estimated total</span>
                                <span id="checkout-summary-total">£0</span>
                            </div>
                        </div>
                    </div>
                    <button class="pt-btn primary" type="submit">Pay now</button>
                    <p id="checkout-feedback" class="support-note" role="status" aria-live="polite">Your order request will be emailed to sale.PrecisionTech@gmail.com.</p>
                </form>
            </div>
            <div id="checkout-success" class="checkout-success is-hidden" role="status">
                <div class="checkout-success-badge">✓</div>
                <h4>Order request received</h4>
                <p>Your request is ready to send to our team.</p>
                <div class="checkout-success-details">
                    <p><strong>Reference:</strong> <span id="checkout-order-ref">PT-000000</span></p>
                    <p><strong>Payment:</strong> <span id="checkout-success-payment">Pending</span></p>
                    <p><strong>Destination:</strong> sale.PrecisionTech@gmail.com</p>
                </div>
                <button class="pt-btn primary" id="checkout-success-close" type="button">Close</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

function populateCheckoutSummary() {
    const list = document.getElementById("checkout-summary-list");
    const totalEl = document.getElementById("checkout-summary-total");
    if (!list || !totalEl) return;

    const cart = loadCart();
    list.innerHTML = "";

    if (cart.length === 0) {
        const item = document.createElement("li");
        item.textContent = "Your cart is empty.";
        list.appendChild(item);
        totalEl.textContent = "£0";
        return;
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const buildFee = cart.length > 0 ? 49 : 0;
    const total = subtotal + buildFee;

    cart.forEach((item) => {
        const entry = document.createElement("li");
        entry.textContent = `${item.qty} × ${item.name} — £${item.price * item.qty}`;
        list.appendChild(entry);
    });

    totalEl.textContent = `£${total}`;
}

function initCheckout() {
    const btn = document.getElementById("cart-checkout");
    if (!btn) return;

    createCheckoutModal();

    const modal = document.getElementById("checkout-modal");
    const closeBtn = document.getElementById("checkout-close");
    const form = document.getElementById("checkout-form");
    const feedback = document.getElementById("checkout-feedback");
    const paymentSelect = document.getElementById("checkout-payment");
    const cardDetails = document.getElementById("card-details");
    const paypalDetails = document.getElementById("paypal-details");
    const bankDetails = document.getElementById("bank-details");
    const formPane = document.getElementById("checkout-form-pane");
    const successPane = document.getElementById("checkout-success");
    const orderRefEl = document.getElementById("checkout-order-ref");
    const successPaymentEl = document.getElementById("checkout-success-payment");
    const successCloseBtn = document.getElementById("checkout-success-close");

    const resetCheckoutView = () => {
        if (form) {
            form.reset();
        }
        if (formPane) {
            formPane.classList.remove("is-hidden");
        }
        if (successPane) {
            successPane.classList.add("is-hidden");
        }
        if (feedback) {
            feedback.textContent = "Your order request will be emailed to sale.PrecisionTech@gmail.com.";
        }
        if (paymentSelect) {
            paymentSelect.value = "";
        }
        if (cardDetails) {
            cardDetails.style.display = "none";
        }
        if (paypalDetails) {
            paypalDetails.style.display = "none";
        }
        if (bankDetails) {
            bankDetails.style.display = "none";
        }
    };

    btn.addEventListener("click", () => {
        const cart = loadCart();
        if (cart.length === 0) {
            alert("Your cart is empty.");
            return;
        }

        populateCheckoutSummary();
        resetCheckoutView();
        modal.classList.remove("hidden");
    });

    if (paymentSelect) {
        const updatePaymentFields = () => {
            const value = paymentSelect.value;
            if (cardDetails) {
                cardDetails.style.display = value === "Credit Card" ? "block" : "none";
            }
            if (paypalDetails) {
                paypalDetails.style.display = value === "PayPal" ? "block" : "none";
            }
            if (bankDetails) {
                bankDetails.style.display = value === "Bank Transfer" ? "block" : "none";
            }
        };

        paymentSelect.addEventListener("change", updatePaymentFields);
        paymentSelect.addEventListener("input", updatePaymentFields);
        updatePaymentFields();
    }

    if (closeBtn) {
        closeBtn.addEventListener("click", () => {
            modal.classList.add("hidden");
            resetCheckoutView();
        });
    }

    if (modal) {
        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                modal.classList.add("hidden");
                resetCheckoutView();
            }
        });
    }

    if (successCloseBtn) {
        successCloseBtn.addEventListener("click", () => {
            modal.classList.add("hidden");
            resetCheckoutView();
        });
    }

    if (form) {
        form.addEventListener("submit", (event) => {
            event.preventDefault();

            const cart = loadCart();
            if (cart.length === 0) {
                if (feedback) {
                    feedback.textContent = "Your cart is empty. Add a system before checking out.";
                }
                return;
            }

            const storedUser = localStorage.getItem(USER_KEY);
            const user = storedUser ? JSON.parse(storedUser) : null;
            const fullName = form.querySelector("#checkout-name").value.trim();
            const email = form.querySelector("#checkout-email").value.trim();
            const address = form.querySelector("#checkout-address").value.trim();
            const city = form.querySelector("#checkout-city").value.trim();
            const postcode = form.querySelector("#checkout-postcode").value.trim();
            const country = form.querySelector("#checkout-country").value.trim();
            const phone = form.querySelector("#checkout-phone").value.trim();
            const payment = form.querySelector("#checkout-payment").value;
            const card = form.querySelector("#checkout-card")?.value.trim() || "Not provided";
            const expiry = form.querySelector("#checkout-expiry")?.value.trim() || "Not provided";
            const cvv = form.querySelector("#checkout-cvv")?.value.trim() || "Not provided";
            const paypal = form.querySelector("#checkout-paypal")?.value.trim() || "Not provided";
            const bank = form.querySelector("#checkout-bank")?.value.trim() || "Not provided";

            const lines = cart.map((item) => `${item.qty} × ${item.name} — £${item.price * item.qty}`);
            const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
            const buildFee = cart.length > 0 ? 49 : 0;
            const total = subtotal + buildFee;

            const subject = `Precision Tech Order — ${fullName || "Customer"}`;
            const orderRef = `PT-${Math.floor(Date.now() / 1000).toString(36).toUpperCase()}`;
            const body = [
                "Hello Precision Tech team,",
                "",
                "A new order request has been submitted.",
                "",
                "Order details:",
                ...lines,
                "",
                `Subtotal: £${subtotal}`,
                `Build & setup: £${buildFee}`,
                `Total: £${total}`,
                "",
                "Shipping details:",
                `Name: ${fullName || "Not provided"}`,
                `Email: ${email || "Not provided"}`,
                `Address: ${address || "Not provided"}`,
                `City: ${city || "Not provided"}`,
                `Postcode: ${postcode || "Not provided"}`,
                `Country: ${country || "Not provided"}`,
                `Phone: ${phone || "Not provided"}`,
                `Payment method: ${payment}`,
                `Card details: ${payment === "Credit Card" ? `${card} | Expiry: ${expiry} | CVV: ${cvv}` : "Not required"}`,
                `PayPal email: ${payment === "PayPal" ? paypal : "Not required"}`,
                `Bank reference: ${payment === "Bank Transfer" ? bank : "Not required"}`,
                "",
                user ? `Signed in customer: ${user.name} (${user.email})` : "Signed in customer: Not provided",
                "",
                "Please confirm stock, shipping, and next steps.",
            ].join("\n");

            window.location.href = buildMailtoLink("sale.PrecisionTech@gmail.com", subject, body);
            if (feedback) {
                feedback.textContent = "Opening your email app with the order request…";
            }
            if (orderRefEl) {
                orderRefEl.textContent = orderRef;
            }
            if (successPaymentEl) {
                successPaymentEl.textContent = payment || "Pending";
            }
            if (formPane) {
                formPane.classList.add("is-hidden");
            }
            if (successPane) {
                successPane.classList.remove("is-hidden");
            }

            localStorage.removeItem(CART_KEY);
            updateCartCount([]);
            if (typeof renderCart === "function") {
                renderCart();
            }
        });
    }
}

// Init

document.addEventListener("DOMContentLoaded", () => {
    const cart = loadCart();
    updateCartCount(cart);
    initLogin();
    initAddToCartButtons();
    initBuilder();
    renderCart();
    initProductPage();
    initSupportForm();
    initCheckout();
});
