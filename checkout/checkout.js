const PROFILE_STORAGE_KEY = 'klaede_user_profile';
const savedUserProfile = localStorage.getItem(PROFILE_STORAGE_KEY);

if (!savedUserProfile) {
  alert('Please create your profile before checking out.');
  window.location.href = '../profile/ubah_profile.html';
} else {
  try {
    const user = JSON.parse(savedUserProfile);
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
    const phone = user.noHp ? `(${user.noHp})` : '';
    const addressEl = document.getElementById('addressText');
    if (addressEl && !addressEl.textContent.trim() && fullName) {
      addressEl.textContent = `${fullName} ${phone} — Click "Edit" to complete your address`;
    }
  } catch (e) {}
}

// Data keranjang (sama dengan cart.js, dibaca dari localStorage) 
const STORAGE_KEY = 'klaedeCart';

const defaultCart = [];

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (e) {}
  return defaultCart.map(item => ({ ...item }));
}

function saveCart() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(fullCart)); } catch (e) {}
}

let fullCart = loadCart();
// Hanya barang yang dipilih di keranjang yang di-checkout
let cart = fullCart.filter(i => i.selected !== false);

const imgSrc = p => (/^(https?:|\/|\.\.)/.test(p) ? p : '../' + p);

// ===== Helper format =====
const formatNumber = n => n.toLocaleString('id-ID');
const rp = n => 'Rp. ' + formatNumber(n);

// ===== Data pesanan & pembayaran bank =====
const ORDERS_KEY = 'klaede_orders';
const PAYMENT_WINDOW_MS = 24 * 60 * 60 * 1000; // batas pembayaran 24 jam
const BANK_CODES = { BCA: '39001', BNI: '8808', BRI: '7777', Mandiri: '89508' };

const MONTHS_ID = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const DAYS_ID = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const loadOrders = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(ORDERS_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (e) {}
  return [];
};

const saveOrders = orders => {
  try { localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); } catch (e) {}
};

const pad = (value, length = 2) => String(value).padStart(length, '0');

const formatDateID = date =>
  `${date.getDate()} ${MONTHS_ID[date.getMonth()]} ${date.getFullYear()}`;

const formatDateTimeID = date =>
  `${DAYS_ID[date.getDay()]}, ${formatDateID(date)} • ${pad(date.getHours())}.${pad(date.getMinutes())} WIB`;

const generateOrderNumber = orders => {
  const now = new Date();
  const prefix = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const used = new Set(orders.map(order => String(order.orderNumber || '')));
  let sequence = 1;
  let candidate = '';

  do {
    candidate = prefix + pad(sequence, 3);
    sequence += 1;
  } while (used.has(candidate));

  return candidate;
};

const generateVaNumber = (bank, orders) => {
  const code = BANK_CODES[bank] || BANK_CODES.BCA;
  const used = new Set(orders.map(order => String(order.vaNumber || '')));
  let candidate = '';

  do {
    const suffix = Array.from(
      { length: Math.max(8, 16 - code.length) },
      () => Math.floor(Math.random() * 10)
    ).join('');
    candidate = code + suffix;
  } while (used.has(candidate));

  return candidate;
};

const getItemVariant = item => {
  const parts = [];
  const size = item.size || (item.option && item.option.type === 'size' ? item.option.value : '');
  if (size) parts.push(`Size ${size}`);
  if (item.color) parts.push(item.color);
  else if (item.option && item.option.type === 'color') parts.push('Warna pilihan');
  return parts.join(' • ');
};

const removeOrderedItems = () => {
  const orderedIds = new Set(cart.map(item => String(item.id)));
  fullCart = fullCart.filter(item => !orderedIds.has(String(item.id)));
  saveCart();
};

// Susun data transaksi bank: nomor VA, bank tujuan, total, dan batas waktu
const buildBankOrder = bank => {
  const now = new Date();
  const existingOrders = loadOrders();
  const shippingInput = document.querySelector('input[name="shipping"]:checked');
  const shippingValue = shippingInput ? Number(shippingInput.value) : 0;
  const shippingMethod = shippingValue === 20000 ? 'Express' : 'Regular';
  const subtotalValue = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalValue = subtotalValue + shippingValue;
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const deadline = now.getTime() + PAYMENT_WINDOW_MS;
  const first = cart[0];
  const firstVariant = getItemVariant(first);
  const variantText = firstVariant ? `${firstVariant} • x${totalQty}` : `x${totalQty}`;

  return {
    orderNumber: generateOrderNumber(existingOrders),
    orderDate: formatDateID(now),
    orderDateISO: now.toISOString(),
    createdAt: now.getTime(),
    status: 'unpaid',
    paymentStatus: 'pending',
    isPaid: false,
    paymentMethod: `Bank Transfer - ${bank}`,
    bankName: bank,
    vaNumber: generateVaNumber(bank, existingOrders),
    paymentDeadline: deadline,
    paymentDeadlineText: formatDateTimeID(new Date(deadline)),
    address: document.getElementById('addressText').textContent.trim(),
    shippingMethod,
    shippingFee: rp(shippingValue),
    shippingValue,
    subtotal: rp(subtotalValue),
    subtotalValue,
    totalPayment: rp(totalValue),
    totalValue,
    items: cart.map(item => ({
      id: item.id,
      name: item.name,
      price: item.price,
      qty: item.qty,
      img: item.img || '',
      size: item.size || (item.option && item.option.type === 'size' ? item.option.value : ''),
      color: item.color || (item.option && item.option.type === 'color' ? item.option.value : ''),
      variant: getItemVariant(item)
    })),
    // Data ringkas untuk halaman pembayaran / pengiriman
    productImage: first.img || '',
    productName: first.name,
    productVariant: variantText,
    productPrice: rp(first.price),
    paidTo: 'Klaede',
    completedTime: '',
    headline: 'Awaiting Payment',
    courier: 'Klaede Express',
    trackingNumber: '-',
    history: [
      { label: 'Order Placed', date: formatDateTimeID(now) },
      { label: 'Awaiting Payment', date: formatDateTimeID(now) }
    ]
  };
};

// ===== Elemen =====
const productList = document.getElementById('productList');
const dProduct = document.getElementById('dProduct');
const dShipping = document.getElementById('dShipping');
const dTotal = document.getElementById('dTotal');
const grandTotal = document.getElementById('grandTotal');

// Render produk dari keranjang
function renderProducts() {
  productList.innerHTML = '';

  if (cart.length === 0) {
    productList.innerHTML = `
      <section class="card card-maroon product empty-card">
        <h2 class="store-name">No items to check out</h2>
        <p class="empty-note">Your cart is empty. <a href="../cart/cart.html">Back to cart</a></p>
      </section>`;
    return;
  }

  cart.forEach(item => {
    const selectedSize = item.size || (item.option && item.option.type === 'size' ? item.option.value : '');
    const dotColor = item.colorHex || (item.option && item.option.type === 'color' ? item.option.value : '#c9b49d');

    const sizeOptions = ['', 'S', 'M', 'L', 'XL', 'XXL']
      .map(s => `<option value="${s}" ${s === selectedSize ? 'selected' : ''}>${s}</option>`)
      .join('');

    const el = document.createElement('section');
    el.className = 'card card-maroon product';
    el.innerHTML = `
      <h2 class="store-name">Product Store Name</h2>

      <div class="product-row">
        <div class="product-img">
          <img src="${imgSrc(item.img)}" alt="${item.name}" onerror="this.style.display='none'">
        </div>

        <div class="product-info">
          <h3>${item.name}</h3>

          <div class="opt-row">
            <span>Size</span>
            <select class="size-pill" data-id="${item.id}" aria-label="Size">${sizeOptions}</select>
            ${item.color || dotColor !== '#c9b49d' ? `<span class="color-label">Color</span>
            <span class="color-dot" style="background:${dotColor}"></span>
            ${item.color ? `<span class="color-name">${item.color}</span>` : ''}` : ''}
          </div>

          <p class="price">Rp ${formatNumber(item.price)}</p>

          <div class="opt-row qty-row">
            <span>Quantity</span>
            <div class="qty">
              <button type="button" data-act="minus" data-id="${item.id}" aria-label="Decrease">−</button>
              <span>${item.qty}</span>
              <button type="button" data-act="plus" data-id="${item.id}" aria-label="Increase">+</button>
            </div>
          </div>
        </div>
      </div>
    `;
    productList.appendChild(el);
  });
}

// Hitung rincian pembayaran
function updateDetail() {
  const ongkir = cart.length ? Number(document.querySelector('input[name="shipping"]:checked').value) : 0;
  const produk = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const total = produk + ongkir;

  dProduct.textContent = rp(produk);
  dShipping.textContent = rp(ongkir);
  dTotal.textContent = rp(total);
  grandTotal.textContent = formatNumber(total);
}

// Quantity & ukuran per produk
productList.addEventListener('click', e => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;

  const item = cart.find(i => String(i.id) === btn.dataset.id);
  if (!item) return;

  if (btn.dataset.act === 'plus') item.qty++;
  if (btn.dataset.act === 'minus' && item.qty > 1) item.qty--;

  saveCart();
  renderProducts();
  updateDetail();
});

productList.addEventListener('change', e => {
  if (!e.target.classList.contains('size-pill')) return;
  const item = cart.find(i => String(i.id) === e.target.dataset.id);
  if (item) {
    item.size = e.target.value;
    if (item.option && item.option.type === 'size') item.option.value = e.target.value;
    saveCart();
  }
});

// Opsi pengiriman
document.querySelectorAll('input[name="shipping"]').forEach(input => {
  input.addEventListener('change', updateDetail);
});

// Metode pembayaran, bank tujuan & e-wallet
const bankPicker = document.getElementById('bankPicker');
const dBankRow = document.getElementById('dBankRow');
const dBank = document.getElementById('dBank');
const walletInfo = document.getElementById('walletInfo');
const dWalletRow = document.getElementById('dWalletRow');
const dWallet = document.getElementById('dWallet');

const getSelectedBank = () =>
  document.querySelector('input[name="bank"]:checked')?.value || '';

function syncPaymentUI() {
  const payment = document.querySelector('input[name="payment"]:checked');
  const isBank = payment?.value === 'Bank';
  const isWallet = payment?.value === 'E-Wallet';

  if (bankPicker) bankPicker.hidden = !isBank;
  if (dBankRow) dBankRow.hidden = !isBank;
  if (dBank) dBank.textContent = getSelectedBank() || 'Not selected';

  if (walletInfo) walletInfo.hidden = !isWallet;
  if (dWalletRow) dWalletRow.hidden = !isWallet;
  if (dWallet) dWallet.textContent = 'QRIS';
}

document.querySelectorAll('input[name="payment"]').forEach(input => {
  input.addEventListener('change', syncPaymentUI);
});

document.querySelectorAll('input[name="bank"]').forEach(input => {
  input.addEventListener('change', syncPaymentUI);
});

syncPaymentUI();

// Ubah alamat 
document.getElementById('btnEdit').addEventListener('click', () => {
  const alamat = prompt('Enter your shipping address:');
  if (alamat && alamat.trim() !== '') {
    document.getElementById('addressText').textContent = alamat.trim();
  }
});

// Buat pesanan
document.getElementById('btnOrder').addEventListener('click', () => {
  if (cart.length === 0) {
    alert('There are no items to check out.');
    return;
  }

  const payment = document.querySelector('input[name="payment"]:checked');
  const alamat = document.getElementById('addressText').textContent.trim();

  if (!alamat) {
    alert('Please enter your shipping address first (click "Edit").');
    return;
  }

  if (!payment) {
    alert('Please select a payment method first.');
    return;
  }

  // Metode E-Wallet: buat pesanan QRIS lalu buka halaman QR otomatis
  if (payment.value === 'E-Wallet') {
    const ewallet = window.KlaedeEwallet;

    if (!ewallet || typeof ewallet.start !== 'function') {
      alert('E-Wallet payment is not available right now. Please try another method.');
      return;
    }

    const shippingInput = document.querySelector('input[name="shipping"]:checked');
    const shippingValue = shippingInput ? Number(shippingInput.value) : 0;
    const shippingMethod = shippingValue === 20000 ? 'Express' : 'Regular';

    const walletItems = cart.map(item => ({
      id: item.id,
      name: item.name,
      price: Number(item.price) || 0,
      qty: Number(item.qty) || 1,
      img: item.img || '',
      size: item.size || (item.option && item.option.type === 'size' ? item.option.value : ''),
      color: item.color || (item.option && item.option.type === 'color' ? item.option.value : ''),
      variant: getItemVariant(item)
    }));

    try {
      ewallet.start({
        items: walletItems,
        shippingValue,
        shippingMethod,
        address: alamat
      });
      removeOrderedItems();
    } catch (error) {
      console.error(error);
      alert('Unable to create the e-wallet payment. Please try again.');
    }

    return;
  }

  // Metode Bank: buat nomor Virtual Account lalu buka halaman pembayaran
  if (payment.value === 'Bank') {
    const bank = getSelectedBank();

    if (!bank) {
      alert('Please select a destination bank first.');
      return;
    }

    const order = buildBankOrder(bank);
    const orders = loadOrders();
    orders.unshift(order);
    saveOrders(orders);

    removeOrderedItems();

    window.location.href = `../belumpaid.html?order=${encodeURIComponent(order.orderNumber)}`;
    return;
  }

  // Simpan pesanan COD ke klaede_orders dengan status 'shipped'
  const now = new Date();
  const existingOrders = loadOrders();
  const shippingInput = document.querySelector('input[name="shipping"]:checked');
  const shippingValue = shippingInput ? Number(shippingInput.value) : 0;
  const subtotalValue = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalValue = subtotalValue + shippingValue;
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const first = cart[0];
  const firstVariant = getItemVariant(first);

  const directOrder = {
    orderNumber: generateOrderNumber(existingOrders),
    orderDate: formatDateID(now),
    orderDateISO: now.toISOString(),
    createdAt: now.getTime(),
    status: 'shipped',
    paymentStatus: 'pending',
    isPaid: false,
    arrived: false,
    paymentMethod: payment.value,
    address: alamat,
    shippingMethod: shippingValue === 20000 ? 'Express' : 'Regular',
    shippingFee: rp(shippingValue),
    subtotal: rp(subtotalValue),
    totalPayment: rp(totalValue),
    productImage: first.img || '',
    productName: first.name,
    productVariant: firstVariant ? `${firstVariant} • x${totalQty}` : `x${totalQty}`,
    productPrice: rp(first.price),
    paidTo: 'Klaede',
    completedTime: '',
    headline: 'Estimated Arrival: 2–3 Days',
    courier: 'Klaede Express',
    trackingNumber: 'KLD' + Math.floor(100000000 + Math.random() * 900000000),
    history: [
      { label: 'Package is in transit with Klaede Express', date: formatDateTimeID(now) },
      { label: 'Package handed over to courier', date: formatDateTimeID(now) },
      { label: 'Order confirmed (COD)', date: formatDateTimeID(now) }
    ]
  };

  existingOrders.unshift(directOrder);
  saveOrders(existingOrders);

  alert('Order placed successfully!\nPayment method: ' + payment.value + '\nTotal: ' + dTotal.textContent);
  removeOrderedItems();
  window.location.href = '../tracking%20paket/tracking.html?status=shipped';
});

renderProducts();
updateDetail();

// Kalau datang dari cart, mundur satu langkah di riwayat
const btnBack = document.getElementById('btnBack');
if (btnBack) {
  btnBack.addEventListener('click', () => {
    if (history.length > 1 && document.referrer.indexOf('/cart/') !== -1) history.back();
    else window.location.href = '../cart/cart.html';
  });
}