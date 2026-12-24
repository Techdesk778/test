// ==========================================
// 1. DATA: Arrays of Objects + Set
// ==========================================

// Store catalog (Array of product Objects)
const products = [
  { id: 1, name: "Wireless Mouse", price: 25, category: "gaming" },
  { id: 2, name: "USB-C Hub", price: 40, category: "tech" },
  { id: 3, name: "Desk Lamp", price: 30, category: "lighting" },
  { id: 4, name: "Mechanical Keycap Set", price: 20, category: "gaming" }
];

// Shopping cart (starts empty)
const cart = [];

// Unique categories (Set automatically blocks duplicates)
const categories = new Set(["gaming", "tech", "lighting"]);

// Discount state
let discountRate = 0;

// ==========================================
// 2. DOM ELEMENTS
// ==========================================
const productGrid = document.getElementById("productGrid");
const categoryBadges = document.getElementById("categoryBadges");
const cartList = document.getElementById("cartList");
const cartCount = document.getElementById("cartCount");

const subtotalText = document.getElementById("subtotalText");
const discountText = document.getElementById("discountText");
const totalText = document.getElementById("totalText");

const newProductName = document.getElementById("newProductName");
const newProductPrice = document.getElementById("newProductPrice");
const newProductCategory = document.getElementById("newProductCategory");
const addProductBtn = document.getElementById("addProductBtn");
const productError = document.getElementById("productError");

const promoInput = document.getElementById("promoInput");
const applyPromoBtn = document.getElementById("applyPromoBtn");
const promoMessage = document.getElementById("promoMessage");
const checkoutBtn = document.getElementById("checkoutBtn");

// ==========================================
// 3. RENDER FUNCTIONS
// ==========================================

function renderCategories() {
  categoryBadges.innerHTML = "";
  categories.forEach((cat) => {
    const badge = document.createElement("span");
    badge.className = "bg-slate-800 border border-slate-700 text-slate-300 text-xs px-3 py-1 rounded-full capitalize";
    badge.textContent = cat;
    categoryBadges.appendChild(badge);
  });
}

function renderProducts() {
  productGrid.innerHTML = "";

  products.forEach((product, index) => {
    const card = document.createElement("div");
    card.className = "bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4";

    card.innerHTML = `
      <div>
        <span class="text-xs uppercase tracking-wider text-sky-400 font-semibold">${product.category}</span>
        <h3 class="text-base font-bold mt-1">${product.name}</h3>
        <p class="text-slate-300 font-semibold mt-1">$${product.price.toFixed(2)}</p>
      </div>
      <div class="flex gap-2">
        <button
          onclick="addToCart(${product.id})"
          class="flex-1 bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm py-2 rounded-lg transition"
        >
          Add to Cart
        </button>
        <button
          onclick="deleteStoreProduct(${index})"
          title="Remove product"
          class="bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white text-xs px-3 py-2 rounded-lg transition"
        >
          ✕
        </button>
      </div>
    `;

    productGrid.appendChild(card);
  });
}

function renderCart() {
  cartList.innerHTML = "";
  cartCount.textContent = cart.length;

  if (cart.length === 0) {
    cartList.innerHTML = `<p class="text-sm text-slate-500">Your cart is empty.</p>`;
  } else {
    cart.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "flex items-center justify-between bg-slate-800/70 rounded-lg px-3 py-2.5";

      row.innerHTML = `
        <div>
          <p class="text-sm font-medium">${item.name}</p>
          <p class="text-xs text-slate-400">$${item.price.toFixed(2)}</p>
        </div>
        <button
          onclick="removeFromCart(${index})"
          class="text-xs bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white px-2.5 py-1 rounded-md transition"
        >
          Remove
        </button>
      `;

      cartList.appendChild(row);
    });
  }

  // Calculate Totals
  const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
  const discount = subtotal * discountRate;
  const total = subtotal - discount;

  subtotalText.textContent = `$${subtotal.toFixed(2)}`;
  discountText.textContent = `-$${discount.toFixed(2)}`;
  totalText.textContent = `$${total.toFixed(2)}`;
}

// ==========================================
// 4. ACTIONS (.trim(), .push(), .splice())
// ==========================================

// Add an existing product to the cart using .push()
function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  cart.push({
    id: product.id,
    name: product.name,
    price: product.price
  });

  renderCart();
}

// Remove an item from the cart using .splice(index, 1)
function removeFromCart(index) {
  cart.splice(index, 1);
  renderCart();
}

// Remove a product from the store using .splice(index, 1)
function deleteStoreProduct(index) {
  products.splice(index, 1);
  renderProducts();
}

// Add a brand new product to the store using .trim() and .push()
addProductBtn.addEventListener("click", () => {
  const cleanName = newProductName.value.trim();
  const cleanCategory = newProductCategory.value.trim().toLowerCase() || "general";
  const price = Number(newProductPrice.value);

  // Guard against blank or spaces-only input
  if (cleanName === "") {
    productError.textContent = "Product name cannot be empty or just spaces!";
    return;
  }

  if (isNaN(price) || price <= 0) {
    productError.textContent = "Please enter a valid price greater than 0.";
    return;
  }

  productError.textContent = "";

  const nextId = products.length > 0 ? products[products.length - 1].id + 1 : 1;

  // Push new product object to the products array
  products.push({
    id: nextId,
    name: cleanName,
    price: price,
    category: cleanCategory
  });

  // Add category to Set (duplicates ignored automatically)
  categories.add(cleanCategory);

  // Clear inputs and re-render
  newProductName.value = "";
  newProductPrice.value = "";
  newProductCategory.value = "";

  renderCategories();
  renderProducts();
});

// Validate promo code using .trim() and .toUpperCase()
applyPromoBtn.addEventListener("click", () => {
  const cleanPromo = promoInput.value.trim().toUpperCase();

  if (cleanPromo === "SAVE10") {
    discountRate = 0.1;
    promoMessage.textContent = "SAVE10 applied! You get 10% off.";
    promoMessage.className = "text-xs mt-2 text-emerald-400";
  } else if (cleanPromo === "") {
    discountRate = 0;
    promoMessage.textContent = "Please enter a promo code.";
    promoMessage.className = "text-xs mt-2 text-rose-400";
  } else {
    discountRate = 0;
    promoMessage.textContent = `"${cleanPromo}" is not a valid code.`;
    promoMessage.className = "text-xs mt-2 text-rose-400";
  }

  renderCart();
});

// Simple checkout action
checkoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Your cart is empty! Add something first.");
    return;
  }

  alert(`Order placed for ${cart.length} item(s)! Total: ${totalText.textContent}`);
  cart.splice(0, cart.length); // Clear cart using .splice()
  discountRate = 0;
  promoInput.value = "";
  promoMessage.textContent = "";
  renderCart();
});

// ==========================================
// 5. INITIALIZE PAGE
// ==========================================
renderCategories();
renderProducts();
renderCart();