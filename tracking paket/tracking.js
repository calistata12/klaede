const ORDERS_STORAGE_KEY = "klaede_orders";

function getOrdersFromStorage() {
  try {
    const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
}
// Garis stepper: mulai dari tengah titik pertama, berhenti di tengah titik aktif terakhir
function positionStepLines() {
  const stepper = document.querySelector(".horizontal-stepper");
  if (!stepper) return;

  const bg = stepper.querySelector(".step-line-bg");
  const fill = document.getElementById("stepLineFill");
  const dots = Array.from(stepper.querySelectorAll(".step-node .dot"));
  if (!bg || !fill || dots.length < 2) return;

  const base = stepper.getBoundingClientRect();
  const centerOf = (el) => {
    const r = el.getBoundingClientRect();
    return r.left + r.width / 2 - base.left;
  };

  const start = centerOf(dots[0]);
  const end = centerOf(dots[dots.length - 1]);

  // Titik aktif terakhir menentukan sampai mana garis berwarna terisi
  const activeDots = dots.filter((d) => d.parentElement.classList.contains("active"));
  const fillEnd = activeDots.length ? centerOf(activeDots[activeDots.length - 1]) : start;

  [bg, fill].forEach((el) => {
    el.style.left = start + "px";
    el.style.right = "auto";
  });
  bg.style.width = (end - start) + "px";
  fill.style.width = Math.max(0, fillEnd - start) + "px";
}

const orders = getOrdersFromStorage();

// Pesanan terbaru yang sedang dikirim atau sudah sampai (pesanan baru ada di urutan pertama)
const matchedOrder = orders.find((order) =>
  ["shipped", "delivered"].includes(String(order.status || "").toLowerCase())
);

const isArrived =
  Boolean(matchedOrder) &&
  (matchedOrder.arrived === true || String(matchedOrder.status || "").toLowerCase() === "delivered");

const pageTitleEl = document.getElementById("pageStatusTitle");
if (pageTitleEl) {
  pageTitleEl.textContent = isArrived ? "Order Delivered" : "Order Shipped";
}

const emptyStateEl = document.getElementById("emptyOrderState");
const activeContainerEl = document.getElementById("activeOrderContainer");

if (!matchedOrder) {
  emptyStateEl.style.display = "flex";
  activeContainerEl.style.display = "none";
} else {
  emptyStateEl.style.display = "none";
  activeContainerEl.style.display = "block";

  document.getElementById("arrivalHeadline").textContent = isArrived
    ? "Order Arrived"
    : (matchedOrder.headline || "Estimated Arrival: 2–3 Days");

  const rawImg = matchedOrder.productImage;
  const imgEl = document.getElementById("orderProductImg");
  imgEl.src = rawImg
    ? (/^(https?:|\/|\.\.)/.test(rawImg) ? rawImg : "../" + rawImg)
    : "../profile/defaultprofile.jpg";
  imgEl.onerror = function () {
    this.src = "../profile/defaultprofile.jpg";
  };

  document.getElementById("courierName").textContent =
    matchedOrder.courier || "Klaede Express";
  document.getElementById("trackingNumber").textContent =
    matchedOrder.trackingNumber || "-";

  // Titik di atas: Packing -> In Transit -> Order Arrived
  const nodePacking = document.getElementById("nodePacking");
  const nodeShipped = document.getElementById("nodeShipped");
  const nodeDelivered = document.getElementById("nodeDelivered");
  const lineFill = document.getElementById("stepLineFill");

  if (nodePacking) nodePacking.classList.add("active");
  if (nodeShipped) nodeShipped.classList.add("active");
  if (isArrived && nodeDelivered) nodeDelivered.classList.add("active");

  positionStepLines();
  window.addEventListener("resize", positionStepLines);
  window.addEventListener("load", positionStepLines);

  // Titik di bawah: riwayat tracking
  const timelineListEl = document.getElementById("timelineList");
  timelineListEl.innerHTML = "";

  (matchedOrder.history || []).forEach((item) => {
    const div = document.createElement("div");
    div.className = "timeline-item" + (isArrived ? " done" : "");
    div.innerHTML = `
      <span class="timeline-dot"></span>
      <div class="timeline-text">
        <h4>${item.label}</h4>
        <span>${item.date}</span>
      </div>
    `;
    timelineListEl.appendChild(div);
  });
}

// Tombol batal
const cancelOrderActions = document.getElementById("cancelOrderActions");
const cancelOrderBtn = document.getElementById("cancelOrderBtn");

if (cancelOrderActions && cancelOrderBtn && matchedOrder) {
  const isCOD = String(matchedOrder.paymentMethod || "").toUpperCase() === "COD";
  const canCancelByHelper =
    window.KlaedeCancelOrder &&
    typeof window.KlaedeCancelOrder.canCancel === "function" &&
    window.KlaedeCancelOrder.canCancel(matchedOrder);

  // Pesanan yang sudah sampai tidak bisa dibatalkan
  const allowCancel = !isArrived && (isCOD || canCancelByHelper);

  cancelOrderActions.hidden = !allowCancel;

  if (allowCancel) {
    cancelOrderBtn.addEventListener("click", () => {
      if (confirm("Cancel this order? This action cannot be undone.")) {
        matchedOrder.status = "cancelled";
        matchedOrder.paymentStatus = "cancelled";
        matchedOrder.cancelReason = "Cancelled by customer.";
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
        window.location.href = "../cancelled/cancelled.html";
      }
    });
  }
}

// COD: tombol konfirmasi barang diterima -> sampai + lunas -> ke struk
const codActions = document.getElementById("codActions");
const codReceiveBtn = document.getElementById("codReceiveBtn");

if (codActions && codReceiveBtn && matchedOrder) {
  const isCODOrder = String(matchedOrder.paymentMethod || "").toUpperCase() === "COD";
  codActions.hidden = !(isCODOrder && !isArrived);

  codReceiveBtn.addEventListener("click", () => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const dateText = now.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    const stamp = `${dateText}, ${pad(now.getHours())}.${pad(now.getMinutes())}`;

    matchedOrder.arrived = true;
    matchedOrder.isPaid = true;
    matchedOrder.status = "delivered";
    matchedOrder.paymentStatus = "paid";
    matchedOrder.paidAt = Date.now();
    matchedOrder.paidTo = "Klaede";
    matchedOrder.completedTime = `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()} ${pad(now.getHours())}.${pad(now.getMinutes())}`;
    matchedOrder.headline = "Order Arrived";
    matchedOrder.history = [
      { label: "Order arrived & paid (COD)", date: stamp },
      { label: "Out for delivery", date: stamp }
    ].concat(matchedOrder.history || []);

    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    window.location.href = "../payment/payment_success.html?order=" + encodeURIComponent(matchedOrder.orderNumber);
  });
}