/* ==========================================================
   تنظیمات کلی - اینجا را ویرایش کنید
   ========================================================== */
const PRODUCTS = [
  {
    id: "p1",
    name: "امپراطور ممتاز",
    icon: "🔥",
    desc: "سوخت طولانی، دود کم و حرارت پایدار؛ مناسب کبابی و رستوران.",
    retailKg: 90000,
    packKg: 5,
    tag: "پرفروش",
  },
  {
    id: "p2",
    name: "امپراطور ویژه",
    icon: "⭐",
    desc: "کیفیت عالی با قیمتی مناسب؛ انتخاب خانواده‌ها برای مصرف روزانه.",
    retailKg: 78000,
    packKg: 5,
    tag: "اقتصادی",
  },
  {
    id: "p3",
    name: "امپراطور صادراتی",
    icon: "💎",
    desc: "درشت‌دانه و یکدست با درجه بالا؛ مناسب کافه، هتل و مجالس.",
    retailKg: 110000,
    packKg: 5,
    tag: "درجه یک",
  },
];

const WHOLESALE_TIERS = [
  { min: 100,  off: 0.08, title: "از ۱۰۰ کیلو",  note: "مناسب خانواده‌ها و کافه‌ها" },
  { min: 500,  off: 0.15, title: "از ۵۰۰ کیلو",  note: "مناسب رستوران‌ها و کبابی‌ها" },
  { min: 1000, off: 0.22, title: "از ۱ تن",      note: "بهترین قیمت برای خرید مستمر" },
];

const WHOLESALE_MIN = 100;
const WHOLESALE_MAX = 10000;
const WHOLESALE_STEP = 50;
const RETAIL_MAX = 50;
const SHIP_FEE = 150000;
const FREE_SHIP_FROM = 5000000;

/* ==========================================================
   ابزارهای کمکی
   ========================================================== */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

const fa = (n) => Math.round(n).toLocaleString("fa-IR");
const money = (n) => `${fa(n)} تومان`;
const toEnDigits = (s) =>
  s.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
   .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

function getTier(kg) {
  let tier = null;
  for (const t of WHOLESALE_TIERS) if (kg >= t.min) tier = t;
  return tier;
}

/* ==========================================================
   وضعیت برنامه
   ========================================================== */
let mode = "retail";
const draft = { retail: {}, wholesale: {} };
let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("zoghal_cart") || "[]");
    return saved.filter((i) => findProduct(i.pid));
  } catch {
    return [];
  }
}
function saveCart() {
  localStorage.setItem("zoghal_cart", JSON.stringify(cart));
}

/* ==========================================================
   محاسبه قیمت
   ========================================================== */
function unitPriceWholesale(p, kg) {
  const tier = getTier(kg);
  const off = tier ? tier.off : 0;
  return Math.round(p.retailKg * (1 - off));
}

function lineTotal(item) {
  const p = findProduct(item.pid);
  if (item.type === "retail") return p.retailKg * p.packKg * item.qty;
  return unitPriceWholesale(p, item.qty) * item.qty;
}

function cartTotals() {
  const subtotal = cart.reduce((sum, i) => sum + lineTotal(i), 0);
  const hasRetail = cart.some((i) => i.type === "retail");
  const shipping = hasRetail && subtotal < FREE_SHIP_FROM ? SHIP_FEE : 0;
  return { subtotal, shipping, total: subtotal + shipping, hasRetail };
}

/* ==========================================================
   رندر محصولات
   ========================================================== */
function getDraft(pid) {
  return draft[mode][pid] ?? (mode === "retail" ? 1 : WHOLESALE_MIN);
}

function cardPriceHTML(p, qty) {
  if (mode === "retail") {
    return `
      <small>قیمت هر بسته ${fa(p.packKg)} کیلویی</small>
      <div class="price-live">${money(p.retailKg * p.packKg * qty)}</div>
      <span class="save-badge">${qty > 1 ? `${fa(qty)} بسته` : "یک بسته"}</span>`;
  }
  const kg = qty;
  const tier = getTier(kg);
  const unit = unitPriceWholesale(p, kg);
  const oldUnit = p.retailKg;
  const saving = oldUnit - unit;
  return `
    <small>قیمت هر کیلو با تخفیف عمده</small>
    <div class="price-live">${money(unit)}
      ${saving > 0 ? `<span class="price-old">${money(oldUnit)}</span>` : ""}
    </div>
    <span class="save-badge">
      ${tier ? `✓ ${fa(Math.round(tier.off * 100))}٪ تخفیف | جمع: ${money(unit * kg)}` : `با خرید از ${fa(WHOLESALE_TIERS[0].min)} کیلو تخفیف می‌گیرید`}
    </span>`;
}

function renderProducts() {
  const grid = $("#productGrid");
  grid.innerHTML = PRODUCTS.map((p, idx) => {
    const qty = getDraft(p.id);
    const step = mode === "retail" ? 1 : WHOLESALE_STEP;
    const min = mode === "retail" ? 1 : WHOLESALE_MIN;
    return `
      <article class="product" style="animation-delay:${idx * 0.08}s" data-pid="${p.id}">
        <span class="tag">${escapeHtml(p.tag)}</span>
        <div class="product-visual">${p.icon}</div>
        <h3>${escapeHtml(p.name)}</h3>
        <p class="desc">${escapeHtml(p.desc)}</p>
        <div class="price-box">${cardPriceHTML(p, qty)}</div>
        <div class="card-actions">
          <div class="stepper">
            <button class="step-btn" data-dir="-1" data-step="${step}" data-min="${min}" aria-label="کاهش">−</button>
            <div class="qty-val"><span class="qty-num">${fa(qty)}</span><span class="qty-unit">${mode === "retail" ? "بسته" : "کیلو"}</span></div>
            <button class="step-btn" data-dir="1" data-step="${step}" data-min="${min}" aria-label="افزایش">+</button>
          </div>
          <button class="add-btn" data-add="${p.id}">افزودن به سبد</button>
        </div>
      </article>`;
  }).join("");
}

function updateCardPrice(pid) {
  const card = $(`.product[data-pid="${pid}"]`);
  if (!card) return;
  const p = findProduct(pid);
  const qty = getDraft(pid);
  $(".price-box", card).innerHTML = cardPriceHTML(p, qty);
  $(".qty-num", card).textContent = fa(qty);
}

function renderTiers() {
  $("#tiers").innerHTML = WHOLESALE_TIERS.map((t, i) => `
    <div class="tier reveal ${i === 2 ? "best" : ""}">
      ${i === 2 ? `<span class="ribbon">بهترین قیمت</span>` : ""}
      <h3>${t.title}</h3>
      <div class="percent">${fa(Math.round(t.off * 100))}٪</div>
      <p>تخفیف روی قیمت هر کیلو</p>
      <p>${t.note}</p>
    </div>`).join("");
}

/* ==========================================================
   سبد خرید
   ========================================================== */
function addToCart(pid) {
  const qty = getDraft(pid);
  const key = `${pid}_${mode}`;
  let item = cart.find((i) => i.key === key);

  if (item) {
    item.qty = mode === "wholesale"
      ? Math.min(item.qty + qty, WHOLESALE_MAX)
      : Math.min(item.qty + qty, RETAIL_MAX);
  } else {
    cart.push({ key, pid, type: mode, qty });
  }

  saveCart();
  renderCart();
  bumpCartIcon();
  toast(`${findProduct(pid).name} به سبد اضافه شد`, "ok");
}

function changeQty(key, dir) {
  const item = cart.find((i) => i.key === key);
  if (!item) return;
  if (item.type === "retail") {
    item.qty = Math.min(RETAIL_MAX, Math.max(1, item.qty + dir));
  } else {
    item.qty = Math.min(WHOLESALE_MAX, Math.max(WHOLESALE_MIN, item.qty + dir * WHOLESALE_STEP));
  }
  saveCart();
  renderCart();
}

function removeItem(key) {
  cart = cart.filter((i) => i.key !== key);
  saveCart();
  renderCart();
  toast("محصول از سبد حذف شد");
}

function renderCart() {
  const list = $("#cartItems");
  const countEl = $("#cartCount");
  countEl.textContent = fa(cart.length);
  countEl.classList.toggle("show", cart.length > 0);

  if (!cart.length) {
    list.innerHTML = `
      <div class="empty">
        <span>🛒</span>
        <p>سبد خرید شما خالی است</p>
        <p class="muted">محصول مورد نظر را انتخاب کنید</p>
      </div>`;
  } else {
    list.innerHTML = cart.map((item) => {
      const p = findProduct(item.pid);
      const isRetail = item.type === "retail";
      const total = lineTotal(item);
      const tier = !isRetail ? getTier(item.qty) : null;
      const unitText = isRetail
        ? `بسته ${fa(p.packKg)} کیلویی`
        : `${money(unitPriceWholesale(p, item.qty))} هر کیلو`;
      return `
        <div class="cart-item" data-key="${item.key}">
          <div>
            <h4>${escapeHtml(p.name)}</h4>
            <div class="type">${isRetail ? "خرید تکی" : "خرید عمده"} | ${unitText}</div>
            ${tier ? `<div class="discount">تخفیف ${fa(Math.round(tier.off * 100))}٪ اعمال شده</div>` : ""}
          </div>
          <div class="line-total">${money(total)}</div>
          <div class="controls">
            <div class="stepper">
              <button class="step-btn" data-cart-dir="-1" aria-label="کاهش">−</button>
              <div class="qty-val">${fa(item.qty)} <span class="qty-unit">${isRetail ? "بسته" : "کیلو"}</span></div>
              <button class="step-btn" data-cart-dir="1" aria-label="افزایش">+</button>
            </div>
            <button class="remove" data-remove>حذف</button>
          </div>
        </div>`;
    }).join("");
  }

  const t = cartTotals();
  $("#cartSubtotal").textContent = money(t.subtotal);
  $("#cartShipping").textContent = !cart.length
    ? "—"
    : t.shipping === 0
      ? (t.hasRetail ? "رایگان" : "پس از هماهنگی")
      : money(t.shipping);
  $("#cartTotal").textContent = money(t.total);

  let note = "";
  if (t.hasRetail && t.subtotal < FREE_SHIP_FROM) {
    note = `با خرید بالای ${money(FREE_SHIP_FROM)} ارسال رایگان می‌شود.`;
  }
  if (cart.some((i) => i.type === "wholesale")) {
    note += (note ? " " : "") + "هزینه ارسال سفارش عمده پس از تماس کارشناس اعلام می‌شود.";
  }
  $("#shipNote").textContent = note;
  $("#checkoutBtn").disabled = !cart.length;
}

function bumpCartIcon() {
  const btn = $("#cartToggle");
  btn.classList.remove("bump");
  void btn.offsetWidth;
  btn.classList.add("bump");
}

/* ==========================================================
   دراور و مودال‌ها
   ========================================================== */
function openDrawer() {
  $("#drawer").classList.add("open");
  $("#overlay").classList.add("show");
  document.body.style.overflow = "hidden";
}
function closeDrawer() {
  $("#drawer").classList.remove("open");
  if (!$$(".modal.show").length) {
    $("#overlay").classList.remove("show");
    document.body.style.overflow = "";
  }
}
function openModal(id) {
  $(id).classList.add("show");
  $("#overlay").classList.add("show");
  document.body.style.overflow = "hidden";
}
function closeModals() {
  $$(".modal.show").forEach((m) => m.classList.remove("show"));
  if (!$("#drawer").classList.contains("open")) {
    $("#overlay").classList.remove("show");
    document.body.style.overflow = "";
  }
}

/* ==========================================================
   اعتبارسنجی فرم
   ========================================================== */
function setFieldError(input, msg) {
  const field = input.closest(".field");
  const err = field.querySelector(".err");
  field.classList.toggle("invalid", !!msg);
  err.textContent = msg || "";
  return !msg;
}

function validateCheckout() {
  const name = $("#oName");
  const phone = $("#oPhone");
  const city = $("#oCity");
  const address = $("#oAddress");
  const phoneVal = toEnDigits(phone.value.trim());

  let ok = true;
  ok &= setFieldError(name, name.value.trim().length < 3 ? "نام را کامل وارد کنید" : "");
  ok &= setFieldError(phone, !/^09\d{9}$/.test(phoneVal) ? "شماره موبایل معتبر نیست" : "");
  ok &= setFieldError(city, city.value.trim().length < 2 ? "شهر را وارد کنید" : "");
  ok &= setFieldError(address, address.value.trim().length < 10 ? "آدرس را کامل‌تر بنویسید" : "");
  return !!ok;
}

/* ==========================================================
   ثبت سفارش
   ========================================================== */
function submitOrder(e) {
  e.preventDefault();
  if (!validateCheckout()) {
    toast("لطفاً خطاهای فرم را برطرف کنید", "err");
    return;
  }
  if (!cart.length) return;

  const code = "EM-" + Math.floor(10000 + Math.random() * 90000);
  const t = cartTotals();
  const order = {
    code,
    date: new Date().toISOString(),
    customer: {
      name: $("#oName").value.trim(),
      phone: toEnDigits($("#oPhone").value.trim()),
      city: $("#oCity").value.trim(),
      address: $("#oAddress").value.trim(),
      payment: document.querySelector('input[name="pay"]:checked').value,
    },
    items: cart,
    total: t.total,
  };

  const orders = JSON.parse(localStorage.getItem("zoghal_orders") || "[]");
  orders.push(order);
  localStorage.setItem("zoghal_orders", JSON.stringify(orders));

  cart = [];
  saveCart();
  renderCart();
  $("#checkoutForm").reset();
  closeDrawer();
  $("#orderCode").textContent = code;
  openModal("#successModal");
}

/* ==========================================================
   اعلان‌ها
   ========================================================== */
function toast(msg, type = "") {
  const wrap = $("#toasts");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => {
    el.classList.add("out");
    setTimeout(() => el.remove(), 400);
  }, 2600);
}

/* ==========================================================
   افکت‌ها و انیمیشن‌ها
   ========================================================== */
function createEmbers() {
  const wrap = $("#embers");
  const count = window.innerWidth < 600 ? 14 : 28;
  for (let i = 0; i < count; i++) {
    const e = document.createElement("span");
    e.className = "ember";
    const size = 4 + Math.random() * 8;
    e.style.width = e.style.height = `${size}px`;
    e.style.left = `${Math.random() * 100}%`;
    e.style.animationDuration = `${8 + Math.random() * 10}s`;
    e.style.animationDelay = `${Math.random() * 10}s`;
    wrap.appendChild(e);
  }
}

function animateCounters() {
  $$("[data-count]").forEach((el) => {
    const target = +el.dataset.count;
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fa(Math.floor(target * eased));
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = fa(target) + "+";
    };
    requestAnimationFrame(tick);
  });
}

function setupObservers() {
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("show");
        revealIO.unobserve(en.target);
      }
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el) => revealIO.observe(el));

  let countersDone = false;
  const statsIO = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !countersDone) {
      countersDone = true;
      animateCounters();
      statsIO.disconnect();
    }
  }, { threshold: 0.4 });
  const stats = $(".stats");
  if (stats) statsIO.observe(stats);
}

/* ==========================================================
   رویدادها
   ========================================================== */
function setupEvents() {
  $$(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      if (tab.dataset.mode === mode) return;
      mode = tab.dataset.mode;
      $$(".tab").forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", t === tab);
      });
      renderProducts();
      observeNewReveals();
    });
  });

  $("#productGrid").addEventListener("click", (e) => {
    const stepBtn = e.target.closest(".step-btn");
    if (stepBtn) {
      const card = stepBtn.closest(".product");
      const pid = card.dataset.pid;
      const dir = +stepBtn.dataset.dir;
      const step = +stepBtn.dataset.step;
      const min = +stepBtn.dataset.min;
      const max = mode === "retail" ? RETAIL_MAX : WHOLESALE_MAX;
      const next = Math.min(max, Math.max(min, getDraft(pid) + dir * step));
      draft[mode][pid] = next;
      updateCardPrice(pid);
      return;
    }
    const addBtn = e.target.closest("[data-add]");
    if (addBtn) addToCart(addBtn.dataset.add);
  });

  $("#cartItems").addEventListener("click", (e) => {
    const item = e.target.closest(".cart-item");
    if (!item) return;
    const key = item.dataset.key;
    const dirBtn = e.target.closest("[data-cart-dir]");
    if (dirBtn) changeQty(key, +dirBtn.dataset.cartDir);
    if (e.target.closest("[data-remove]")) removeItem(key);
  });

  $("#cartToggle").addEventListener("click", openDrawer);
  $("#overlay").addEventListener("click", () => { closeDrawer(); closeModals(); });
  $$("[data-close-drawer]").forEach((b) => b.addEventListener("click", closeDrawer));
  $$("[data-close-modal]").forEach((b) => b.addEventListener("click", closeModals));

  $("#checkoutBtn").addEventListener("click", () => {
    if (!cart.length) return;
    closeDrawer();
    setTimeout(() => openModal("#checkoutModal"), 250);
  });

  $("#checkoutForm").addEventListener("submit", submitOrder);
  ["#oName", "#oPhone", "#oCity", "#oAddress"].forEach((sel) => {
    $(sel).addEventListener("input", () => {
      if ($(sel).closest(".field").classList.contains("invalid")) validateCheckout();
    });
  });

  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#cName").value.trim();
    const phone = toEnDigits($("#cPhone").value.trim());
    if (name.length < 3 || !/^09\d{9}$/.test(phone)) {
      toast("نام و شماره موبایل معتبر وارد کنید", "err");
      return;
    }
    e.target.reset();
    toast("پیام شما ثبت شد؛ به‌زودی با شما تماس می‌گیریم", "ok");
  });

  const header = $("#header");
  const backTop = $("#backTop");
  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 40);
    backTop.classList.toggle("show", window.scrollY > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  const menuBtn = $("#menuBtn");
  const nav = $("#nav");
  menuBtn.addEventListener("click", () => {
    menuBtn.classList.toggle("open");
    nav.classList.toggle("open");
  });
  $$("#nav a").forEach((a) => a.addEventListener("click", () => {
    menuBtn.classList.remove("open");
    nav.classList.remove("open");
  }));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeDrawer(); closeModals(); }
  });
}

function observeNewReveals() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("show");
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.15 });
  $$(".tiers .reveal").forEach((el) => io.observe(el));
}

/* ==========================================================
   راه‌اندازی
   ========================================================== */
function init() {
  renderProducts();
  renderTiers();
  renderCart();
  createEmbers();
  setupEvents();
  setupObservers();
}

document.addEventListener("DOMContentLoaded", init);
