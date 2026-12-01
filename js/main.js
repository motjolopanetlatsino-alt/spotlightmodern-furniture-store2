
const WHATSAPP_NUMBER = "26658174686";

const products = [
  {id:1,name:"Modern Armchair",category:"Sofas",price:12999,rating:"4.5",reviews:120,image:"https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=600&auto=format&fit=crop&q=85"},
  {id:2,name:"King Size Bed",category:"Beds",price:34999,rating:"4.8",reviews:98,image:"https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600&auto=format&fit=crop&q=85"},
  {id:3,name:"Dining Table Set",category:"Dining",price:28999,rating:"4.3",reviews:76,image:"https://images.unsplash.com/photo-1617806118233-18e1de247200?w=600&auto=format&fit=crop&q=85"},
  {id:4,name:"Storage Cabinet",category:"Storage",price:14999,rating:"4.4",reviews:64,image:"https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=600&auto=format&fit=crop&q=85"},
  {id:5,name:"Linen Sofa",category:"Sofas",price:42999,rating:"4.7",reviews:52,image:"https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&auto=format&fit=crop&q=85"},
  {id:6,name:"Minimal Study Desk",category:"Study",price:8999,rating:"4.2",reviews:41,image:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=600&auto=format&fit=crop&q=85"},
  {id:7,name:"Bedside Table",category:"Storage",price:5999,rating:"4.6",reviews:35,image:"https://images.unsplash.com/photo-1499933374294-4584851497cc?w=600&auto=format&fit=crop&q=85"},
  {id:8,name:"Accent Lounge Chair",category:"Sofas",price:10999,rating:"4.5",reviews:87,image:"https://images.unsplash.com/photo-1598300053653-1f9f1f6b8f3d?w=600&auto=format&fit=crop&q=85"}
];

const cart = new Map();
let category = "All";

const money = n => "M" + Number(n).toLocaleString("en-US");

const grid = document.getElementById("productGrid");
const cartRows = document.getElementById("cartRows");
const toastElement = document.getElementById("appToast");

const toast = toastElement
  ? bootstrap.Toast.getOrCreateInstance(toastElement, { delay: 1800 })
  : null;

function notify(message) {
  const toastMessage = document.getElementById("toastMessage");

  if (toastMessage) {
    toastMessage.textContent = message;
  }

  if (toast) toast.show();
  else console.log(message);
}

/* =========================
   RENDER PRODUCTS
========================= */

function renderProducts() {
  if (!grid) return;

  const searchInput = document.getElementById("searchInput");
  const q = searchInput
    ? searchInput.value.trim().toLowerCase()
    : "";

  const list = products.filter(p =>
    (category === "All" || p.category === category) &&
    (!q || `${p.name} ${p.category}`.toLowerCase().includes(q))
  );

  grid.innerHTML = list.map(p => `
    <article class="product-card">

      <div class="product-photo">
        <img
          src="${p.image}"
          alt="${p.name}"
          loading="lazy"
          onerror="this.onerror=null;this.src='https://placehold.co/600x450/f3f3f3/555?text=Furniture'"
        >

        <button
          class="wish-btn"
          data-wish="${p.id}"
          aria-label="Add ${p.name} to wishlist"
          type="button"
        >
          <i class="fa-regular fa-heart"></i>
        </button>
      </div>

      <h3 class="product-name">${p.name}</h3>

      <div class="product-rating">
        <i class="fa-solid fa-star"></i>
        ${p.rating}
        <span>(${p.reviews} reviews)</span>
      </div>

      <div class="product-bottom">
        <strong class="product-price">${money(p.price)}</strong>

        <button
          class="add-btn"
          data-add="${p.id}"
          aria-label="Add ${p.name} to cart"
          type="button"
        >
          <i class="fa-solid fa-cart-plus"></i>
        </button>
      </div>

    </article>
  `).join("");

  const emptyState = document.getElementById("emptyState");

  if (emptyState) {
    emptyState.classList.toggle("d-none", list.length > 0);
  }
}

/* =========================
   RENDER CART
========================= */

function renderCart() {
  const count = [...cart.values()].reduce((a, b) => a + b, 0);

  const total = [...cart.entries()].reduce((sum, [id, qty]) => {
    const product = products.find(p => p.id === id);
    return sum + (product ? product.price * qty : 0);
  }, 0);

  const cartBadge = document.getElementById("cartBadge");
  const cartCountText = document.getElementById("cartCountText");
  const cartTotal = document.getElementById("cartTotal");

  if (cartBadge) cartBadge.textContent = count;
  if (cartCountText) cartCountText.textContent = `${count} items`;
  if (cartTotal) cartTotal.textContent = `Total: ${money(total)}`;

  if (!cartRows) return;

  const rows = [...cart.entries()];

  cartRows.innerHTML = rows.length
    ? rows.map(([id, qty]) => {
        const p = products.find(x => x.id === id);

        if (!p) return "";

        return `
          <div class="cart-line">

            <img src="${p.image}" alt="${p.name}"
              onerror="this.onerror=null;this.src='https://placehold.co/100x100?text=Furniture'">

            <div class="cart-product-info">
              <b>${p.name}</b>
              <small>${money(p.price)} × ${qty}</small>
            </div>

            <div class="text-end">
              <b>${money(p.price * qty)}</b>

              <button
                class="remove d-block ms-auto"
                data-remove="${id}"
                type="button"
              >
                Remove
              </button>
            </div>

          </div>
        `;
      }).join("")
    : `
      <p class="text-muted small py-3">
        Your cart is empty. Explore our furniture collection to get started.
      </p>
    `;
}

/* =========================
   ADD PRODUCTS TO CART
========================= */

if (grid) {
  grid.addEventListener("click", e => {

    const add = e.target.closest("[data-add]");

    if (add) {
      const id = Number(add.dataset.add);

      cart.set(id, (cart.get(id) || 0) + 1);

      renderCart();
      notify("Furniture added to your cart");
    }

    const wish = e.target.closest("[data-wish]");

    if (wish) {
      wish.classList.toggle("active");

      wish.innerHTML = wish.classList.contains("active")
        ? '<i class="fa-solid fa-heart"></i>'
        : '<i class="fa-regular fa-heart"></i>';

      notify(
        wish.classList.contains("active")
          ? "Added to wishlist"
          : "Removed from wishlist"
      );
    }

  });
}

/* =========================
   REMOVE CART ITEMS
========================= */

if (cartRows) {
  cartRows.addEventListener("click", e => {
    const button = e.target.closest("[data-remove]");

    if (!button) return;

    cart.delete(Number(button.dataset.remove));

    renderCart();
    notify("Item removed from cart");
  });
}

/* =========================
   OPEN CART
========================= */

const cartOpen = document.getElementById("cartOpen");

if (cartOpen) {
  cartOpen.addEventListener("click", () => {
    const modal = document.getElementById("cartModal");

    if (modal) {
      bootstrap.Modal.getOrCreateInstance(modal).show();
    }
  });
}

/* =========================
   CATEGORY FILTER
========================= */

document.querySelectorAll(".category-card").forEach(btn => {

  btn.addEventListener("click", () => {

    category = btn.dataset.category || "All";

    document.querySelectorAll(".category-card").forEach(x => {
      x.classList.toggle("active", x === btn);
    });

    const searchInput = document.getElementById("searchInput");

    if (category !== "All" && searchInput) {
      searchInput.value = "";
    }

    renderProducts();

    const productsSection = document.getElementById("products");

    if (productsSection) {
      productsSection.scrollIntoView({
        behavior: "smooth"
      });
    }

  });

});

/* =========================
   SEARCH
========================= */

const searchForm = document.getElementById("searchForm");

if (searchForm) {
  searchForm.addEventListener("submit", e => {

    e.preventDefault();

    category = "All";

    document.querySelectorAll(".category-card").forEach(x => {
      x.classList.toggle("active", x.dataset.category === "All");
    });

    renderProducts();

    const productsSection = document.getElementById("products");

    if (productsSection) {
      productsSection.scrollIntoView({
        behavior: "smooth"
      });
    }

  });
}

const searchInput = document.getElementById("searchInput");

if (searchInput) {
  searchInput.addEventListener("input", renderProducts);
}

/* =========================
   SHOW ALL PRODUCTS
========================= */

const showAll = document.getElementById("showAll");

if (showAll) {
  showAll.addEventListener("click", () => {

    category = "All";

    if (searchInput) searchInput.value = "";

    document.querySelectorAll(".category-card").forEach(x => {
      x.classList.toggle("active", x.dataset.category === "All");
    });

    renderProducts();

  });
}

/* =========================
   WHATSAPP CHECKOUT
========================= */

const whatsappCheckout = document.getElementById("whatsappCheckout");

if (whatsappCheckout) {
  whatsappCheckout.addEventListener("click", () => {

    if (!cart.size) {
      notify("Your cart is empty");
      return;
    }

    const lines = [...cart.entries()].map(([id, qty]) => {
      const p = products.find(x => x.id === id);

      return `${p.name} x${qty} — ${money(p.price * qty)}`;
    });

    const total = [...cart.entries()].reduce((sum, [id, qty]) => {
      const p = products.find(x => x.id === id);
      return sum + (p ? p.price * qty : 0);
    }, 0);

    const message = `
Hello, I am interested in ordering these furniture items:

${lines.join("\n")}

Estimated total: ${money(total)}

Please confirm availability, payment options and delivery.
    `.trim();

    const whatsappURL =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");

  });
}

/* =========================
   FOOTER YEAR
========================= */

const yearElement = document.getElementById("year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

/* =========================
   INITIALIZE
========================= */

renderProducts();
renderCart();
