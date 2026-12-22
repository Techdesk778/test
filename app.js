let products = [
  { id: 1, name: "USB-C Cable", price: 9.99, stock: 15 },
  { id: 2, name: "Mechanical Keyboard", price: 59.00, stock: 4 },
  { id: 3, name: "Desk Lamp", price: 24.50, stock: 8 },
  { id: 4, name: "Webcam HD", price: 39.99, stock: 0 }
];

let cart = [];

const sectionInventory = document.getElementById("sectionInventory");
const sectionAdd = document.getElementById("sectionAdd");
const sectionCheckout = document.getElementById("sectionCheckout");

const navInventory = document.getElementById("navInventory");
const navAdd = document.getElementById("navAdd");
const navCheckout = document.getElementById("navCheckout");

const productGrid = document.getElementById("productGrid");
const productCount = document.getElementById("productCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartBadge = document.getElementById("cartBadge");
const checkoutBtn = document.getElementById("checkoutBtn");
const addProductForm = document.getElementById("addProductForm");
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.add("hidden"), 2500);
}

function switchPage(page) {
  sectionInventory.classList.add("hidden");
  sectionAdd.classList.add("hidden");
  sectionCheckout.classList.add("hidden");

  [navInventory, navAdd, navCheckout].forEach((btn) => {
    btn.className =
      "rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200";
    if (btn === navCheckout) btn.classList.add("flex", "items-center", "gap-2");
  });

  const activeClass =
    "rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white";

  switch (page) {
    case "add":
      sectionAdd.classList.remove("hidden");
      navAdd.className = activeClass;
      break;
    case "checkout":
      sectionCheckout.classList.remove("hidden");
      navCheckout.className = activeClass + " flex items-center gap-2";
      renderCart();
      break;
    case "inventory":
    default:
      sectionInventory.classList.remove("hidden");
      navInventory.className = activeClass;
      renderInventory();
      break;
  }
}

function getStockBadge(stock) {
  if (stock <= 0) {
    return `<span class="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">Out of stock</span>`;
  }
  if (stock <= 5) {
    return `<span class="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">Low: ${stock} left</span>`;
  }
  return `<span class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">In stock: ${stock}</span>`;
}

function getAvailableStock(product) {
  const inCart = cart.find((item) => item.productId === product.id);
  const reservedQty = inCart ? inCart.qty : 0;
  return Math.max(0, product.stock - reservedQty);
}

function renderInventory() {
  productCount.textContent = `${products.length} ${products.length === 1 ? "item" : "items"}`;

  if (products.length === 0) {
    productGrid.innerHTML = `<p class="text-sm text-slate-500">No products in inventory yet.</p>`;
    return;
  }

  productGrid.innerHTML = products
    .map((product) => {
      const available = getAvailableStock(product);
      const isDisabled = available <= 0;

      return `
        <article class="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div>
            <div class="mb-2 flex items-start justify-between gap-2">
              <h3 class="text-base font-semibold text-slate-900">${escapeHtml(product.name)}</h3>
              ${getStockBadge(available)}
            </div>
            <p class="text-lg font-bold text-slate-800">$${product.price.toFixed(2)}</p>
            <p class="mt-1 text-xs text-slate-500">Total stock: ${product.stock}</p>
          </div>
          <button
            type="button"
            onclick="addToCart(${product.id})"
            ${isDisabled ? "disabled" : ""}
            class="mt-4 w-full rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            ${isDisabled ? "Unavailable" : "Add to Cart"}
          </button>
        </article>
      `;
    })
    .join("");
}

function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const available = getAvailableStock(product);
  if (available <= 0) {
    showToast(`${product.name} is out of stock.`);
    return;
  }

  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ productId, qty: 1 });
  }

  updateCartBadge();
  renderInventory();
  showToast(`Added ${product.name} to cart.`);
}

function changeQty(productId, delta) {
  const product = products.find((p) => p.id === productId);
  const existing = cart.find((item) => item.productId === productId);
  if (!product || !existing) return;

  const nextQty = existing.qty + delta;

  if (nextQty <= 0) {
    cart = cart.filter((item) => item.productId !== productId);
  } else if (nextQty > product.stock) {
    showToast(`Only ${product.stock} in stock for ${product.name}.`);
    return;
  } else {
    existing.qty = nextQty;
  }

  updateCartBadge();
  renderCart();
  renderInventory();
}

function updateCartBadge() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.textContent = String(totalQty);
}

function renderCart() {
  if (cart.length === 0) {
    cartItems.innerHTML = `<p class="py-6 text-center text-sm text-slate-500">Your cart is empty.</p>`;
    cartTotal.textContent = "$0.00";
    checkoutBtn.disabled = true;
    return;
  }

  let total = 0;

  cartItems.innerHTML = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return "";

      const lineTotal = product.price * item.qty;
      total += lineTotal;

      return `
        <div class="flex items-center justify-between gap-4 py-3">
          <div>
            <p class="font-medium text-slate-900">${escapeHtml(product.name)}</p>
            <p class="text-xs text-slate-500">$${product.price.toFixed(2)} each</p>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              onclick="changeQty(${product.id}, -1)"
              class="h-7 w-7 rounded border border-slate-300 text-sm font-semibold hover:bg-slate-100"
            >
              -
            </button>
            <span class="w-6 text-center text-sm font-medium">${item.qty}</span>
            <button
              type="button"
              onclick="changeQty(${product.id}, 1)"
              class="h-7 w-7 rounded border border-slate-300 text-sm font-semibold hover:bg-slate-100"
            >
              +
            </button>
            <span class="ml-2 w-20 text-right text-sm font-semibold">$${lineTotal.toFixed(2)}</span>
          </div>
        </div>
      `;
    })
    .join("");

  cartTotal.textContent = `$${total.toFixed(2)}`;
  checkoutBtn.disabled = false;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

addProductForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("prodName").value.trim();
  const price = parseFloat(document.getElementById("prodPrice").value);
  const stock = parseInt(document.getElementById("prodStock").value, 10);

  if (!name || Number.isNaN(price) || price <= 0 || Number.isNaN(stock) || stock < 0) {
    showToast("Please enter valid product details.");
    return;
  }

  const nextId = products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;
  products.push({ id: nextId, name, price, stock });

  addProductForm.reset();
  updateCartBadge();
  showToast(`Saved "${name}" to inventory.`);
  switchPage("inventory");
});

checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) return;

  cart.forEach((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (product) {
      product.stock = Math.max(0, product.stock - item.qty);
    }
  });

  cart = [];
  updateCartBadge();
  renderCart();
  renderInventory();
  showToast("Checkout complete! Stock has been updated.");
});

navInventory.addEventListener("click", () => switchPage("inventory"));
navAdd.addEventListener("click", () => switchPage("add"));
navCheckout.addEventListener("click", () => switchPage("checkout"));

updateCartBadge();
renderInventory();