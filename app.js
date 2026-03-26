// app.js

let cart = [];

// ---------- Cart storage ----------
function loadCart() {
  try {
    const stored = localStorage.getItem("novacart-cart");
    if (stored) cart = JSON.parse(stored);
  } catch (e) {
    cart = [];
  }
}

function saveCart() {
  try {
    localStorage.setItem("novacart-cart", JSON.stringify(cart));
  } catch (e) {}
}

// ---------- Helpers ----------
function formatINR(amount) {
  return "₹" + amount.toLocaleString("en-IN");
}

function updateCartCount() {
  const countSpan = document.getElementById("cart-count");
  if (!countSpan) return;
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  countSpan.textContent = totalItems;
}

function addToCart(id, name, price) {
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, qty: 1 });
  }
  saveCart();
  updateCartCount();
  renderCart();
  renderCheckoutSummary();
}

// ---------- Product page (index.html) ----------
function setupProductPage() {
  const addButtons = document.querySelectorAll(".add-to-cart");
  if (addButtons.length === 0) return;

  addButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const name = btn.dataset.name;
      const price = Number(btn.dataset.price);
      addToCart(id, name, price);
    });
  });

  function applySearch(term) {
    const value = term.toLowerCase().trim();
    document.querySelectorAll(".product-card").forEach((card) => {
      const name = card.dataset.name.toLowerCase();
      const category = card.dataset.category.toLowerCase();
      if (name.includes(value) || category.includes(value) || value === "") {
        card.classList.remove("hidden");
      } else {
        card.classList.add("hidden");
      }
    });
  }

  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const searchFormMobile = document.getElementById("search-form-mobile");
  const searchInputMobile = document.getElementById("search-input-mobile");

  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      applySearch(searchInput.value);
    });
    searchInput.addEventListener("input", (e) => applySearch(e.target.value));
  }

  if (searchFormMobile && searchInputMobile) {
    searchFormMobile.addEventListener("submit", (e) => {
      e.preventDefault();
      applySearch(searchInputMobile.value);
    });
    searchInputMobile.addEventListener("input", (e) => applySearch(e.target.value));
  }

  // Mobile nav toggle
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
    });
  }
}

// ---------- Cart page (cart.html) ----------
function renderCart() {
  const cartEmpty = document.getElementById("cart-empty");
  const cartContent = document.getElementById("cart-content");
  const cartItemsContainer = document.getElementById("cart-items");
  const subtotalEl = document.getElementById("cart-subtotal");

  if (!cartItemsContainer || !subtotalEl) return;

  if (cart.length === 0) {
    if (cartEmpty) cartEmpty.classList.remove("hidden");
    if (cartContent) cartContent.classList.add("hidden");
    subtotalEl.textContent = formatINR(0);
    cartItemsContainer.innerHTML = "";
    return;
  }

  if (cartEmpty) cartEmpty.classList.add("hidden");
  if (cartContent) cartContent.classList.remove("hidden");

  cartItemsContainer.innerHTML = "";
  let subtotal = 0;

  cart.forEach((item) => {
    const lineTotal = item.price * item.qty;
    subtotal += lineTotal;

    const div = document.createElement("div");
    div.className =
      "flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl border border-[#2f2f2f] bg-[#111111] p-3";

    div.innerHTML = `
      <div>
        <p class="font-semibold text-[#f8f5ef] text-sm">${item.name}</p>
        <p class="text-[11px] text-[#b5afa5]">Price: ${formatINR(item.price)}</p>
      </div>
      <div class="flex items-center gap-3">
        <div class="flex items-center gap-1 border border-[#3a3a3a] rounded-full px-2 py-1 text-xs">
          <button class="qty-minus px-2">−</button>
          <span class="min-w-[1.5rem] text-center">${item.qty}</span>
          <button class="qty-plus px-2">+</button>
        </div>
        <p class="font-semibold text-[#f8f5ef] text-xs">${formatINR(lineTotal)}</p>
        <button class="remove-item text-[11px] text-red-300 hover:text-red-200 underline">Remove</button>
      </div>
    `;

    div.querySelector(".qty-minus").addEventListener("click", () => {
      if (item.qty > 1) {
        item.qty -= 1;
      } else {
        cart = cart.filter((c) => c.id !== item.id);
      }
      saveCart();
      updateCartCount();
      renderCart();
      renderCheckoutSummary();
    });

    div.querySelector(".qty-plus").addEventListener("click", () => {
      item.qty += 1;
      saveCart();
      updateCartCount();
      renderCart();
      renderCheckoutSummary();
    });

    div.querySelector(".remove-item").addEventListener("click", () => {
      cart = cart.filter((c) => c.id !== item.id);
      saveCart();
      updateCartCount();
      renderCart();
      renderCheckoutSummary();
    });

    cartItemsContainer.appendChild(div);
  });

  subtotalEl.textContent = formatINR(subtotal);
}

// ---------- Checkout summary (checkout.html) ----------
function renderCheckoutSummary() {
  const itemsContainer = document.getElementById("checkout-summary-items");
  const subtotalEl = document.getElementById("checkout-subtotal");
  const totalEl = document.getElementById("checkout-total");

  if (!itemsContainer || !subtotalEl || !totalEl) return;

  itemsContainer.innerHTML = "";
  let subtotal = 0;

  if (cart.length === 0) {
    itemsContainer.innerHTML =
      '<p class="text-[#b5afa5] text-xs">No items in cart. Add products from the home page.</p>';
    subtotalEl.textContent = formatINR(0);
    totalEl.textContent = formatINR(0);
    return;
  }

  cart.forEach((item) => {
    const lineTotal = item.price * item.qty;
    subtotal += lineTotal;

    const row = document.createElement("div");
    row.className = "flex justify-between gap-3";
    row.innerHTML = `
      <div>
        <p class="text-[#f8f5ef]">${item.name}</p>
        <p class="text-[11px] text-[#b5afa5]">Qty: ${item.qty}</p>
      </div>
      <p class="text-[#f8f5ef]">${formatINR(lineTotal)}</p>
    `;
    itemsContainer.appendChild(row);
  });

  subtotalEl.textContent = formatINR(subtotal);
  const shipping = cart.length > 0 ? 99 : 0;
  totalEl.textContent = formatINR(subtotal + shipping);
}

// ---------- Contact form ----------
function setupContactForm() {
  const form = document.getElementById("contact-form");
  const success = document.getElementById("contact-success");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (success) {
      success.classList.remove("hidden");
      setTimeout(() => success.classList.add("hidden"), 4000);
    }
    form.reset();
  });
}

// ---------- Order tracking ----------
function setupOrderTracking() {
  const form = document.getElementById("order-form");
  const statusBox = document.getElementById("order-status");
  const statusText = document.getElementById("order-status-text");
  const timeline = document.getElementById("order-timeline");
  const lastInfo = document.getElementById("last-order-info");
  const orderInput = document.getElementById("order-id-input");

  if (!form) return;

  // Prefill with last order ID if available
  const lastOrderId = localStorage.getItem("novacart-last-order-id");
  if (lastOrderId && orderInput && lastInfo) {
    orderInput.value = lastOrderId;
    lastInfo.textContent = `Last placed order ID: ${lastOrderId}`;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!orderInput) return;

    const orderId = orderInput.value.trim();
    if (!orderId) return;

    const lastDigit = parseInt(orderId.replace(/\D/g, "").slice(-1) || "0", 10);

    let status;
    let steps;

    if (lastDigit <= 3) {
      status = "Your order is confirmed and getting packed.";
      steps = ["Order placed", "Order confirmed", "Packing in progress"];
    } else if (lastDigit <= 6) {
      status = "Your order has been shipped and is on the way.";
      steps = ["Order placed", "Order confirmed", "Packed", "Shipped"];
    } else {
      status = "Your order is out for delivery. It will arrive soon.";
      steps = ["Order placed", "Order confirmed", "Packed", "Shipped", "Out for delivery"];
    }

    if (statusText && timeline && statusBox) {
      statusText.textContent = status;
      timeline.innerHTML = "";
      steps.forEach((step, index) => {
        const li = document.createElement("li");
        li.className = "flex items-center gap-2";
        li.innerHTML = `
          <span class="h-2 w-2 rounded-full ${
            index === steps.length - 1 ? "bg-[#f0ebe1]" : "bg-[#3a3a3a]"
          }"></span>
          <span>${step}</span>
        `;
        timeline.appendChild(li);
      });
      statusBox.classList.remove("hidden");
    }
  });
}

// ---------- Checkout form & popup ----------
function generateOrderId() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const random = Math.floor(Math.random() * 9000) + 1000;
  return `NC-${y}${m}${d}-${random}`;
}

function setupCheckout() {
  const form = document.getElementById("checkout-form");
  if (!form) return;

  const popup = document.getElementById("order-popup");
  const popupClose = document.getElementById("popup-close");
  const popupTrack = document.getElementById("popup-track");

  const orderIdSpan = document.getElementById("popup-order-id");
  const nameSpan = document.getElementById("popup-customer-name");
  const emailSpan = document.getElementById("popup-customer-email");
  const paymentSpan = document.getElementById("popup-payment-method");
  const totalSpan = document.getElementById("popup-total");
  const itemsContainer = document.getElementById("popup-items");
  const success = document.getElementById("checkout-success");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty. Please add products before placing an order.");
      return;
    }

    const nameInput = document.getElementById("checkout-name");
    const emailInput = document.getElementById("checkout-email");
    const paymentSelect = document.getElementById("checkout-payment");

    const name = nameInput ? nameInput.value.trim() : "";
    const email = emailInput ? emailInput.value.trim() : "";
    const paymentText =
      paymentSelect && paymentSelect.options[paymentSelect.selectedIndex]
        ? paymentSelect.options[paymentSelect.selectedIndex].text
        : "";

    let subtotal = 0;
    cart.forEach((item) => (subtotal += item.price * item.qty));
    const shipping = cart.length > 0 ? 99 : 0;
    const total = subtotal + shipping;

    const orderId = generateOrderId();

    if (orderIdSpan) orderIdSpan.textContent = orderId;
    if (nameSpan) nameSpan.textContent = name;
    if (emailSpan) emailSpan.textContent = email;
    if (paymentSpan) paymentSpan.textContent = paymentText;
    if (totalSpan) totalSpan.textContent = formatINR(total);

    if (itemsContainer) {
      itemsContainer.innerHTML = "";
      cart.forEach((item) => {
        const p = document.createElement("p");
        p.textContent = `${item.name} × ${item.qty} = ${formatINR(
          item.price * item.qty
        )}`;
        itemsContainer.appendChild(p);
      });
    }

    // Save last order ID for tracking page
    localStorage.setItem("novacart-last-order-id", orderId);

    if (popup) popup.classList.remove("hidden");
    if (success) {
      success.classList.remove("hidden");
      setTimeout(() => success.classList.add("hidden"), 5000);
    }

    // Clear cart
    cart = [];
    saveCart();
    updateCartCount();
    renderCart();
    renderCheckoutSummary();

    form.reset();
  });

  if (popupClose && popup) {
    popupClose.addEventListener("click", () => {
      popup.classList.add("hidden");
    });
  }

  if (popupTrack && popup) {
    popupTrack.addEventListener("click", () => {
      popup.classList.add("hidden");
      window.location.href = "order-tracking.html";
    });
  }
}

// ---------- Init ----------
document.addEventListener("DOMContentLoaded", () => {
  loadCart();
  updateCartCount();
  renderCart();
  renderCheckoutSummary();
  setupProductPage();
  setupContactForm();
  setupOrderTracking();
  setupCheckout();

  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();
});
