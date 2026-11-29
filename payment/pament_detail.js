const ORDERS_STORAGE_KEY = "klaede_orders";

function getOrdersFromStorage() {
  const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}

const orders = getOrdersFromStorage();
// Cari transaksi yang status pembayarannya sudah lunas (bukan unpaid/cancelled)
const paidOrder = orders.find(
  (order) => order.status === "packing" || order.status === "shipped" || order.status === "delivered" || order.isPaid === true
);

const emptyBox = document.getElementById("emptyPaymentBox");
const contentBox = document.getElementById("paymentContentBox");

if (!paidOrder) {
  // Kondisi awal: belum ada transaksi yang dibayar
  emptyBox.style.display = "flex";
  contentBox.style.display = "none";
} else {
  // Terisi otomatis jika sudah ada transaksi lunas
  emptyBox.style.display = "none";
  contentBox.style.display = "block";

  document.getElementById("invoiceNumber").textContent = paidOrder.orderNumber || "-";
  document.getElementById("invoiceDate").textContent = `Date: ${paidOrder.orderDate || "-"}`;

  document.getElementById("payProductImg").src = paidOrder.productImage || "defaultprofile.jpg";
  document.getElementById("payProductName").textContent = paidOrder.productName || "-";
  document.getElementById("payProductVariant").textContent = paidOrder.productVariant || "-";
  document.getElementById("payProductPrice").textContent = paidOrder.productPrice || "Rp. 0";

  document.getElementById("paidTo").textContent = paidOrder.paidTo || "Klaede";
  document.getElementById("paymentMethod").textContent = paidOrder.paymentMethod || "E-Wallet";
  document.getElementById("subtotalAmount").textContent = paidOrder.subtotal || paidOrder.productPrice || "Rp 0";
  document.getElementById("shippingAmount").textContent = paidOrder.shippingFee || "Rp 0";
  document.getElementById("completedTime").textContent = paidOrder.completedTime || "-";
  document.getElementById("totalAmount").textContent = paidOrder.totalPayment || "Rp. 0";
}