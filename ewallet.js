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
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const DAYS_ID = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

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

  document.title = `Payment ${walletName} ${order.orderNumber || ""} | Klæde`;
  byId("orderNumber").textContent = order.orderNumber || "-";
  byId("orderDate").textContent = order.orderDate ? `Created ${order.orderDate}` : "Date unavailable";
  byId("deadlineText").textContent = deadlineText;

  byId("totalPayment").textContent = totalPayment;
  byId("walletName").textContent = walletName;
  byId("walletBadge").textContent = walletName;
  byId("walletBadge").dataset.wallet = walletName;
  byId("walletReference").textContent = walletReference;
  const isQris = /^qris$/i.test(walletName);
  byId("helpWalletName").textContent = isQris ? "e-wallet or m-banking" : walletName;
  byId("walletNote").querySelector("span").textContent = isQris
    ? "Open any e-wallet or mobile banking app that supports QRIS (GoPay, OVO, DANA, ShopeePay, etc.), choose Scan QR, then point your camera at the code above. The amount will be filled in automatically."
    : `Open the ${walletName} app, choose Scan QR, then point your camera at the code above. The amount will be filled in automatically.`;

  byId("detailMethod").textContent = order.paymentMethod || (/^qris$/i.test(walletName) ? "QRIS" : `E-Wallet - ${walletName}`);
  byId("detailWallet").textContent = walletName;
  byId("detailReference").textContent = walletReference;
  byId("detailDeadline").textContent = deadlineText;
  byId("detailAddress").textContent = order.address || "Address not provided";

  /* ----------------------------------------------------------
     QR code — digenerate otomatis dari payload transaksi
     ---------------------------------------------------------- */

  const qrCode = byId("qrCode");
  const qrPanel = byId("qrPanel");

  const renderQrCode = () => {
    if (typeof window.qrcode !== "function") {
      qrCode.innerHTML = '<p class="qr-error">QR could not be loaded. Please reload the page.</p>';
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
        alt: { text: `payment QR ${walletName} for order ${order.orderNumber || ""}` }
      });
    } catch (error) {
      qrCode.innerHTML = '<p class="qr-error">QR could not be generated. Please reload the page.</p>';
    }
  };

  renderQrCode();

  /* ----------------------------------------------------------
     Daftar produk & total
     ---------------------------------------------------------- */

  const items = Array.isArray(order.items) && order.items.length
    ? order.items
    : [{
        name: order.productName || "Klaede Product",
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
          <h3>${escapeHTML(item.name || "Klaede Product")}</h3>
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
    statusPill.textContent = "Expired";
    statusPill.classList.add("is-expired");
    detailStatus.textContent = "Expired";
    detailStatus.classList.add("is-expired");
    countdownLabel.textContent = "Payment time has expired";
    countdown.classList.remove("is-urgent");
    countdownProgress.style.width = "0%";
    expiredBanner.hidden = false;
    qrOverlayText.textContent = "QR Expired";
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
    statusPill.textContent = "Paid";
    statusPill.classList.add("is-paid");
    detailStatus.textContent = "Paid";
    detailStatus.classList.add("is-paid");
    countdownLabel.textContent = "Payment received";
    countdown.hidden = true;
    document.querySelector(".deadline-text").hidden = true;
    document.querySelector(".countdown-track").hidden = true;
    qrPanel.classList.add("is-paid");
    qrOverlayText.textContent = "Paid";
    qrOverlay.hidden = false;
  } else {
    tick();
  }

  /* ----------------------------------------------------------
     "I Have Paid" -> mark as paid + delivered, go to receipt
     ---------------------------------------------------------- */
  const payNowBtn = byId("payNowBtn");
  if (payNowBtn) {
    payNowBtn.hidden = isPaid;

    payNowBtn.addEventListener("click", () => {
      if (hasExpired) {
        showCopyToast("Payment time has expired.");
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
        arrived: true,
        isPaid: true,
        paymentStatus: "paid",
        paidAt: Date.now(),
        completedTime: `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()} ${pad(now.getHours())}.${pad(now.getMinutes())}`,
        paidTo: "Klaede",
        paymentMethod: allOrders[index].paymentMethod || (isQris ? "QRIS" : `E-Wallet - ${walletName}`),
        productName: allOrders[index].productName || first.name,
        productVariant: allOrders[index].productVariant || firstVariant,
        productPrice: allOrders[index].productPrice || rp((Number(first.price) || 0) * firstQty),
        productImage: allOrders[index].productImage || first.img || "",
        subtotal: allOrders[index].subtotal || rp(subtotalValue),
        shippingFee: allOrders[index].shippingFee || rp(shippingValue),
        totalPayment: totalPayment,

        courier: allOrders[index].courier || order.shippingMethod || "Klaede Express",
        trackingNumber: allOrders[index].trackingNumber || "KLD" + String(Date.now()).slice(-9),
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
