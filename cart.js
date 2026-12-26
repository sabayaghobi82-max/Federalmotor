(function () {
  "use strict";
  if (window.__FM_CART_LOADED) return;
  window.__FM_CART_LOADED = true;
  var PHONE = "989122127283";
  var cart = new Map();
  var css = [
    ".fm-product-quantity{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px;padding:9px 0;border-top:1px solid #f0f1f4;font-size:11px;color:#687386}",
    ".fm-product-quantity-controls{display:flex;align-items:center;gap:5px}",
    ".fm-product-quantity-controls button{width:28px;height:28px;border:0;border-radius:7px;background:#eef1f5;color:#18243a;font-weight:800;cursor:pointer}",
    ".fm-product-quantity-controls input{width:76px;height:32px;border:1px solid #dfe4ec;border-radius:7px;text-align:center;direction:ltr;font-weight:700;color:#18243a;background:#fff;padding:3px}",
    ".fm-add-cart{display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:9px;padding:9px 10px;background:#d72d3c;color:#fff;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap}",
    ".fm-cart-fab{position:fixed;z-index:9998;left:16px;bottom:18px;border:0;border-radius:999px;padding:14px 18px;background:#101d35;color:#fff;font-weight:700;box-shadow:0 6px 24px #0004;cursor:pointer}",
    ".fm-cart-fab b{background:#b51f32;border-radius:50%;padding:2px 7px}",
    ".fm-cart-panel{position:fixed;z-index:9999;inset:0;background:#0008;display:none;align-items:flex-end;justify-content:center;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}",
    ".fm-cart-panel.open{display:flex}",
    ".fm-cart-box{background:#fff;color:#18243a;width:min(100%,560px);height:82vh;height:82dvh;max-height:82vh;max-height:82dvh;min-height:0;flex:0 1 82vh;overflow-y:scroll;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior-y:contain;touch-action:pan-y;box-sizing:border-box;border-radius:20px 20px 0 0;padding:20px;font-family:Tahoma,Arial,sans-serif}",
    ".fm-cart-row{display:flex;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid #eee}",
    ".fm-cart-name{flex:1;font-size:13px;line-height:1.8}",
    ".fm-cart-qty{display:flex;align-items:center;gap:7px}",
    ".fm-cart-qty button{min-width:32px;border:0;border-radius:8px;padding:7px;background:#eef1f5;color:#18243a;font-weight:700}",
    ".fm-cart-remove{border:0;border-radius:8px;padding:7px;background:#fee;color:#a11}",
    ".fm-cart-total{font-weight:800;padding:15px 0;border-top:2px solid #ddd;margin-top:12px}",
    ".fm-cart-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}",
    ".fm-cart-actions button{flex:1;min-width:120px;border:0;border-radius:10px;padding:13px 8px;font-weight:700;cursor:pointer}",
    ".fm-cart-send{background:#16834b;color:#fff}",
    ".fm-cart-close{background:#eef1f5;color:#18243a}",
    ".fm-cart-clear{background:#fff0f0;color:#a11}",
    ".fm-cart-help{font-size:12px;color:#667;margin-top:6px;line-height:1.8}"
  ].join("");
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  function attachProductQuantityControls() {
    document.querySelectorAll(".product").forEach(function(card) {
      var button = card.querySelector(".fm-add-cart");
      if (!button || card.querySelector(".fm-product-quantity")) return;
      var wrap = document.createElement("div");
      wrap.className = "fm-product-quantity";
      wrap.innerHTML = '<span>تعداد</span><div class="fm-product-quantity-controls"><button type="button" class="fm-qty-minus" aria-label="کم کردن">−</button><input type="number" min="0" max="999999" step="1" value="0" inputmode="numeric" aria-label="تعداد محصول"><button type="button" class="fm-qty-plus" aria-label="زیاد کردن">+</button></div>';
      var bottom = card.querySelector(".product-bottom");
      if (bottom) card.insertBefore(wrap, bottom);
      else card.appendChild(wrap);
      var input = wrap.querySelector("input");
      function normalize() {
        var n = Math.floor(Number(input.value));
        if (!Number.isFinite(n) || n < 0) n = 0;
        if (n > 999999) n = 999999;
        input.value = String(n);
        return n;
      }
      wrap.addEventListener("click", function(e) { e.stopPropagation(); });
      input.addEventListener("change", normalize);
      input.addEventListener("blur", normalize);
      wrap.querySelector(".fm-qty-minus").addEventListener("click", function() { input.value = String(Math.max(0, normalize() - 1)); });
      wrap.querySelector(".fm-qty-plus").addEventListener("click", function() { input.value = String(Math.min(999999, normalize() + 1)); });
      button.addEventListener("click", function(e) {
        e.stopPropagation();
        var qty = normalize();
        if (qty === 0) return;
        var id = Number(button.getAttribute("data-add-id"));
        if (addToCart(id, qty)) {
          var original = button.textContent;
          button.textContent = "اضافه شد ✓";
          window.setTimeout(function() { button.textContent = original; }, 1300);
        }
      });
    });
  }
  function format(n) {
    return Number(n).toLocaleString("fa-IR");
  }
  function unitPrice(raw) {
    var digits = String(raw || "").replace(/[^0-9]/g, "");
    return digits ? Number(digits) : null;
  }
  function getProduct(id) {
    var catalog = window.FM_CATALOG || [];
    return catalog.find(function (p) { return Number(p.id) === Number(id); });
  }

  var fab = document.createElement("button");
  fab.type = "button";
  fab.className = "fm-cart-fab";
  fab.innerHTML = 'سبد خرید <b id="fm-cart-count">۰</b>';
  document.body.appendChild(fab);

  var overlay = document.createElement("div");
  overlay.className = "fm-cart-panel";
  overlay.innerHTML = '<div class="fm-cart-box" role="dialog" aria-modal="true"><h3>سبد خرید شما</h3><div class="fm-cart-items"></div><div class="fm-cart-total"></div><div class="fm-cart-help">تعداد هر محصول را با + و − تغییر دهید. پس از بررسی سفارش، آن را در واتساپ ارسال کنید.</div><div class="fm-cart-actions"><button type="button" class="fm-cart-send">ارسال سفارش در واتساپ</button><button type="button" class="fm-cart-clear">خالی کردن سبد</button><button type="button" class="fm-cart-close">ادامه خرید</button></div></div>';
  document.body.appendChild(overlay);

  var list = overlay.querySelector(".fm-cart-items");
  var totalEl = overlay.querySelector(".fm-cart-total");
  function updateCount() {
    var count = 0;
    cart.forEach(function (p) { count += p.qty; });
    document.getElementById("fm-cart-count").textContent = format(count);
  }
  function addToCart(id, quantity) {
    var product = getProduct(id);
    if (!product) return false;
    var key = String(product.id);
    var item = cart.get(key) || {
      id: product.id,
      name: product.name,
      price: product.price,
      unit: unitPrice(product.price),
      qty: 0
    };
    item.qty += Math.max(1, Number(quantity) || 1);
    cart.set(key, item);
    updateCount();
    return true;
  }
  function getCartQty(id) {
    var item = cart.get(String(id));
    return item ? item.qty : 0;
  }
  function removeFromCart(id) {
    cart.delete(String(id));
    updateCount();
    renderCart();
  }
  window.FM_CART_ADD = addToCart;
  window.FM_CART_GET_QTY = getCartQty;
  window.FM_CART_REMOVE = removeFromCart;

  function renderCart() {
    list.innerHTML = "";
    if (!cart.size) {
      list.textContent = "سبد خرید خالی است.";
      totalEl.textContent = "";
      return;
    }
    var total = 0;
    var allPriced = true;
    cart.forEach(function (p, key) {
      var row = document.createElement("div");
      row.className = "fm-cart-row";
      var name = document.createElement("div");
      name.className = "fm-cart-name";
      name.textContent = p.name + (p.price ? " — " + format(p.unit) : "");
      var controls = document.createElement("div");
      controls.className = "fm-cart-qty";
      var minus = document.createElement("button");
      minus.type = "button";
      minus.textContent = "−";
      var qty = document.createElement("b");
      qty.textContent = format(p.qty);
      var plus = document.createElement("button");
      plus.type = "button";
      plus.textContent = "+";
      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "fm-cart-remove";
      remove.textContent = "حذف";
      minus.addEventListener("click", function () {
        p.qty -= 1;
        if (p.qty < 1) cart.delete(key);
        updateCount();
        renderCart();
      });
      plus.addEventListener("click", function () {
        p.qty += 1;
        updateCount();
        renderCart();
      });
      remove.addEventListener("click", function () {
        cart.delete(key);
        updateCount();
        renderCart();
      });
      controls.append(minus, qty, plus, remove);
      row.append(name, controls);
      list.appendChild(row);
      if (p.unit === null) allPriced = false;
      else total += p.unit * p.qty;
    });
    totalEl.textContent = allPriced
      ? "جمع کل: " + format(total)
      : "جمع کل پس از اعلام قیمت موارد بدون قیمت مشخص می‌شود.";
  }

  fab.addEventListener("click", function () {
    renderCart();
    overlay.classList.add("open");
  });
  overlay.querySelector(".fm-cart-close").addEventListener("click", function () {
    overlay.classList.remove("open");
  });
  var touchStartY = 0;
  overlay.addEventListener("touchstart", function (event) {
    if (event.touches && event.touches.length) touchStartY = event.touches[0].clientY;
  }, { passive: true });
  overlay.addEventListener("touchmove", function (event) {
    if (!event.touches || !event.touches.length) return;
    var delta = touchStartY - event.touches[0].clientY;
    if (Math.abs(delta) < 3) return;
    if (event.target.closest && event.target.closest(".fm-cart-box")) {
      overlay.querySelector(".fm-cart-box").scrollTop += delta;
      touchStartY = event.touches[0].clientY;
      event.preventDefault();
    }
  }, { passive: false });
  overlay.addEventListener("click", function (event) {
    if (event.target === overlay) overlay.classList.remove("open");
  });
  overlay.querySelector(".fm-cart-clear").addEventListener("click", function () {
    cart.clear();
    updateCount();
    renderCart();
  });
  overlay.querySelector(".fm-cart-send").addEventListener("click", function () {
    if (!cart.size) {
      window.alert("سبد خرید خالی است.");
      return;
    }
    var lines = [];
    var total = 0;
    var allPriced = true;
    var index = 1;
    cart.forEach(function (p) {
      lines.push(index + ". " + p.name + " | تعداد: " + p.qty + (p.price ? " | قیمت واحد: " + format(p.unit) : ""));
      index += 1;
      if (p.unit === null) allPriced = false;
      else total += p.unit * p.qty;
    });
    var message = "سلام، لطفاً سفارش زیر را ثبت کنید:\n\n" + lines.join("\n") +
      "\n\n" + (allPriced ? "جمع کل: " + format(total) : "لطفاً قیمت موارد بدون قیمت را اعلام کنید.") +
      "\n\nلطفاً موجودی و هزینه ارسال را نیز تأیید بفرمایید.";
    window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(message), "_blank");
  });
  attachProductQuantityControls();
  updateCount();
})();
