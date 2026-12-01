const ORDERS_STORAGE_KEY = "klaede_orders";

// Baca parameter ?status=packing / ?status=shipped / ?status=delivered dari URL
const urlParams = new URLSearchParams(window.location.search);
const currentStatus = (urlParams.get("status") || "delivered").toLowerCase();

const titleMap = {
  packing: "Order Packing",
  shipped: "Order Shipped",
  delivered: "Order Arrived"
};

const pageTitleEl = document.getElementById("pageStatusTitle");
if (pageTitleEl) {
  pageTitleEl.textContent = titleMap[currentStatus] || "Order Status";
}

// Ambil daftar transaksi dari Web Storage (kosong [] jika belum ada transaksi)
function getOrdersFromStorage() {
  try {
    const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
}

const orders = getOrdersFromStorage();
// Cari transaksi terbaru yang sesuai dengan status yang diklik
const matchedOrder = orders.find(
  (order) => String(order.status || "").toLowerCase() === currentStatus
);

const emptyStateEl = document.getElementById("emptyOrderState");
const activeContainerEl = document.getElementById("activeOrderContainer");

if (!matchedOrder) {
  // Kondisi awal: belum ada transaksi
  emptyStateEl.style.display = "flex";
  activeContainerEl.style.display = "none";
} else {
  // Jika sudah ada transaksi baru dari halaman checkout
  emptyStateEl.style.display = "none";
  activeContainerEl.style.display = "block";

  document.getElementById("arrivalHeadline").textContent = matchedOrder.headline || "Order Status";

  // Sesuaikan path gambar produk agar terbaca dari dalam folder "tracking paket/"
  const rawImg = matchedOrder.productImage;
  const imgEl = document.getElementById("orderProductImg");
  imgEl.src = rawImg
    ? (/^(https?:|\/|\.\.)/.test(rawImg) ? rawImg : "../" + rawImg)
    : "../profile/defaultprofile.jpg";
  imgEl.onerror = function () {
    this.src = "../profile/defaultprofile.jpg";
  };

  document.getElementById("courierName").textContent = matchedOrder.courier || "Klaede Express";
  document.getElementById("trackingNumber").textContent = matchedOrder.trackingNumber || "-";

  // Atur progres lingkaran horizontal sesuai status
  const nodePacking = document.getElementById("nodePacking");
  const nodeShipped = document.getElementById("nodeShipped");
  const nodeDelivered = document.getElementById("nodeDelivered");
  const lineFill = document.getElementById("stepLineFill");

  if (currentStatus === "packing") {
    nodePacking.classList.add("active");
    lineFill.style.width = "0%";
  } else if (currentStatus === "shipped") {
    nodePacking.classList.add("active");
    nodeShipped.classList.add("active");
    lineFill.style.width = "42%";
  } else if (currentStatus === "delivered") {
    nodePacking.classList.add("active");
    nodeShipped.classList.add("active");
    nodeDelivered.classList.add("active");
    lineFill.style.width = "84%";
  }

  // Render riwayat titik-titik vertikal
  const timelineListEl = document.getElementById("timelineList");
  timelineListEl.innerHTML = "";

  (matchedOrder.history || []).forEach((item) => {
    const div = document.createElement("div");
    div.className = "timeline-item";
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

/* ----------------------------------------------------------
   Batalkan pesanan — hanya tersedia saat status masih packing
   ---------------------------------------------------------- */

const cancelOrderActions = document.getElementById("cancelOrderActions");
const cancelOrderBtn = document.getElementById("cancelOrderBtn");

if (cancelOrderActions && cancelOrderBtn && matchedOrder) {
  const canCancel = currentStatus === "packing" &&
    window.KlaedeCancelOrder &&
    window.KlaedeCancelOrder.canCancel(matchedOrder);

  cancelOrderActions.hidden = !canCancel;

  if (canCancel) {
    cancelOrderBtn.addEventListener("click", () => {
      window.KlaedeCancelOrder.confirmAndCancel(matchedOrder, {
        redirect: "../cancelled/cancelled.html",
        confirmMessage: "Cancel this order? This action cannot be undone.",
        reason: "Cancelled by customer before shipment.",
        unavailableMessage: "This order can no longer be cancelled."
      });
    });
  }
}