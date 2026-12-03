/* ============================================================
   KLAEDE — Halaman pesanan dibatalkan
   Menampilkan detail order terakhir yang statusnya "cancelled".
   ============================================================ */

(() => {
  "use strict";

  const ORDERS_KEY = "klaede_orders";
  const MONTHS_ID = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const DAYS_ID = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const byId = (id) => document.getElementById(id);
  const pad = (value, length = 2) => String(value).padStart(length, "0");

  const formatNumber = (value) => Number(value || 0).toLocaleString("id-ID");
  const rp = (value) => "Rp. " + formatNumber(value);
  const parseRupiah = (value) => {
    if (typeof value === "number") return value;
    return parseInt(String(value || "").replace(/[^0-9]/g, ""), 10) || 0;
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
    if (!src) return "../profile/defaultprofile.jpg";
    if (/^(https?:|data:|blob:|\/|\.\.\/)/i.test(src)) return src;
    return `../${src}`;
  };

  const loadOrders = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(ORDERS_KEY));
      if (Array.isArray(saved)) return saved;
    } catch (e) {}
    return [];
  };

  const isCancelled = (order) =>
    String(order && order.status || "").toLowerCase() === "cancelled";

  const orders = loadOrders();
  const params = new URLSearchParams(window.location.search);
  const requestedNumber = params.get("order");
  const order = requestedNumber
    ? orders.find((item) => (
        String(item.orderNumber) === requestedNumber &&
        isCancelled(item)
      ))
    : orders.find(isCancelled);

  const emptyBox = byId("emptyCancelledBox");
  const contentBox = byId("cancelledContentBox");

  if (!order) {
    emptyBox.hidden = false;
    contentBox.hidden = true;
    return;
  }

  emptyBox.hidden = true;
  contentBox.hidden = false;

  const items = Array.isArray(order.items) && order.items.length
    ? order.items
    : [{
        name: order.productName || "Klaede item",
        price: parseRupiah(order.productPrice),
        qty: 1,
        img: order.productImage || "",
        variant: order.productVariant || ""
      }];

  const computedSubtotal = items.reduce((sum, item) => {
    return sum + parseRupiah(item.price) * (Number(item.qty) || 1);
  }, 0);

  const subtotalValue = order.subtotalValue != null
    ? parseRupiah(order.subtotalValue)
    : computedSubtotal;
  const shippingValue = order.shippingValue != null
    ? parseRupiah(order.shippingValue)
    : parseRupiah(order.shippingFee);

  const orderDate = order.orderDate ||
    (order.createdAt ? formatDateID(new Date(Number(order.createdAt))) : "-");
  const cancelledAt = Number(order.cancelledAt);
  const cancelledText = order.cancelledAtText ||
    (cancelledAt ? formatDateTimeID(new Date(cancelledAt)) : "-");

  document.title = `Order Cancelled ${order.orderNumber || ""} | Klæde`;
  byId("cancelOrderNumber").textContent = order.orderNumber || "-";
  byId("cancelOrderDate").textContent = `Date: ${orderDate}`;
  byId("cancelDateText").textContent = cancelledText;
  byId("cancelReason").textContent =
    order.cancellationReason || "Cancelled by customer.";
  byId("cancelPaymentMethod").textContent =
    order.paymentMethod || "—";
  byId("cancelAddress").textContent =
    order.address || "Address not available.";

  byId("cancelSubtotal").textContent = order.subtotal || rp(subtotalValue);
  byId("cancelShippingFee").textContent = order.shippingFee || rp(shippingValue);
  byId("cancelTotalPayment").textContent =
    order.totalPayment || rp(order.totalValue || (subtotalValue + shippingValue));

  byId("cancelItems").innerHTML = items.map((item) => {
    const qty = Number(item.qty) || 1;
    const price = parseRupiah(item.price);
    const variant = item.variant || [
      item.size ? `Size ${item.size}` : "",
      item.color || ""
    ].filter(Boolean).join(" • ");
    const meta = [variant, `x${qty}`].filter(Boolean).join(" • ");
    const image = resolveImage(item.img);

    return `
      <article class="cancel-item">
        <div class="product-img-wrap">
          <img src="${escapeHTML(image)}" alt="${escapeHTML(item.name || "Product")}"
            onerror="this.src='../profile/defaultprofile.jpg'">
        </div>
        <div class="product-details">
          <h4>${escapeHTML(item.name || "Klaede item")}</h4>
          <p class="product-variant">${escapeHTML(meta || "—")}</p>
          <p class="product-price">${rp(price * qty)}</p>
        </div>
      </article>`;
  }).join("");
})();
