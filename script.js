// ---- CONFIG: replace before launch ----
const WHATSAPP_NUMBER = "917838843233"; // country code, no "+"
const PRODUCTS = [
  { id: "bloody-berry", name: "Bloody Berry", note: "Mixed berry. Wicked sweet.", accent: "#e5197a" },
  { id: "rose-reaper", name: "Rose Reaper", note: "Gulab, with a bite.", accent: "#c8262b" },
  { id: "orange-ogre", name: "Orange Ogre", note: "Sun-ripe orange.", accent: "#f07a1a" },
  { id: "mango-malice", name: "Mango Malice", note: "Alphonso. Unrepentant.", accent: "#f2b316" },
  { id: "sinful-sour", name: "Sinful Sour", note: "Green apple, extra sour.", accent: "#4d7a36" },
];

// ---- PRICING ----
// marketPerPiece = competitor price per piece. Observed: 5% = ₹180, 7% = ₹280
// (3.5% = ₹140). Others extrapolated at ~₹40 per 1% strength per piece.
const STRENGTHS = [
  { id: "3", label: "3%", marketPerPiece: 120 },
  { id: "5", label: "5%", marketPerPiece: 180 },
  { id: "7", label: "7%", marketPerPiece: 280 },
  { id: "10", label: "10%", marketPerPiece: 400 },
  { id: "12.5", label: "12.5%", marketPerPiece: 500 },
];
// List (struck-through) price = market + ₹350 per 7 pieces.
// Our price = market minus a pack discount that grows with pack size,
// so bigger (pricier) packs always save more. Week at 24% keeps 5% / 7 pcs at ₹960.
const LIST_UP_PER_7 = 350;
const PACKS = [
  { id: "trial", label: "Trial", pieces: 3, off: 0.15 },
  { id: "week", label: "1 Week", pieces: 7, off: 0.24 },
  { id: "fortnight", label: "Fortnight", pieces: 14, off: 0.30 },
  { id: "month", label: "1 Month", pieces: 30, off: 0.36 },
];
const DEFAULT = { strength: "5", pack: "week" };

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const inr = (n) => "₹" + n.toLocaleString("en-IN");
const byId = (list, id) => list.find((x) => x.id === id);

// Returns { sale, list, save } in ₹, rounded to the nearest ₹10
const r10 = (x) => Math.round(x / 10) * 10;
function quote(strengthId, packId) {
  const st = byId(STRENGTHS, strengthId), pk = byId(PACKS, packId);
  const market = st.marketPerPiece * pk.pieces;
  const list = r10(market + (LIST_UP_PER_7 * pk.pieces) / 7);
  const sale = r10(market * (1 - pk.off));
  return { sale, list, save: list - sale, pct: Math.round(((list - sale) / list) * 100) };
}
const priceOf = (st, pk) => quote(st, pk).sale;

const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

// Cart: { "flavour|strength|pack": qty }. Drops entries from the old format.
const parseKey = (k) => {
  const [f, st, pk] = k.split("|");
  const p = byId(PRODUCTS, f), s = byId(STRENGTHS, st), n = byId(PACKS, pk);
  return p && s && n ? { p, st: s, pk: n, price: priceOf(st, pk) } : null;
};
const saved = store.get("paapi-cart") || {};
let cart = Object.fromEntries(Object.entries(saved).filter(([k, q]) => parseKey(k) && q > 0));

// ---- Products ----
const chips = (group, pid, items, sel, label) => `
  <fieldset class="opt">
    <legend>${group === "strength" ? "Vijaya strength" : "Pack size"}</legend>
    <div class="opt__chips opt__chips--${items.length}">
      ${items.map((it) => `
        <label class="chip">
          <input type="radio" name="${pid}-${group}" value="${it.id}" ${it.id === sel ? "checked" : ""} />
          <span>${label(it)}</span>
        </label>`).join("")}
    </div>
  </fieldset>`;

$("[data-products]").innerHTML = PRODUCTS.map((p) => `
  <article class="card" style="--accent:${p.accent}" data-card="${p.id}">
    <div class="card__img">
      <img src="assets/products/${p.id}.jpg" alt="${p.name} tin" loading="lazy" />
      <img class="card__alt" src="assets/products/${p.id}-open.jpg" alt="" loading="lazy" aria-hidden="true" />
      <span class="card__tag" data-tag></span>
    </div>
    <div class="card__body">
      <h3 class="card__name">${p.name}</h3>
      <p class="card__note">${p.note}</p>
      ${chips("strength", p.id, STRENGTHS, DEFAULT.strength, (s) => s.label)}
      ${chips("pack", p.id, PACKS, DEFAULT.pack, (k) => `<b>${k.label}</b><small>${k.pieces} pcs</small>`)}
      <div class="card__row">
        <div class="card__pricebox">
          <div><span class="card__price" data-price></span> <s class="card__list" data-list></s></div>
          <small class="card__unit"><span class="card__save" data-save></span> · <span data-unit></span></small>
        </div>
        <button class="card__add" data-add>Add to cart</button>
      </div>
    </div>
  </article>`).join("");

function readCard(card) {
  return {
    f: card.dataset.card,
    st: $("input[name$='-strength']:checked", card).value,
    pk: $("input[name$='-pack']:checked", card).value,
  };
}
function refreshCard(card) {
  const { st, pk } = readCard(card);
  const { sale, list, save, pct } = quote(st, pk);
  $("[data-price]", card).textContent = inr(sale);
  $("[data-list]", card).textContent = inr(list);
  $("[data-save]", card).textContent = `Save ${inr(save)} (${pct}% off)`;
  $("[data-unit]", card).textContent = `${inr(Math.round(sale / byId(PACKS, pk).pieces))}/piece`;
  $("[data-tag]", card).textContent = `${byId(STRENGTHS, st).label} Vijaya`;
}
$$("[data-card]").forEach((card) => {
  refreshCard(card);
  card.addEventListener("change", () => refreshCard(card));
  const b = $("[data-add]", card);
  b.addEventListener("click", () => {
    const { f, st, pk } = readCard(card);
    const key = `${f}|${st}|${pk}`;
    cart[key] = (cart[key] || 0) + 1;
    save();
    b.textContent = "Added ✓";
    b.classList.add("added");
    setTimeout(() => { b.textContent = "Add to cart"; b.classList.remove("added"); }, 1200);
  });
});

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

const cartKeys = () => Object.keys(cart).filter((k) => cart[k] > 0);
const cartTotal = (keys) => keys.reduce((n, k) => n + cart[k] * parseKey(k).price, 0);

function setQty(key, q) {
  if (q > 0) cart[key] = q;
  else cart = Object.fromEntries(Object.entries(cart).filter(([k]) => k !== key));
  save();
}

function render() {
  const keys = cartKeys();
  $$("[data-cart-count]").forEach((el) => (el.textContent = keys.reduce((n, k) => n + cart[k], 0)));
  $("[data-cart-total]").textContent = inr(cartTotal(keys));
  $("[data-cart-items]").innerHTML = keys.length
    ? keys.map((k) => {
        const { p, st, pk, price } = parseKey(k);
        return `
      <div class="line">
        <img src="assets/products/${p.id}.jpg" alt="" />
        <div>
          <div class="line__name">${p.name}</div>
          <div class="line__meta">${st.label} · ${pk.label} (${pk.pieces} pcs)</div>
          <div class="line__price">${inr(price)} <s>${inr(quote(st.id, pk.id).list)}</s></div>
        </div>
        <div class="qty">
          <button data-dec="${k}" aria-label="Decrease">−</button>
          <span>${cart[k]}</span>
          <button data-inc="${k}" aria-label="Increase">+</button>
        </div>
      </div>`;
      }).join("")
    : `<p class="cart__empty">Your cart is empty. No sins yet.</p>`;
  $$("[data-inc]").forEach((b) => b.onclick = () => setQty(b.dataset.inc, cart[b.dataset.inc] + 1));
  $$("[data-dec]").forEach((b) => b.onclick = () => setQty(b.dataset.dec, cart[b.dataset.dec] - 1));
  updateCheckout();
}

const rx = $("[data-rx]");
const city = $("[data-city]");
function updateCheckout() {
  $("[data-checkout]").disabled = !(cartKeys().length && rx.checked);
}
rx.addEventListener("change", updateCheckout);

$("[data-checkout]").addEventListener("click", () => {
  const keys = cartKeys();
  const msg = [
    "Hi Paapi! I'd like to order:",
    ...keys.map((k) => {
      const { p, st, pk, price } = parseKey(k);
      return `• ${p.name}, ${st.label} Vijaya, ${pk.label} (${pk.pieces} pcs) × ${cart[k]} — ${inr(price * cart[k])}`;
    }),
    `Total: ${inr(cartTotal(keys))}`,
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
