/* ============================================================
   KLAEDE — Detail Pembayaran Virtual Account
   Menampilkan nomor VA, bank tujuan, total bayar, dan countdown
   real-time berdasarkan batas waktu yang tersimpan.
   ============================================================ */

(() => {
  "use strict";

  const ORDERS_KEY = "klaede_orders";
  const PAYMENT_WINDOW_MS = 24 * 60 * 60 * 1000;

  const MONTHS_ID = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  const byId = (id) => document.getElementById(id);
  const pad = (value, length = 2) => String(value).padStart(length, "0");
  const formatNumber = (value) => Number(value || 0).toLocaleString("id-ID");
  const rp = (value) => "Rp. " + formatNumber(value);
  const parseRupiah = (value) => parseInt(String(value || "").replace(/[^0-9]/g, ""), 10) || 0;

  const loadOrders = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(ORDERS_KEY));
      if (Array.isArray(saved)) return saved;
    } catch (e) {}
    return [];
  };

  const saveOrders = (orders) => {
    try { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch (e) {}
  };

  const escapeHTML = (value) =>
    String(value == null ? "" : value).replace(/[&<>"']/g, (character) => {
      const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
      return entities[character];
    });

  const formatDateID = (date) =>
    `${date.getDate()} ${MONTHS_ID[date.getMonth()]} ${date.getFullYear()}`;

  const formatDateTimeID = (date) =>
    `${DAYS_ID[date.getDay()]}, ${formatDateID(date)} • ${pad(date.getHours())}.${pad(date.getMinutes())} WIB`;

  const resolveImage = (src) => {
    if (!src) return "";
    if (/^(https?:|data:|blob:|\/)/i.test(src)) return src;
    // Halaman ini ada di root, jadi path relatif seperti "../women/a.jpg" perlu dirapikan.
    return src.replace(/^(\.\.\/)+/, "");
  };

  const isBankOrder = (order) =>
    Boolean(order && order.vaNumber) || /bank/i.test(String(order && order.paymentMethod || ""));

  const orders = loadOrders();
  const params = new URLSearchParams(window.location.search);
  const requestedNumber = params.get("order");

  const requestedOrder = requestedNumber
    ? orders.find((item) => (
        String(item.orderNumber) === requestedNumber &&
        isBankOrder(item) &&
        String(item.status || "").toLowerCase() !== "cancelled"
      ))
    : null;

  // Tanpa ?order=..., tampilkan transaksi bank terbaru yang masih menunggu pembayaran.
  const pendingBankOrder = orders.find((item) => {
    if (!isBankOrder(item)) return false;
    const status = String(item.status || "").toLowerCase();
    return item.isPaid !== true && status !== "cancelled" && !["packing", "shipped", "delivered"].includes(status);
  });

  const order = requestedOrder || pendingBankOrder || null;

  const emptyState = byId("emptyState");
  const paymentView = byId("paymentView");

  if (!order) {
    emptyState.hidden = false;
    paymentView.hidden = true;
    return;
  }

  emptyState.hidden = true;
  paymentView.hidden = false;

  /* ----------------------------------------------------------
     Data pembayaran
     ---------------------------------------------------------- */

  const bankName = order.bankName ||
    (String(order.paymentMethod || "").match(/Bank Transfer\s*-\s*(.+)$/i) || [])[1] ||
    "BCA";

  const vaNumber = String(order.vaNumber || "-");
  const totalPayment = order.totalPayment || rp(order.totalValue || 0);
  const totalCopyValue = String(
    Number(order.totalValue) ||
    parseRupiah(order.totalPayment) ||
    0
  );

  const createdAt = Number(order.createdAt) || Date.now();
  const deadline = Number(order.paymentDeadline) || (createdAt + PAYMENT_WINDOW_MS);
  const deadlineDate = new Date(deadline);
  const deadlineText = order.paymentDeadlineText || formatDateTimeID(deadlineDate);
  const totalWindow = Math.max(1, deadline - createdAt);

  const status = String(order.status || "").toLowerCase();
  const isPaid = order.isPaid === true || ["packing", "shipped", "delivered"].includes(status);

  /* ----------------------------------------------------------
     Isi halaman
     ---------------------------------------------------------- */

  document.title = `Pembayaran ${order.orderNumber || ""} | Klæde`;
  byId("orderNumber").textContent = order.orderNumber || "-";
  byId("orderDate").textContent = order.orderDate ? `Dibuat ${order.orderDate}` : "Tanggal tidak tersedia";
  byId("deadlineText").textContent = deadlineText;

  byId("vaNumber").textContent = vaNumber;
  byId("totalPayment").textContent = totalPayment;
  byId("bankName").textContent = bankName;
  byId("bankBadge").textContent = bankName;
  byId("bankBadge").dataset.bank = bankName;

  byId("detailMethod").textContent = order.paymentMethod || `Bank Transfer - ${bankName}`;
  byId("detailBank").textContent = bankName;
  byId("detailVa").textContent = vaNumber;
  byId("detailDeadline").textContent = deadlineText;
  byId("detailAddress").textContent = order.address || "Alamat belum diisi";

  /* ----------------------------------------------------------
     Daftar produk & total
     ---------------------------------------------------------- */

  const items = Array.isArray(order.items) && order.items.length
    ? order.items
    : [{
        name: order.productName || "Produk Klaede",
        price: parseRupiah(order.productPrice),
        qty: 1,
        img: order.productImage || "",
        variant: order.productVariant || ""
      }];

  const computedSubtotal = items.reduce((sum, item) => {
    return sum + (Number(item.price) || 0) * (Number(item.qty) || 1);
  }, 0);

  const subtotalValue = order.subtotalValue != null ? Number(order.subtotalValue) : computedSubtotal;
  const shippingValue = order.shippingValue != null
    ? Number(order.shippingValue)
    : parseRupiah(order.shippingFee);

  byId("summarySubtotal").textContent = order.subtotal || rp(subtotalValue);
  byId("summaryShipping").textContent = order.shippingFee || rp(shippingValue);
  byId("shippingLabel").textContent = order.shippingMethod ? `(${order.shippingMethod})` : "";
  byId("summaryTotal").textContent = totalPayment;

  byId("orderItems").innerHTML = items.map((item) => {
    const qty = Number(item.qty) || 1;
    const price = Number(item.price) || 0;
    const variant = item.variant || (item.size ? `Size ${item.size}` : "");
    const meta = [variant, `x${qty}`].filter(Boolean).join(" • ");
    const image = resolveImage(item.img);
    const imageHTML = image
      ? `<img src="${escapeHTML(image)}" alt="${escapeHTML(item.name || "Produk")}" onerror="this.style.display='none'">`
      : "";

    return `
      <article class="order-item">
        <div class="item-img">${imageHTML}</div>
        <div class="item-info">
          <h3>${escapeHTML(item.name || "Produk Klaede")}</h3>
          <p>${escapeHTML(meta || "—")}</p>
          <strong>${rp(price * qty)}</strong>
        </div>
      </article>`;
  }).join("");

  /* ----------------------------------------------------------
     Status & countdown
     ---------------------------------------------------------- */

  const statusPill = byId("statusPill");
  const detailStatus = byId("detailStatus");
  const countdownLabel = byId("countdownLabel");
  const countdown = byId("countdown");
  const countdownProgress = byId("countdownProgress");
  const expiredBanner = byId("expiredBanner");

  let timerId = null;
  let hasExpired = false;

  const markExpired = () => {
    if (hasExpired) return;
    hasExpired = true;

    window.clearTimeout(timerId);
    paymentView.classList.add("is-expired");
    statusPill.textContent = "Kedaluwarsa";
    statusPill.classList.add("is-expired");
    detailStatus.textContent = "Kedaluwarsa";
    detailStatus.classList.add("is-expired");
    countdownLabel.textContent = "Waktu pembayaran telah habis";
    countdown.classList.remove("is-urgent");
    countdownProgress.style.width = "0%";
    expiredBanner.hidden = false;

    document.querySelectorAll("[data-copy], #sideCopyVa").forEach((button) => {
      button.disabled = true;
    });

    // Simpan status kedaluwarsa agar konsisten saat halaman dibuka lagi.
    const allOrders = loadOrders();
    const index = allOrders.findIndex(
      (item) => String(item.orderNumber) === String(order.orderNumber)
    );

    if (index !== -1 && allOrders[index].paymentStatus !== "expired") {
      allOrders[index].paymentStatus = "expired";
      saveOrders(allOrders);
    }
  };

  const tick = () => {
    const remaining = Math.max(0, deadline - Date.now());
    const totalSeconds = Math.floor(remaining / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    byId("cdHours").textContent = pad(hours);
    byId("cdMinutes").textContent = pad(minutes);
    byId("cdSeconds").textContent = pad(seconds);

    countdownProgress.style.width =
      `${Math.max(0, Math.min(100, (remaining / totalWindow) * 100))}%`;

    countdown.classList.toggle("is-urgent", remaining > 0 && remaining <= 60 * 60 * 1000);

    if (remaining <= 0) {
      markExpired();
      return;
    }

    timerId = window.setTimeout(tick, 1000);
  };

  if (isPaid) {
    statusPill.textContent = "Sudah Dibayar";
    statusPill.classList.add("is-paid");
    detailStatus.textContent = "Sudah Dibayar";
    detailStatus.classList.add("is-paid");
    countdownLabel.textContent = "Pembayaran sudah diterima";
    countdown.hidden = true;
    document.querySelector(".deadline-text").hidden = true;
    document.querySelector(".countdown-track").hidden = true;
  } else {
    tick();
  }

  /* ----------------------------------------------------------
     Salin nomor VA / nominal
     ---------------------------------------------------------- */

  const copyToast = byId("copyToast");
  let toastTimer;

  const showCopyToast = (message) => {
    copyToast.textContent = message;
    copyToast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => copyToast.classList.remove("is-visible"), 2200);
  };

  const copyToClipboard = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {}
    }

    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    helper.style.pointerEvents = "none";
    document.body.appendChild(helper);
    helper.focus();
    helper.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (e) {}
    helper.remove();

    return copied;
  };

  const copyValue = async (type, button) => {
    const isTotal = type === "total";
    const value = isTotal ? totalCopyValue : vaNumber;
    const message = isTotal
      ? "Total pembayaran disalin."
      : "Nomor Virtual Account disalin.";

    const copied = await copyToClipboard(value);
    showCopyToast(copied ? message : "Gagal menyalin. Silakan salin manual.");

    if (!copied || !button) return;

    const originalText = button.dataset.originalText || button.textContent;
    button.dataset.originalText = originalText;
    button.textContent = "Tersalin";
    window.setTimeout(() => {
      button.textContent = originalText;
    }, 1700);
  };

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-copy], #sideCopyVa");
    if (!button) return;

    const type = button.id === "sideCopyVa" ? "va" : button.dataset.copy;
    copyValue(type, button);
  });

  /* ----------------------------------------------------------
     Batalkan pesanan
     ---------------------------------------------------------- */

  const cancelOrderBtn = byId("cancelOrderBtn");
  if (cancelOrderBtn) {
    const canCancel = Boolean(
      window.KlaedeCancelOrder &&
      window.KlaedeCancelOrder.canCancel(order)
    );

    cancelOrderBtn.hidden = !canCancel;

    if (canCancel) {
      cancelOrderBtn.addEventListener("click", () => {
        window.KlaedeCancelOrder.confirmAndCancel(order, {
          redirect: "cancelled/cancelled.html",
          confirmMessage: "Batalkan pesanan ini? Nomor Virtual Account akan dinonaktifkan dan pesanan tidak dapat dipulihkan.",
          reason: "Dibatalkan oleh pembeli sebelum pembayaran."
        });
      });
    }
  }
})();
