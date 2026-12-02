// ---- CONFIG: replace before launch ----
const WHATSAPP_NUMBER = "919999999999"; // TODO: real number, country code, no "+"
const PRODUCTS = [
  // TODO: confirm prices
  { id: "bloody-berry", name: "Bloody Berry", note: "Mixed berry. Wicked sweet.", price: 1499, accent: "#e5197a" },
  { id: "rose-reaper", name: "Rose Reaper", note: "Gulab, with a bite.", price: 1499, accent: "#c8262b" },
  { id: "orange-ogre", name: "Orange Ogre", note: "Sun-ripe orange.", price: 1499, accent: "#f07a1a" },
  { id: "mango-malice", name: "Mango Malice", note: "Alphonso. Unrepentant.", price: 1499, accent: "#f2b316" },
  { id: "sinful-sour", name: "Sinful Sour", note: "Green apple, extra sour.", price: 1499, accent: "#4d7a36" },
];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const inr = (n) => "₹" + n.toLocaleString("en-IN");

const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

let cart = store.get("paapi-cart") || {};

// ---- Products ----
$("[data-products]").innerHTML = PRODUCTS.map((p) => `
  <article class="card" style="--accent:${p.accent}">
    <div class="card__img">
      <img src="assets/products/${p.id}.jpg" alt="${p.name} tin" loading="lazy" />
      <img class="card__alt" src="assets/products/${p.id}-open.jpg" alt="" loading="lazy" aria-hidden="true" />
      <span class="card__tag">5% Vijaya</span>
    </div>
    <div class="card__body">
      <h3 class="card__name">${p.name}</h3>
      <p class="card__note">${p.note}</p>
      <div class="card__row">
        <span class="card__price">${inr(p.price)}</span>
        <button class="card__add" data-add="${p.id}">Add to cart</button>
      </div>
    </div>
  </article>`).join("");

$$("[data-add]").forEach((b) => b.addEventListener("click", () => {
  cart[b.dataset.add] = (cart[b.dataset.add] || 0) + 1;
  save();
  b.textContent = "Added ✓";
  b.classList.add("added");
  setTimeout(() => { b.textContent = "Add to cart"; b.classList.remove("added"); }, 1200);
}));

// ---- Cart ----
const drawer = $("[data-cart]");
const scrim = $("[data-scrim]");
function openCart() { drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); scrim.hidden = false; }
function closeCart() { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); scrim.hidden = true; }
$$("[data-open-cart]").forEach((b) => b.addEventListener("click", openCart));
$("[data-close-cart]").addEventListener("click", closeCart);
scrim.addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => e.key === "Escape" && closeCart());

function save() { store.set("paapi-cart", cart); render(); }

function render() {
  const lines = PRODUCTS.filter((p) => cart[p.id] > 0);
  const count = lines.reduce((n, p) => n + cart[p.id], 0);
  const total = lines.reduce((n, p) => n + cart[p.id] * p.price, 0);
  $$("[data-cart-count]").forEach((el) => (el.textContent = count));
  $("[data-cart-total]").textContent = inr(total);
  $("[data-cart-items]").innerHTML = lines.length
    ? lines.map((p) => `
      <div class="line">
        <img src="assets/products/${p.id}.jpg" alt="" />
        <div><div class="line__name">${p.name}</div><div class="line__price">${inr(p.price)}</div></div>
        <div class="qty">
          <button data-dec="${p.id}" aria-label="Decrease">−</button>
          <span>${cart[p.id]}</span>
          <button data-inc="${p.id}" aria-label="Increase">+</button>
        </div>
      </div>`).join("")
    : `<p class="cart__empty">Your cart is empty. No sins yet.</p>`;
  $$("[data-inc]").forEach((b) => b.onclick = () => { cart[b.dataset.inc]++; save(); });
  $$("[data-dec]").forEach((b) => b.onclick = () => { cart[b.dataset.dec]--; if (cart[b.dataset.dec] <= 0) delete cart[b.dataset.dec]; save(); });
  updateCheckout();
}

const rx = $("[data-rx]");
const city = $("[data-city]");
function updateCheckout() {
  const hasItems = Object.values(cart).some((q) => q > 0);
  $("[data-checkout]").disabled = !(hasItems && rx.checked);
}
rx.addEventListener("change", updateCheckout);

$("[data-checkout]").addEventListener("click", () => {
  const lines = PRODUCTS.filter((p) => cart[p.id] > 0);
  const total = lines.reduce((n, p) => n + cart[p.id] * p.price, 0);
  const msg = [
    "Hi Paapi! I'd like to order:",
    ...lines.map((p) => `• ${p.name} × ${cart[p.id]} — ${inr(p.price * cart[p.id])}`),
    `Total: ${inr(total)}`,
    `City: ${city.value}`,
    "I'll share my prescription here (or need a doctor consult).",
  ].join("\n");
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});

// Generic WhatsApp links
$$("[data-wa-link]").forEach((a) => {
  a.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi Paapi! I have a question.")}`;
  a.target = "_blank";
  a.rel = "noopener";
});

// ---- Hero video: respect reduced motion ----
const heroVideo = $("[data-hero-video]");
if (heroVideo && matchMedia("(prefers-reduced-motion: reduce)").matches) {
  heroVideo.removeAttribute("autoplay");
  heroVideo.pause();
}

// ---- Age gate ----
const gate = $("[data-gate]");
if (!store.get("paapi-21")) gate.hidden = false;
$("[data-gate-yes]").addEventListener("click", () => { store.set("paapi-21", true); gate.hidden = true; });

render();
