/* ============================================================
   KLAEDE — Helper pembatalan pesanan
   Dipakai oleh halaman pembayaran dan tracking untuk mengubah
   status order menjadi "cancelled" di localStorage.
   ============================================================ */

(() => {
  "use strict";

  const ORDERS_KEY = "klaede_orders";
  const MONTHS_ID = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  const pad = (value, length = 2) => String(value).padStart(length, "0");

  const loadOrders = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(ORDERS_KEY));
      if (Array.isArray(saved)) return saved;
    } catch (e) {}
    return [];
  };

  const saveOrders = (orders) => {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      return true;
    } catch (e) {
      return false;
    }
  };

  const formatDateID = (date) =>
    `${date.getDate()} ${MONTHS_ID[date.getMonth()]} ${date.getFullYear()}`;

  const formatDateTimeID = (date) =>
    `${DAYS_ID[date.getDay()]}, ${formatDateID(date)} • ${pad(date.getHours())}.${pad(date.getMinutes())} WIB`;

  const getStatus = (order) => String(order && order.status || "").toLowerCase();

  const canCancel = (order) => {
    if (!order) return false;

    const status = getStatus(order);
    if (["cancelled", "shipped", "delivered", "completed"].includes(status)) {
      return false;
    }

    // COD berada di status packing meskipun isPaid bernilai true.
    if (status === "packing") return true;
    if (status === "unpaid") return order.isPaid !== true;

    return order.isPaid !== true;
  };

  const cancel = (order, options = {}) => {
    if (!canCancel(order)) return null;

    const orders = loadOrders();
    const index = orders.findIndex(
      (item) => String(item.orderNumber) === String(order.orderNumber)
    );

    if (index === -1) return null;

    const now = new Date();
    const stamp = formatDateTimeID(now);
    const current = orders[index];
    const history = Array.isArray(current.history) ? current.history.slice() : [];

    history.push({
      label: "Pesanan dibatalkan",
      date: stamp
    });

    const updated = {
      ...current,
      status: "cancelled",
      paymentStatus: "cancelled",
      isPaid: false,
      cancelledAt: now.getTime(),
      cancelledAtText: stamp,
      cancellationReason: options.reason || "Dibatalkan oleh pembeli.",
      headline: "Pesanan Dibatalkan",
      history
    };

    orders[index] = updated;

    if (!saveOrders(orders)) {
      return null;
    }

    return updated;
  };

  const confirmAndCancel = (order, options = {}) => {
    if (!canCancel(order)) {
      window.alert(options.unavailableMessage || "Pesanan ini tidak dapat dibatalkan.");
      return false;
    }

    const message = options.confirmMessage ||
      "Batalkan pesanan ini? Tindakan ini tidak dapat dibatalkan.";
    if (!window.confirm(message)) return false;

    const updated = cancel(order, options);
    if (!updated) {
      window.alert("Pesanan gagal dibatalkan. Silakan coba lagi.");
      return false;
    }

    if (options.redirect) {
      const base = String(options.redirect);
      const separator = base.includes("?") ? "&" : "?";
      window.location.href =
        `${base}${separator}order=${encodeURIComponent(updated.orderNumber || "")}`;
    }

    return true;
  };

  window.KlaedeCancelOrder = {
    canCancel,
    cancel,
    confirmAndCancel,
    loadOrders
  };
})();
