const ORDERS_STORAGE_KEY = "klaede_orders";

const urlParams = new URLSearchParams(window.location.search);
const currentStatus = (urlParams.get("status") || "shipped").toLowerCase();

const titleMap = {
  shipped: "Order Shipped"
};

const pageTitleEl = document.getElementById("pageStatusTitle");
if (pageTitleEl) {
  pageTitleEl.textContent = titleMap[currentStatus] || "Order Shipped";
}

function getOrdersFromStorage() {
  try {
    const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
}

const orders = getOrdersFromStorage();
const matchedOrder = orders.find(
  (order) => String(order.status || "").toLowerCase() === "shipped"
);

const emptyStateEl = document.getElementById("emptyOrderState");
const activeContainerEl = document.getElementById("activeOrderContainer");

if (!matchedOrder) {
  emptyStateEl.style.display = "flex";
  activeContainerEl.style.display = "none";
} else {
  emptyStateEl.style.display = "none";
  activeContainerEl.style.display = "block";

  document.getElementById("arrivalHeadline").textContent =
    matchedOrder.headline || "Estimated Arrival: 2–3 Days";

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

  const nodePacking = document.getElementById("nodePacking");
  const nodeShipped = document.getElementById("nodeShipped");
  const lineFill = document.getElementById("stepLineFill");

  if (nodePacking) nodePacking.classList.add("active");
  if (nodeShipped) nodeShipped.classList.add("active");
  if (lineFill) lineFill.style.width = "42%";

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

const cancelOrderActions = document.getElementById("cancelOrderActions");
const cancelOrderBtn = document.getElementById("cancelOrderBtn");

if (cancelOrderActions && cancelOrderBtn && matchedOrder) {
  const canCancel =
    window.KlaedeCancelOrder &&
    typeof window.KlaedeCancelOrder.canCancel === "function"
      ? window.KlaedeCancelOrder.canCancel(matchedOrder)
      : true;

  cancelOrderActions.hidden = !canCancel;

  if (canCancel) {
    cancelOrderBtn.addEventListener("click", () => {
      if (
        window.KlaedeCancelOrder &&
        typeof window.KlaedeCancelOrder.confirmAndCancel === "function"
      ) {
        window.KlaedeCancelOrder.confirmAndCancel(matchedOrder, {
          redirect: "cancelled.html",
          confirmMessage: "Cancel this order? This action cannot be undone.",
          reason: "Cancelled by customer.",
          unavailableMessage: "This order can no longer be cancelled."
        });
      } else if (confirm("Cancel this order? This action cannot be undone.")) {
        matchedOrder.status = "cancelled";
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
        window.location.href = "cancelled.html";
      }
    });
  }
}