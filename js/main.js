"use strict";

/*
  اطلاعات این بخش نمونه هستند.
  پیش از راه‌اندازی فروشگاه واقعی، محصولات، قیمت‌ها و قوانین فروش
  باید با اطلاعات تأییدشده کسب‌وکار جایگزین شوند.
*/

const PRODUCTS = [
  {
    id: "momtaz",
    name: "ذغال امپراطور ممتاز",
    subtitle: "ممتاز",
    category: "restaurant",
    categoryLabel: "مناسب رستوران",
    description: "گزینه‌ای برای نمایش محصول پرمصرف کبابی‌ها و رستوران‌ها.",
    features: ["بسته ۵ کیلویی", "کاربرد رستورانی"],
    retailKg: 90000,
    packKg: 5,
    retailDiscount: 0.08,
    tag: "پرفروش",
    tone: "gold",
    symbol: "♛"
  },
  {
    id: "vijeh",
    name: "ذغال امپراطور ویژه",
    subtitle: "ویژه",
    category: "home",
    categoryLabel: "مناسب خانه",
    description: "بسته‌ای خوش‌قیمت برای نمایش خریدهای روزمره و خانوادگی.",
    features: ["بسته ۵ کیلویی", "مصرف خانگی"],
    retailKg: 78000,
    packKg: 5,
    retailDiscount: 0,
    tag: "انتخاب اقتصادی",
    tone: "copper",
    symbol: "✦"
  },
  {
    id: "saderati",
    name: "ذغال امپراطور صادراتی",
    subtitle: "صادراتی",
    category: "premium",
    categoryLabel: "محصول ویژه",
    description: "نمایش یک محصول رده‌بالا برای سفارش‌های خاص و حرفه‌ای.",
    features: ["بسته ۵ کیلویی", "رده ممتاز"],
    retailKg: 110000,
    packKg: 5,
    retailDiscount: 0.12,
    tag: "ویژه",
    tone: "silver",
    symbol: "◆"
  },
  {
    id: "restoorani",
    name: "ذغال امپراطور رستورانی",
    subtitle: "رستورانی",
    category: "restaurant",
    categoryLabel: "مناسب رستوران",
    description: "محصول نمونه برای نمایش سفارش‌های پرتعداد و مصرف مستمر.",
    features: ["بسته ۵ کیلویی", "خرید عمده"],
    retailKg: 85000,
    packKg: 5,
    retailDiscount: 0,
    tag: "مناسب عمده",
    tone: "copper",
    symbol: "♜"
  },
  {
    id: "khanevadeh",
    name: "ذغال امپراطور خانگی",
    subtitle: "خانگی",
    category: "home",
    categoryLabel: "مناسب خانه",
    description: "نمونه‌ای از بسته‌بندی قابل‌استفاده برای مصرف خانگی.",
    features: ["بسته ۵ کیلویی", "خرید آسان"],
    retailKg: 82000,
    packKg: 5,
    retailDiscount: 0.05,
    tag: "پیشنهاد خرید",
    tone: "gold",
    symbol: "✷"
  },
  {
    id: "royal",
    name: "ذغال امپراطور رویال",
    subtitle: "رویال",
    category: "premium",
    categoryLabel: "محصول ویژه",
    description: "محصول نمونه برای نمایش تنوع بیشتر در ویترین فروشگاه.",
    features: ["بسته ۵ کیلویی", "سری ویژه"],
    retailKg: 105000,
    packKg: 5,
    retailDiscount: 0,
    tag: "سری ویژه",
    tone: "silver",
    symbol: "♛"
  }
];

const WHOLESALE_TIERS = [
  {
    min: 100,
    discount: 0.08,
    title: "از ۱۰۰ کیلوگرم",
    description: "شروع خرید عمده برای هر محصول"
  },
  {
    min: 500,
    discount: 0.15,
    title: "از ۵۰۰ کیلوگرم",
    description: "مناسب سفارش‌های پرتعداد"
  },
  {
    min: 1000,
    discount: 0.22,
    title: "از ۱۰۰۰ کیلوگرم",
    description: "بیشترین تخفیف نمونه"
  }
];

const RETAIL_MAX = 50;
const WHOLESALE_MIN = 100;
const WHOLESALE_MAX = 10000;
const WHOLESALE_STEP = 50;

const RETAIL_SHIPPING = 150000;
const FREE_RETAIL_SHIPPING_FROM = 5000000;

const CART_STORAGE_KEY = "emperor_demo_cart_v2";
const THEME_STORAGE_KEY = "emperor_demo_theme";

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) =>
  Array.from(scope.querySelectorAll(selector));

const formatNumber = (number) =>
  Math.round(number).toLocaleString("fa-IR");

const formatMoney = (number) =>
  `${formatNumber(number)} تومان`;

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const replacements = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return replacements[character];
  });

const normalizeText = (value) =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ");

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // اگر ذخیره‌سازی مرورگر غیرفعال باشد، دمو همچنان کار می‌کند.
  }
}

function getProduct(id) {
  return PRODUCTS.find((product) => product.id === id);
}

function getWholesaleTier(kg) {
  return [...WHOLESALE_TIERS]
    .reverse()
    .find((tier) => kg >= tier.min);
}

function isValidQuantity(type, quantity) {
  if (!Number.isInteger(quantity)) return false;

  if (type === "retail") {
    return quantity >= 1 && quantity <= RETAIL_MAX;
  }

  if (type === "wholesale") {
    return (
      quantity >= WHOLESALE_MIN &&
      quantity <= WHOLESALE_MAX &&
      (quantity - WHOLESALE_MIN) % WHOLESALE_STEP === 0
    );
  }

  return false;
}

function loadCart() {
  try {
    const parsed = JSON.parse(readStorage(CART_STORAGE_KEY) || "[]");

    if (!Array.isArray(parsed)) return [];

    const uniqueKeys = new Set();

    return parsed.filter((item) => {
      if (!item || typeof item !== "object") return false;

      const key = `${item.productId}:${item.type}`;

      if (
        !getProduct(item.productId) ||
        !isValidQuantity(item.type, item.quantity) ||
        uniqueKeys.has(key)
      ) {
        return false;
      }

      uniqueKeys.add(key);
      return true;
    });
  } catch {
    return [];
  }
}

const state = {
  mode: "retail",
  category: "all",
  search: "",
  quantities: {
    retail: {},
    wholesale: {}
  },
  cart: loadCart(),
  couponApplied: false
};

/* =========================
   محاسبه قیمت
   ========================= */

function retailUnitPrice(product) {
  const fullPrice = product.retailKg * product.packKg;
  return Math.round(fullPrice * (1 - product.retailDiscount));
}

function wholesaleUnitPrice(product, quantity) {
  const tier = getWholesaleTier(quantity);

  if (!tier) return product.retailKg;

  return Math.round(product.retailKg * (1 - tier.discount));
}

function itemTotal(item) {
  const product = getProduct(item.productId);

  if (!product) return 0;

  if (item.type === "retail") {
    return retailUnitPrice(product) * item.quantity;
  }

  return wholesaleUnitPrice(product, item.quantity) * item.quantity;
}

function getTotals() {
  const subtotal = state.cart.reduce(
    (sum, item) => sum + itemTotal(item),
    0
  );

  const retailSubtotal = state.cart
    .filter((item) => item.type === "retail")
    .reduce((sum, item) => sum + itemTotal(item), 0);

  const hasRetail = state.cart.some((item) => item.type === "retail");
  const hasWholesale = state.cart.some((item) => item.type === "wholesale");

  const couponDiscount = state.couponApplied
    ? Math.round(retailSubtotal * 0.1)
    : 0;

  const discountedRetailSubtotal = retailSubtotal - couponDiscount;

  const retailShipping =
    hasRetail &&
    discountedRetailSubtotal < FREE_RETAIL_SHIPPING_FROM
      ? RETAIL_SHIPPING
      : 0;

  return {
    subtotal,
    retailSubtotal,
    couponDiscount,
    retailShipping,
    hasRetail,
    hasWholesale,
    total: subtotal - couponDiscount + retailShipping
  };
}

/* =========================
   کارت محصولات
   ========================= */

function getDraftQuantity(productId) {
  return (
    state.quantities[state.mode][productId] ??
    (state.mode === "retail" ? 1 : WHOLESALE_MIN)
  );
}

function packageMarkup(product) {
  return `
    <div class="package" aria-hidden="true">
      <span class="package-topline">EMPEROR CHARCOAL</span>
      <span class="package-emblem">${escapeHtml(product.symbol)}</span>

      <span class="package-title">
        <strong>ذغال</strong>
        <strong>امپراطور</strong>
      </span>

      <span class="package-divider"></span>
      <span class="package-subtitle">${escapeHtml(product.subtitle)}</span>

      <span class="package-bottom">
        <span>سری ${escapeHtml(product.subtitle)}</span>
        <span>${formatNumber(product.packKg)} کیلوگرم</span>
      </span>
    </div>
  `;
}

function priceMarkup(product, quantity) {
  if (state.mode === "retail") {
    const fullUnitPrice = product.retailKg * product.packKg;
    const currentUnitPrice = retailUnitPrice(product);

    return `
      <span class="price-caption">
        جمع ${formatNumber(quantity)} بسته
        ${formatNumber(product.packKg)} کیلویی
      </span>

      <strong class="current-price">
        ${formatMoney(currentUnitPrice * quantity)}
      </strong>

      ${
        product.retailDiscount > 0
          ? `
            <span class="old-price">
              ${formatMoney(fullUnitPrice * quantity)}
            </span>

            <span class="price-extra">
              ${formatNumber(product.retailDiscount * 100)}٪
              تخفیف روی بسته تکی
            </span>
          `
          : `
            <span class="price-extra">
              قیمت هر بسته: ${formatMoney(currentUnitPrice)}
            </span>
          `
      }
    `;
  }

  const tier = getWholesaleTier(quantity);
  const perKg = wholesaleUnitPrice(product, quantity);

  return `
    <span class="price-caption">
      قیمت هر کیلو: ${formatMoney(perKg)}
    </span>

    <strong class="current-price">
      ${formatMoney(perKg * quantity)}
    </strong>

    <span class="old-price">
      ${formatMoney(product.retailKg * quantity)}
    </span>

    <span class="price-extra">
      ${formatNumber(tier.discount * 100)}٪
      تخفیف عمده برای ${formatNumber(quantity)} کیلوگرم
    </span>
  `;
}

function productCardMarkup(product) {
  const quantity = getDraftQuantity(product.id);
  const discount =
    state.mode === "retail"
      ? product.retailDiscount
      : getWholesaleTier(quantity).discount;

  return `
    <article
      class="product-card"
      data-product-id="${escapeHtml(product.id)}"
      data-tone="${escapeHtml(product.tone)}"
    >
      <div class="product-image">
        <span class="product-tag">${escapeHtml(product.tag)}</span>

        ${
          discount > 0
            ? `
              <span class="product-discount-badge">
                ${formatNumber(discount * 100)}٪ تخفیف
              </span>
            `
            : ""
        }

        ${packageMarkup(product)}
      </div>

      <div class="product-details">
        <span class="product-category">
          ${escapeHtml(product.categoryLabel)}
        </span>

        <h3>${escapeHtml(product.name)}</h3>

        <p class="product-description">
          ${escapeHtml(product.description)}
        </p>

        <div class="product-meta">
          ${product.features
            .map((feature) => `<span>${escapeHtml(feature)}</span>`)
            .join("")}
        </div>

        <div class="product-price">
          ${priceMarkup(product, quantity)}
        </div>

        <div class="product-actions">
          <div class="quantity-control">
            <button
              type="button"
              data-change-quantity="-1"
              aria-label="کاهش مقدار ${escapeHtml(product.name)}"
              ${quantity === (state.mode === "retail" ? 1 : WHOLESALE_MIN) ? "disabled" : ""}
            >−</button>

            <span class="quantity-value">
              ${formatNumber(quantity)}
              <small>${state.mode === "retail" ? "بسته" : "کیلو"}</small>
            </span>

            <button
              type="button"
              data-change-quantity="1"
              aria-label="افزایش مقدار ${escapeHtml(product.name)}"
              ${quantity === (state.mode === "retail" ? RETAIL_MAX : WHOLESALE_MAX) ? "disabled" : ""}
            >+</button>
          </div>

          <button
            class="add-to-cart"
            type="button"
            data-add-to-cart="${escapeHtml(product.id)}"
            aria-label="افزودن ${escapeHtml(product.name)} به سبد خرید"
          >
            <span aria-hidden="true">＋</span>
            افزودن به سبد
          </button>
        </div>
      </div>
    </article>
  `;
}

function getVisibleProducts() {
  const search = normalizeText(state.search);

  return PRODUCTS.filter((product) => {
    const matchesCategory =
      state.category === "all" ||
      product.category === state.category;

    const searchableText = normalizeText(
      [
        product.name,
        product.subtitle,
        product.categoryLabel,
        product.description,
        ...product.features
      ].join(" ")
    );

    return matchesCategory && searchableText.includes(search);
  });
}

function renderProducts() {
  const visibleProducts = getVisibleProducts();

  $("#productGrid").innerHTML = visibleProducts
    .map(productCardMarkup)
    .join("");

  $("#emptyProducts").hidden = visibleProducts.length !== 0;

  $("#productResults").textContent =
    `${formatNumber(visibleProducts.length)} محصول نمایش داده می‌شود`;
}

function updateProductCard(productId) {
  const oldCard = $(
    `.product-card[data-product-id="${productId}"]`
  );

  const product = getProduct(productId);

  if (!oldCard || !product) return;

  const holder = document.createElement("div");
  holder.innerHTML = productCardMarkup(product);

  oldCard.replaceWith(holder.firstElementChild);
}

function setMode(mode) {
  if (mode !== "retail" && mode !== "wholesale") return;

  state.mode = mode;

  $$(".mode-button").forEach((button) => {
    const selected = button.dataset.mode === mode;

    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  renderProducts();
}

function renderTiers() {
  $("#tierGrid").innerHTML = WHOLESALE_TIERS.map((tier, index) => `
    <article class="tier-card ${index === 2 ? "featured" : ""}">
      ${
        index === 2
          ? `<span class="tier-featured-label">بالاترین تخفیف</span>`
          : ""
      }

      <h3>${escapeHtml(tier.title)}</h3>

      <span class="tier-percent">
        ${formatNumber(tier.discount * 100)}٪
        <small>تخفیف</small>
      </span>

      <p>${escapeHtml(tier.description)}</p>
    </article>
  `).join("");
}

/* =========================
   سبد خرید
   ========================= */

function saveCart() {
  writeStorage(CART_STORAGE_KEY, JSON.stringify(state.cart));
}

function addToCart(productId) {
  const product = getProduct(productId);

  if (!product) return;

  const quantity = getDraftQuantity(productId);
  const type = state.mode;

  const existing = state.cart.find(
    (item) =>
      item.productId === productId &&
      item.type === type
  );

  if (existing) {
    const maximum =
      type === "retail" ? RETAIL_MAX : WHOLESALE_MAX;

    if (existing.quantity >= maximum) {
      showToast("مقدار این محصول در سبد به سقف نمونه رسیده است.", true);
      return;
    }

    existing.quantity = Math.min(
      maximum,
      existing.quantity + quantity
    );
  } else {
    state.cart.push({
      productId,
      type,
      quantity
    });
  }

  saveCart();
  renderCart();

  showToast(`${product.name} به سبد خرید اضافه شد.`);
}

function changeCartQuantity(productId, type, direction) {
  const item = state.cart.find(
    (entry) =>
      entry.productId === productId &&
      entry.type === type
  );

  if (!item) return;

  const step = type === "retail" ? 1 : WHOLESALE_STEP;
  const minimum = type === "retail" ? 1 : WHOLESALE_MIN;
  const maximum = type === "retail" ? RETAIL_MAX : WHOLESALE_MAX;

  item.quantity = Math.max(
    minimum,
    Math.min(maximum, item.quantity + direction * step)
  );

  saveCart();
  renderCart();
}

function removeFromCart(productId, type) {
  state.cart = state.cart.filter(
    (item) =>
      !(item.productId === productId && item.type === type)
  );

  saveCart();
  renderCart();

  showToast("محصول از سبد خرید حذف شد.");
}

function cartItemMarkup(item) {
  const product = getProduct(item.productId);
  const isRetail = item.type === "retail";

  const unitDescription = isRetail
    ? `${formatNumber(item.quantity)} بسته ${formatNumber(product.packKg)} کیلویی`
    : `${formatNumber(item.quantity)} کیلوگرم • ${formatNumber(getWholesaleTier(item.quantity).discount * 100)}٪ تخفیف عمده`;

  return `
    <article
      class="cart-item"
      data-cart-product="${escapeHtml(item.productId)}"
      data-cart-type="${escapeHtml(item.type)}"
    >
      <div class="cart-item-image" aria-hidden="true">
        ${escapeHtml(product.symbol)}
      </div>

      <div class="cart-item-info">
        <h3>${escapeHtml(product.name)}</h3>

        <p>
          ${isRetail ? "خرید تکی" : "خرید عمده"}
          • ${unitDescription}
        </p>

        <span class="cart-item-price">
          ${formatMoney(itemTotal(item))}
        </span>
      </div>

      <div class="cart-item-bottom">
        <div class="quantity-control">
          <button
            type="button"
            data-cart-change="-1"
            aria-label="کاهش مقدار ${escapeHtml(product.name)}"
            ${item.quantity === (isRetail ? 1 : WHOLESALE_MIN) ? "disabled" : ""}
          >−</button>

          <span class="quantity-value">
            ${formatNumber(item.quantity)}
            <small>${isRetail ? "بسته" : "کیلو"}</small>
          </span>

          <button
            type="button"
            data-cart-change="1"
            aria-label="افزایش مقدار ${escapeHtml(product.name)}"
            ${item.quantity === (isRetail ? RETAIL_MAX : WHOLESALE_MAX) ? "disabled" : ""}
          >+</button>
        </div>

        <button
          class="remove-item"
          type="button"
          data-remove-item
          aria-label="حذف ${escapeHtml(product.name)}"
        >
          حذف محصول
        </button>
      </div>
    </article>
  `;
}

function renderCart() {
  const hasItems = state.cart.length > 0;

  $("#cartItems").innerHTML = hasItems
    ? state.cart.map(cartItemMarkup).join("")
    : `
      <div class="cart-empty">
        <span class="cart-empty-icon" aria-hidden="true">▣</span>
        <strong>سبد خرید شما خالی است</strong>
        <p>از بخش محصولات، انتخاب خود را شروع کنید.</p>
      </div>
    `;

  const count = state.cart.reduce(
    (sum, item) =>
      sum + (item.type === "retail" ? item.quantity : 1),
    0
  );

  $("#cartCount").textContent = formatNumber(count);

  const totals = getTotals();

  $("#cartSubtotal").textContent = formatMoney(totals.subtotal);

  $("#cartDiscount").textContent =
    totals.couponDiscount > 0
      ? `− ${formatMoney(totals.couponDiscount)}`
      : formatMoney(0);

  $("#cartShipping").textContent = !hasItems
    ? "—"
    : totals.hasRetail
      ? totals.retailShipping === 0
        ? "رایگان"
        : formatMoney(totals.retailShipping)
      : "بدون قلم تکی";

  $("#cartTotal").textContent = formatMoney(totals.total);

  $("#shippingNote").textContent = totals.hasWholesale
    ? "جمع فعلی شامل هزینه ارسال عمده نیست؛ هزینه واقعی پس از تعیین مقصد و روش حمل مشخص می‌شود."
    : "هزینه ارسال تکی در این پیش‌نمایش نمونه است.";

  $("#checkoutButton").disabled = !hasItems;
}

/* =========================
   کد تخفیف نمونه
   ========================= */

function setCouponMessage(message, type = "") {
  const element = $("#couponMessage");

  element.textContent = message;
  element.className = `coupon-message ${type}`.trim();
}

function applyCoupon() {
  const code = $("#couponInput").value
    .trim()
    .toUpperCase();

  if (code !== "EMPEROR10") {
    setCouponMessage(
      "کد واردشده معتبر نیست. کد نمونه: EMPEROR10",
      "error"
    );
    return;
  }

  if (!state.cart.some((item) => item.type === "retail")) {
    setCouponMessage(
      "این کد فقط برای محصولات تکی قابل استفاده است.",
      "error"
    );
    return;
  }

  if (state.couponApplied) {
    setCouponMessage(
      "این کد قبلاً روی سبد اعمال شده است.",
      "success"
    );
    return;
  }

  state.couponApplied = true;

  setCouponMessage(
    "۱۰٪ تخفیف نمونه روی اقلام تکی اعمال شد.",
    "success"
  );

  renderCart();
  showToast("کد تخفیف روی اقلام تکی اعمال شد.");
}

/* =========================
   حالت روز و شب
   ========================= */

function setTheme(theme) {
  const selectedTheme = theme === "light" ? "light" : "dark";

  document.documentElement.dataset.theme = selectedTheme;

  $("#themeIcon").textContent =
    selectedTheme === "dark" ? "☀" : "☾";

  $("#themeToggle").setAttribute(
    "aria-label",
    selectedTheme === "dark"
      ? "فعال کردن حالت روشن"
      : "فعال کردن حالت تاریک"
  );

  const themeColor = $('meta[name="theme-color"]');

  if (themeColor) {
    themeColor.content =
      selectedTheme === "dark" ? "#12100e" : "#faf7f2";
  }

  writeStorage(THEME_STORAGE_KEY, selectedTheme);
}

/* =========================
   باز و بسته کردن لایه‌ها
   ========================= */

let cartReturnFocus = null;
let modalReturnFocus = null;

function syncBodyScroll() {
  const cartOpen =
    $("#cartDrawer").classList.contains("is-open");

  const modalOpen = !$("#orderModal").hidden;

  document.body.classList.toggle(
    "no-scroll",
    cartOpen || modalOpen
  );
}

function openCart() {
  cartReturnFocus = document.activeElement;

  $("#screenOverlay").hidden = false;
  $("#cartDrawer").classList.add("is-open");

  $("#cartDrawer").setAttribute("aria-hidden", "false");
  $("#cartToggle").setAttribute("aria-expanded", "true");

  syncBodyScroll();

  $("#cartDrawer").focus();
}

function closeCart(restoreFocus = true) {
  $("#cartDrawer").classList.remove("is-open");

  $("#cartDrawer").setAttribute("aria-hidden", "true");
  $("#cartToggle").setAttribute("aria-expanded", "false");

  $("#screenOverlay").hidden = true;

  syncBodyScroll();

  if (restoreFocus && cartReturnFocus?.focus) {
    cartReturnFocus.focus();
  }
}

function openOrderPreview() {
  if (!state.cart.length) return;

  modalReturnFocus = $("#checkoutButton");

  const totals = getTotals();
  const itemCount = state.cart.length;

  $("#orderSummary").innerHTML = `
    <div class="order-summary-row">
      <span>تعداد ردیف‌های سبد</span>
      <strong>${formatNumber(itemCount)} ردیف</strong>
    </div>

    <div class="order-summary-row">
      <span>جمع محصولات</span>
      <strong>${formatMoney(totals.subtotal)}</strong>
    </div>

    <div class="order-summary-row">
      <span>تخفیف کد</span>
      <strong>${formatMoney(totals.couponDiscount)}</strong>
    </div>

    <div class="order-summary-row">
      <span>ارسال تکی</span>
      <strong>
        ${
          totals.hasRetail
            ? totals.retailShipping === 0
              ? "رایگان"
              : formatMoney(totals.retailShipping)
            : "—"
        }
      </strong>
    </div>

    <div class="order-summary-row">
      <span>جمع فعلی</span>
      <strong>${formatMoney(totals.total)}</strong>
    </div>

    ${
      totals.hasWholesale
        ? `
          <div class="order-summary-row">
            <span>ارسال عمده</span>
            <strong>محاسبه‌نشده</strong>
          </div>
        `
        : ""
    }
  `;

  closeCart(false);

  $("#orderModal").hidden = false;

  syncBodyScroll();

  $(".order-dialog").focus();
}

function closeOrderPreview() {
  $("#orderModal").hidden = true;

  syncBodyScroll();

  if (modalReturnFocus?.focus) {
    /*
      دکمه پیش‌نمایش داخل سبد بسته است؛ پس برای حفظ تمرکز
      به دکمه سبد در هدر برمی‌گردیم.
    */
    $("#cartToggle").focus();
  }
}

/* =========================
   اعلان کوتاه
   ========================= */

function showToast(message, isError = false) {
  const toast = document.createElement("div");

  toast.className = `toast ${isError ? "error" : ""}`.trim();
  toast.textContent = message;

  $("#toastRegion").appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, 3000);
}

/* =========================
   رویدادها
   ========================= */

function setupEvents() {
  $("#themeToggle").addEventListener("click", () => {
    const nextTheme =
      document.documentElement.dataset.theme === "dark"
        ? "light"
        : "dark";

    setTheme(nextTheme);
  });

  $("#menuToggle").addEventListener("click", () => {
    const menu = $("#mainNav");
    const isOpen = menu.classList.toggle("is-open");

    $("#menuToggle").setAttribute(
      "aria-expanded",
      String(isOpen)
    );
  });

  $$("#mainNav a").forEach((link) => {
    link.addEventListener("click", () => {
      $("#mainNav").classList.remove("is-open");
      $("#menuToggle").setAttribute("aria-expanded", "false");
    });
  });

  $$(".mode-button").forEach((button) => {
    button.addEventListener("click", () => {
      setMode(button.dataset.mode);
    });
  });

  $$("#categoryFilters .filter-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.category = button.dataset.category;

      $$("#categoryFilters .filter-button").forEach((item) => {
        const selected = item === button;

        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });

      renderProducts();
    });
  });

  $("#productSearch").addEventListener("input", (event) => {
    state.search = event.target.value;
    renderProducts();
  });

  $("#resetFilters").addEventListener("click", () => {
    state.category = "all";
    state.search = "";

    $("#productSearch").value = "";

    $$("#categoryFilters .filter-button").forEach((button) => {
      const selected = button.dataset.category === "all";

      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });

    renderProducts();
  });

  $("#productGrid").addEventListener("click", (event) => {
    const card = event.target.closest(".product-card");

    if (!card) return;

    const productId = card.dataset.productId;

    const quantityButton = event.target.closest(
      "[data-change-quantity]"
    );

    if (quantityButton) {
      const direction = Number(
        quantityButton.dataset.changeQuantity
      );

      const step =
        state.mode === "retail" ? 1 : WHOLESALE_STEP;

      const minimum =
        state.mode === "retail" ? 1 : WHOLESALE_MIN;

      const maximum =
        state.mode === "retail"
          ? RETAIL_MAX
          : WHOLESALE_MAX;

      const current = getDraftQuantity(productId);

      state.quantities[state.mode][productId] = Math.max(
        minimum,
        Math.min(maximum, current + direction * step)
      );

      updateProductCard(productId);
      return;
    }

    if (event.target.closest("[data-add-to-cart]")) {
      addToCart(productId);
    }
  });

  $("#cartItems").addEventListener("click", (event) => {
    const item = event.target.closest(".cart-item");

    if (!item) return;

    const productId = item.dataset.cartProduct;
    const type = item.dataset.cartType;

    const quantityButton = event.target.closest(
      "[data-cart-change]"
    );

    if (quantityButton) {
      changeCartQuantity(
        productId,
        type,
        Number(quantityButton.dataset.cartChange)
      );

      return;
    }

    if (event.target.closest("[data-remove-item]")) {
      removeFromCart(productId, type);
    }
  });

  $("#cartToggle").addEventListener("click", openCart);

  $("#contactCartButton").addEventListener(
    "click",
    openCart
  );

  $("#closeCart").addEventListener("click", () => {
    closeCart();
  });

  $("#screenOverlay").addEventListener("click", () => {
    closeCart();
  });

  $("#applyCoupon").addEventListener("click", applyCoupon);

  $("#couponInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      applyCoupon();
    }
  });

  $("#checkoutButton").addEventListener(
    "click",
    openOrderPreview
  );

  $$("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", closeOrderPreview);
  });

  $("#goWholesale").addEventListener("click", () => {
    setMode("wholesale");

    $("#products").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    if (!$("#orderModal").hidden) {
      closeOrderPreview();
      return;
    }

    if ($("#cartDrawer").classList.contains("is-open")) {
      closeCart();
      return;
    }

    $("#mainNav").classList.remove("is-open");
    $("#menuToggle").setAttribute("aria-expanded", "false");
  });

  const updateBackToTop = () => {
    $("#backToTop").classList.toggle(
      "is-visible",
      window.scrollY > 550
    );
  };

  window.addEventListener("scroll", updateBackToTop, {
    passive: true
  });

  updateBackToTop();
}

/* =========================
   شروع برنامه
   ========================= */

function init() {
  setTheme(readStorage(THEME_STORAGE_KEY) || "dark");

  renderTiers();
  renderProducts();
  renderCart();

  setupEvents();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
       }
