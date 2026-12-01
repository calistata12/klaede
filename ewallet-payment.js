/* ============================================================
   KLAEDE — Penghubung Checkout -> Pembayaran E-Wallet
   Menyimpan pesanan ke localStorage ("klaede_orders") dengan
   format yang dibaca ewallet.js, lalu pindah ke ewallet.html.

   Pemakaian di checkout.js (saat pesanan dikonfirmasi & metode
   pembayaran = e-wallet):

     KlaedeEwallet.start({
       // walletName tidak perlu diisi: default langsung QRIS
       items: [{ name, price, qty, img, variant }],
       shippingValue: 15000,
       shippingMethod: "Reguler",
       address: "Jl. Contoh No. 1, Surakarta"
     });
   ============================================================ */

(() => {
  "use strict";

  const ORDERS_KEY = "klaede_orders";
  const WALLET_WINDOW_MS = 15 * 60 * 1000;
  const MONTHS_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

  const rp = (value) => "Rp. " + Number(value || 0).toLocaleString("id-ID");
  const pad = (n) => String(n).padStart(2, "0");

  const loadOrders = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(ORDERS_KEY));
      if (Array.isArray(saved)) return saved;
    } catch (e) {}
    return [];
  };

  const makeOrderNumber = (existing, now) => {
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
    let number;
    do {
      number = `KLD-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`;
    } while (existing.some((o) => o.orderNumber === number));
    return number;
  };

  const start = (data = {}) => {
    const walletName = data.walletName || "QRIS";
    const items = Array.isArray(data.items) ? data.items : [];
    if (!items.length) throw new Error("KlaedeEwallet.start: items kosong.");

    const now = new Date();
    const createdAt = now.getTime();
    const deadline = createdAt + (data.windowMs || WALLET_WINDOW_MS);

    const subtotalValue = items.reduce(
      (sum, i) => sum + (Number(i.price) || 0) * (Number(i.qty) || 1), 0);
    const shippingValue = Number(data.shippingValue) || 0;
    const totalValue = subtotalValue + shippingValue;

    const orders = loadOrders();
    const orderNumber = data.orderNumber || makeOrderNumber(orders, now);
    const dl = new Date(deadline);

    const order = {
      orderNumber,
      orderDate: `${now.getDate()} ${MONTHS_ID[now.getMonth()]} ${now.getFullYear()}`,
      status: "unpaid",            // sesuaikan jika halaman "belum dibayar" memakai nilai lain
      isPaid: false,
      paymentMethod: walletName === "QRIS" ? "QRIS" : `E-Wallet - ${walletName}`,
      walletName,
      walletReference: `QR-${orderNumber.replace(/\s+/g, "")}`,
      items,
      subtotalValue,
      shippingValue,
      shippingMethod: data.shippingMethod || "",
      totalValue,
      totalPayment: rp(totalValue),
      address: data.address || "",
      createdAt,
      paymentDeadline: deadline,
      paymentDeadlineText: `${pad(dl.getDate())} ${MONTHS_ID[dl.getMonth()]} ${dl.getFullYear()} • ${pad(dl.getHours())}.${pad(dl.getMinutes())} WIB`
    };

    orders.unshift(order);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

    // ewallet.html ada di root, checkout.js di folder checkout/
    const base = data.ewalletUrl || "../ewallet.html";
    window.location.href = `${base}?order=${encodeURIComponent(orderNumber)}`;
    return order;
  };

  window.KlaedeEwallet = { start };
})();
