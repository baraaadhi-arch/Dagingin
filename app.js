const products = [
  [1, "Ribeye Premium", "Sapi", "Marbling lembut, cocok untuk steak.", 165000, "250 g", "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=700&q=80"],
  [2, "Shortplate Slice", "Sapi", "Irisan tipis untuk yakiniku dan grill.", 89000, "500 g", "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=80"],
  [3, "Paha Ayam Fillet", "Ayam", "Tanpa tulang, juicy dan serbaguna.", 48000, "500 g", "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=700&q=80"],
  [4, "Kambing Guling", "Kambing", "Potongan pilihan, empuk dan gurih.", 125000, "500 g", "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=700&q=80"],
  [5, "Daging Rendang", "Sapi", "Potongan has dalam siap dimasak.", 112000, "500 g", "https://images.unsplash.com/photo-1603048297172-c92544798d5a?auto=format&fit=crop&w=700&q=80"],
  [6, "Dada Ayam Organik", "Ayam", "Daging dada bersih, tinggi protein.", 56000, "500 g", "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=700&q=80"],
  [7, "Iga Sapi Pilihan", "Sapi", "Pas untuk sop, bakar, atau BBQ.", 138000, "500 g", "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=80"],
  [8, "Daging Kambing", "Kambing", "Segar dan siap jadi menu favorit.", 118000, "500 g", "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=700&q=80"]
].map(([id, name, category, description, price, unit, image]) =>
  ({ id, name, category, description, price, unit, image }));

const cartKey = "dagingin-cart";
const cartCount = document.querySelector("#cart-count");
const toast = document.querySelector("#toast");
const productGrid = document.querySelector("#product-grid");
const cartItems = document.querySelector("#cart-items");
let toastTimer;

const price = (value) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(value);

function readCart() {
  const saved = JSON.parse(localStorage.getItem(cartKey) || "{}");
  return new Map(Object.entries(saved).map(([id, quantity]) => [+id, +quantity])
    .filter(([id, quantity]) => products.some((item) => item.id === id)
      && Number.isInteger(quantity) && quantity > 0));
}

function saveCart(cart) {
  localStorage.setItem(cartKey, JSON.stringify(Object.fromEntries(cart)));
}

function updateCount(cart = readCart()) {
  if (cartCount) cartCount.textContent = [...cart.values()].reduce((sum, n) => sum + n, 0);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2500);
}

function renderProducts() {
  const category = document.querySelector(".filter-button.active").dataset.category;
  const query = document.querySelector("#product-search").value.trim().toLowerCase();
  const shown = products.filter((item) =>
    (category === "Semua" || item.category === category)
    && `${item.name} ${item.category}`.toLowerCase().includes(query));

  productGrid.innerHTML = shown.map((item) => `
    <article class="product-card">
      <div class="product-photo"><img src="${item.image}" alt="${item.name}" loading="lazy"></div>
      <div class="product-info">
        <span class="product-category">${item.category}</span>
        <h3>${item.name}</h3><p class="product-description">${item.description}</p>
        <div class="product-bottom">
          <span class="product-price">${price(item.price)} <small>/ ${item.unit}</small></span>
          <button class="add-button" type="button" data-add="${item.id}">+ Tambah</button>
        </div>
      </div>
    </article>`).join("");
  document.querySelector("#empty-state").hidden = shown.length > 0;
}

function renderCart() {
  const cart = readCart(), entries = [...cart];
  const total = entries.reduce((sum, [id, quantity]) =>
    sum + products.find((item) => item.id === id).price * quantity, 0);
  updateCount(cart);
  document.querySelector("#item-count").textContent = `(${[...cart.values()].reduce((a, b) => a + b, 0)} item)`;
  document.querySelector("#cart-subtotal").textContent = price(total);
  document.querySelector("#cart-total").textContent = price(total);
  cartItems.innerHTML = entries.map(([id, quantity]) => {
    const item = products.find((product) => product.id === id);
    return `<article class="cart-page-item">
      <img src="${item.image}" alt="${item.name}">
      <div class="cart-page-item-info"><span class="product-category">${item.category}</span>
        <h3>${item.name}</h3><p>${price(item.price)} / ${item.unit}</p>
        <div class="quantity-control">
          <button type="button" data-id="${id}" data-step="-1" aria-label="Kurangi">−</button>
          <span>${quantity}</span>
          <button type="button" data-id="${id}" data-step="1" aria-label="Tambah">+</button>
        </div>
      </div>
      <button class="remove-item" type="button" data-id="${id}" data-remove>Hapus</button>
    </article>`;
  }).join("");
  document.querySelector("#cart-layout").hidden = entries.length === 0;
  document.querySelector("#cart-empty").hidden = entries.length > 0;
}

if (productGrid) {
  renderProducts();
  document.querySelector("#product-search").addEventListener("input", renderProducts);
  document.querySelector(".filters").addEventListener("click", (event) => {
    const button = event.target.closest(".filter-button");
    if (!button) return;
    document.querySelector(".filter-button.active").classList.remove("active");
    button.classList.add("active");
    renderProducts();
  });
  productGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (!button) return;
    const item = products.find((product) => product.id === Number(button.dataset.add));
    const cart = readCart();
    cart.set(item.id, (cart.get(item.id) || 0) + 1);
    saveCart(cart);
    updateCount(cart);
    showToast(`${item.name} ditambahkan ke keranjang`);
  });
  updateCount();
}

if (cartItems) {
  renderCart();
  cartItems.addEventListener("click", (event) => {
    const button = event.target.closest("[data-id]");
    if (!button) return;
    const cart = readCart(), id = Number(button.dataset.id);
    if (button.hasAttribute("data-remove")) cart.delete(id);
    else {
      const quantity = (cart.get(id) || 0) + Number(button.dataset.step);
      if (quantity) cart.set(id, quantity);
      else cart.delete(id);
    }
    saveCart(cart);
    renderCart();
  });
  document.querySelector("#checkout-form").addEventListener("submit", (event) => {
    event.preventDefault();
    showToast(`Pilihan ${new FormData(event.currentTarget).get("payment")} tersimpan untuk demo.`);
  });
}

window.addEventListener("storage", () => {
  updateCount();
  if (cartItems) renderCart();
});
