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
const STRENGTHS = [
  { id: "3", label: "3%" },
  { id: "5", label: "5%" },
  { id: "7", label: "7%" },
  { id: "10", label: "10%" },
  { id: "12.5", label: "12.5%" },
];
const PACKS = [
  { id: "trial", label: "Trial", pieces: 3 },
  { id: "week", label: "1 Week", pieces: 7 },
  { id: "fortnight", label: "Fortnight", pieces: 14 },
  { id: "month", label: "1 Month", pieces: 30 },
];
// ₹ per pack, in PACKS order: trial, week, fortnight, month.
// sale = what we charge. mrp = struck-through price; it MUST match the MRP printed on each pack.
// Discount off MRP grows with pack size (~10% trial → 25% month); ₹ saved grows with strength.
const PRICES = {
  "3":    { sale: [299, 599, 1099, 2149],  mrp: [329, 699, 1349, 2849] },
  "5":    { sale: [499, 949, 1749, 3399],  mrp: [549, 1099, 2199, 4549] },
  "7":    { sale: [699, 1399, 2599, 4999], mrp: [799, 1649, 3249, 6649] },
  "10":   { sale: [949, 1899, 3499, 6849], mrp: [1049, 2249, 4349, 9149] },
  "12.5": { sale: [1149, 2299, 4249, 8299], mrp: [1299, 2699, 5299, 11049] },
};
// Trial credit: the trial price comes off the customer's first full pack (verified on WhatsApp).
const DEFAULT = { strength: "5", pack: "week" };

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const inr = (n) => "₹" + n.toLocaleString("en-IN");
const byId = (list, id) => list.find((x) => x.id === id);

// Returns { sale, list, save, pct } in ₹ (list = printed MRP)
function quote(strengthId, packId) {
  const i = PACKS.findIndex((p) => p.id === packId);
  const sale = PRICES[strengthId].sale[i], list = PRICES[strengthId].mrp[i];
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
          <small class="card__credit" data-credit hidden>Trial price comes off your first full pack</small>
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
  $("[data-credit]", card).hidden = pk !== "trial";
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
const cartMrp = (keys) => keys.reduce((n, k) => { const { st, pk } = parseKey(k); return n + cart[k] * quote(st.id, pk.id).list; }, 0);
const hasFullPack = (keys) => keys.some((k) => parseKey(k).pk.id !== "trial");

function setQty(key, q) {
  if (q > 0) cart[key] = q;
  else cart = Object.fromEntries(Object.entries(cart).filter(([k]) => k !== key));
  save();
}

function render() {
  const keys = cartKeys();
  $$("[data-cart-count]").forEach((el) => (el.textContent = keys.reduce((n, k) => n + cart[k], 0)));
  $("[data-cart-total]").textContent = inr(cartTotal(keys));
  const saved = cartMrp(keys) - cartTotal(keys);
  $("[data-cart-save]").textContent = saved > 0 ? `You save ${inr(saved)} on MRP` : "";
  const full = hasFullPack(keys);
  $("[data-credit-row]").hidden = !full;
  if (!full) credit.checked = false;
  $("[data-credit-note]").hidden = !credit.checked;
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
const credit = $("[data-trial-credit]");
// Empty cart: button stays live and sends an order enquiry. With items: needs the prescription tick.
function updateCheckout() {
  $("[data-checkout]").disabled = cartKeys().length > 0 && !rx.checked;
}
rx.addEventListener("change", updateCheckout);
credit.addEventListener("change", () => ($("[data-credit-note]").hidden = !credit.checked));

function orderMessage(keys) {
  if (!keys.length) return [
    "Hi Paapi! I'd like to place an order for your Vijaya gummies.",
    "Can you help me pick the flavour, strength and pack size?",
    "",
    `Deliver to: ${city.value}`,
    "Prescription: I'll share it here (or I need a doctor consult).",
  ].join("\n");
  const total = cartTotal(keys), mrp = cartMrp(keys);
  const packs = keys.reduce((n, k) => n + cart[k], 0);
  const pieces = keys.reduce((n, k) => n + cart[k] * parseKey(k).pk.pieces, 0);
  const lines = keys.map((k, i) => {
    const { p, st, pk, price } = parseKey(k);
    const q = quote(st.id, pk.id);
    return [
      `${i + 1}. *${p.name}* — ${st.label} Vijaya, ${pk.label} (${pk.pieces} pcs)`,
      `   ${cart[k]} × ${inr(price)} = ${inr(price * cart[k])}  (MRP ${inr(q.list)} each)`,
    ].join("\n");
  });
  return [
    "Hi Paapi! I'd like to place this order.",
    "",
    "*My order*",
    ...lines,
    "",
    `Packs: ${packs} · Pieces: ${pieces}`,
    `MRP total: ${inr(mrp)}`,
    `You save: ${inr(mrp - total)}`,
    `*Total to pay: ${inr(total)}*`,
    credit.checked ? "Trial credit: Yes, I've had a Paapi trial. Please deduct its price from this order." : null,
    "",
    `Deliver to: ${city.value}`,
    "Prescription: I'll share it here (or I need a doctor consult).",
    "I'll send my name and delivery address next.",
  ].filter((l) => l !== null).join("\n");
}

$("[data-checkout]").addEventListener("click", () => {
  const msg = orderMessage(cartKeys());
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
