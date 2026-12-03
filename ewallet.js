/* ============================================================
   KLAEDE — Detail Pembayaran E-Wallet
   Menampilkan QR yang digenerate otomatis, total bayar, kode
   referensi, dan countdown real-time berdasarkan batas waktu.
   ============================================================ */

(() => {
  "use strict";

  const ORDERS_KEY = "klaede_orders";
  const WALLET_WINDOW_MS = 15 * 60 * 1000;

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

  const isWalletOrder = (order) => {
    if (!order) return false;
    if (order.walletName || order.walletReference || order.qrPayload) return true;
    return /e-?wallet|qris/i.test(String(order.paymentMethod || ""));
  };

  const orders = loadOrders();
  const params = new URLSearchParams(window.location.search);
  const requestedNumber = params.get("order");

  const requestedOrder = requestedNumber
    ? orders.find((item) => (
        String(item.orderNumber) === requestedNumber &&
        isWalletOrder(item) &&
        String(item.status || "").toLowerCase() !== "cancelled"
      ))
    : null;

  // Tanpa ?order=..., tampilkan transaksi e-wallet terbaru yang masih menunggu pembayaran.
  const pendingWalletOrder = orders.find((item) => {
    if (!isWalletOrder(item)) return false;
    const status = String(item.status || "").toLowerCase();
    return item.isPaid !== true && status !== "cancelled" && !["packing", "shipped", "delivered"].includes(status);
  });

  const order = requestedOrder || pendingWalletOrder || null;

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
     Data pembayaran e-wallet
     ---------------------------------------------------------- */

  const walletName = order.walletName ||
    (String(order.paymentMethod || "").match(/E-Wallet\s*-\s*(.+)$/i) || [])[1] ||
    "QRIS";

  const walletReference = order.walletReference ||
    `QR-${String(order.orderNumber || "KLAEDE").replace(/\s+/g, "")}`;

  const totalPayment = order.totalPayment || rp(order.totalValue || 0);
  const totalValue = Number(order.totalValue) || parseRupiah(order.totalPayment);
  const totalCopyValue = String(totalValue);

  const createdAt = Number(order.createdAt) || Date.now();
  const deadline = Number(order.paymentDeadline) || (createdAt + WALLET_WINDOW_MS);
  const deadlineDate = new Date(deadline);
  const deadlineText = order.paymentDeadlineText || formatDateTimeID(deadlineDate);
  const totalWindow = Math.max(1, deadline - createdAt);
  const urgentWindow = Math.min(60 * 60 * 1000, totalWindow * 0.2);

  const status = String(order.status || "").toLowerCase();
  const isPaid = order.isPaid === true || ["packing", "shipped", "delivered"].includes(status);

  // Payload QR ini simulasi frontend. Verifikasi pembayaran nyata memerlukan backend/gateway.
  const qrPayload = order.qrPayload || [
    "KLAEDE-QRIS",
    `ORDER=${order.orderNumber || ""}`,
    `WALLET=${walletName}`,
    `AMOUNT=${totalValue}`,
    `REF=${walletReference}`,
    `EXP=${deadline}`
  ].join("|");

  /* ----------------------------------------------------------
     Isi halaman
     ---------------------------------------------------------- */

  document.title = `Pembayaran ${walletName} ${order.orderNumber || ""} | Klæde`;
  byId("orderNumber").textContent = order.orderNumber || "-";
  byId("orderDate").textContent = order.orderDate ? `Dibuat ${order.orderDate}` : "Tanggal tidak tersedia";
  byId("deadlineText").textContent = deadlineText;

  byId("totalPayment").textContent = totalPayment;
  byId("walletName").textContent = walletName;
  byId("walletBadge").textContent = walletName;
  byId("walletBadge").dataset.wallet = walletName;
  byId("walletReference").textContent = walletReference;
  const isQris = /^qris$/i.test(walletName);
  byId("helpWalletName").textContent = isQris ? "e-wallet atau m-banking" : walletName;
  byId("walletNote").querySelector("span").textContent = isQris
    ? "Buka e-wallet atau m-banking apa pun yang mendukung QRIS (GoPay, OVO, DANA, ShopeePay, dll.), pilih Scan QR, lalu arahkan kamera ke kode di atas. Nominal akan terisi otomatis."
    : `Buka aplikasi ${walletName}, pilih menu Scan QR, lalu arahkan kamera ke kode di atas. Nominal akan terisi otomatis.`;

  byId("detailMethod").textContent = order.paymentMethod || (/^qris$/i.test(walletName) ? "QRIS" : `E-Wallet - ${walletName}`);
  byId("detailWallet").textContent = walletName;
  byId("detailReference").textContent = walletReference;
  byId("detailDeadline").textContent = deadlineText;
  byId("detailAddress").textContent = order.address || "Alamat belum diisi";

  /* ----------------------------------------------------------
     QR code — digenerate otomatis dari payload transaksi
     ---------------------------------------------------------- */

  const qrCode = byId("qrCode");
  const qrPanel = byId("qrPanel");

  const renderQrCode = () => {
    if (typeof window.qrcode !== "function") {
      qrCode.innerHTML = '<p class="qr-error">QR tidak dapat dimuat. Muat ulang halaman.</p>';
      return;
    }

    try {
      const qr = window.qrcode(0, "H");
      qr.addData(qrPayload);
      qr.make();
      qrCode.innerHTML = qr.createSvgTag({
        cellSize: 6,
        margin: 4,
        scalable: true,
        alt: { text: `QR pembayaran ${walletName} untuk pesanan ${order.orderNumber || ""}` }
      });
    } catch (error) {
      qrCode.innerHTML = '<p class="qr-error">QR gagal dibuat. Muat ulang halaman.</p>';
    }
  };

  renderQrCode();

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
  const qrOverlay = byId("qrOverlay");
  const qrOverlayText = byId("qrOverlayText");

  let timerId = null;
  let hasExpired = false;

  const disableCopyButtons = () => {
    document.querySelectorAll("[data-copy], #sideCopyRef").forEach((button) => {
      button.disabled = true;
    });
  };

  const markExpired = () => {
    if (hasExpired) return;
    hasExpired = true;

    window.clearTimeout(timerId);
    paymentView.classList.add("is-expired");
    qrPanel.classList.add("is-expired");
    statusPill.textContent = "Kedaluwarsa";
    statusPill.classList.add("is-expired");
    detailStatus.textContent = "Kedaluwarsa";
    detailStatus.classList.add("is-expired");
    countdownLabel.textContent = "Waktu pembayaran telah habis";
    countdown.classList.remove("is-urgent");
    countdownProgress.style.width = "0%";
    expiredBanner.hidden = false;
    qrOverlayText.textContent = "QR Kedaluwarsa";
    qrOverlay.hidden = false;
    disableCopyButtons();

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

    countdown.classList.toggle("is-urgent", remaining > 0 && remaining <= urgentWindow);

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
    qrPanel.classList.add("is-paid");
    qrOverlayText.textContent = "Sudah Dibayar";
    qrOverlay.hidden = false;
  } else {
    tick();
  }

  /* ----------------------------------------------------------
     Salin kode referensi / nominal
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
    const value = isTotal ? totalCopyValue : walletReference;
    const message = isTotal
      ? "Total pembayaran disalin."
      : "Kode referensi disalin.";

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
    const button = event.target.closest("[data-copy], #sideCopyRef");
    if (!button) return;

    const type = button.id === "sideCopyRef" ? "ref" : button.dataset.copy;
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
          confirmMessage: "Batalkan pesanan ini? QR pembayaran akan dinonaktifkan dan pesanan tidak dapat dipulihkan.",
          reason: "Dibatalkan oleh pembeli sebelum pembayaran."
        });
      });
    }
  }
    /* ----------------------------------------------------------
     Tombol "Saya sudah bayar" -> tandai lunas, lanjut ke struk
     ---------------------------------------------------------- */
  const payNowBtn = byId("payNowBtn");
  if (payNowBtn) {
    payNowBtn.hidden = isPaid;

    payNowBtn.addEventListener("click", () => {
      if (hasExpired) {
        showCopyToast("Waktu pembayaran telah habis.");
        return;
      }

      const allOrders = loadOrders();
      const index = allOrders.findIndex(
        (item) => String(item.orderNumber) === String(order.orderNumber)
      );
      if (index === -1) return;

      const now = new Date();
      const first = items[0];
      const firstQty = Number(first.qty) || 1;
      const firstVariant = first.variant || (first.size ? `Size ${first.size}` : "");
      const stamp = `${pad(now.getDate())} ${MONTHS_ID[now.getMonth()]} ${now.getFullYear()}, ${pad(now.getHours())}.${pad(now.getMinutes())}`;
      const prevHistory = Array.isArray(allOrders[index].history) ? allOrders[index].history : [];

      Object.assign(allOrders[index], {
        status: "shipped",
        isPaid: true,
        paymentStatus: "paid",
        paidAt: Date.now(),
        completedTime: `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()} ${pad(now.getHours())}.${pad(now.getMinutes())}`,
        paidTo: "Klaede",
        paymentMethod: allOrders[index].paymentMethod || isQris ? "QRIS" : `E-Wallet - ${walletName}`,
        productName: allOrders[index].productName || first.name,
        productVariant: allOrders[index].productVariant || firstVariant,
        productPrice: allOrders[index].productPrice || rp((Number(first.price) || 0) * firstQty),
        productImage: allOrders[index].productImage || first.img || "",
        subtotal: allOrders[index].subtotal || rp(subtotalValue),
        shippingFee: allOrders[index].shippingFee || rp(shippingValue),
        totalPayment: totalPayment,

        // Data untuk halaman tracking
        courier: allOrders[index].courier || order.shippingMethod || "Klaede Express",
        trackingNumber: allOrders[index].trackingNumber || "KLD" + String(Date.now()).slice(-9),
        arrived: true,
        headline: "Order Arrived",
        history: [
          { label: "Order arrived at your address", date: stamp },
          { label: "Out for delivery", date: stamp },
          { label: "Arrived at sorting hub", date: stamp },
          { label: "Order shipped", date: stamp },
          { label: "Payment confirmed", date: stamp }
        ].concat(prevHistory)
      });

      saveOrders(allOrders);
      window.location.href = "payment/payment_success.html?order=" + encodeURIComponent(order.orderNumber);
    });
  }
})();
