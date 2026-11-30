// ===== Data keranjang (disimpan di localStorage agar terbaca di halaman Checkout) =====
const STORAGE_KEY = 'klaedeCart';

const defaultCart = [
  { id: 1, name: 'The Soft Neutral - Knitwear Sweater', price: 400000, qty: 1,
    img: 'images/sweater.jpg', option: { type: 'size', value: 'M' }, tall: false },
  { id: 2, name: 'The Classic Brown - Leather Belt', price: 700000, qty: 1,
    img: 'images/belt.jpg', option: { type: 'color', value: '#3d1418' }, tall: true }
];

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (e) {}
  return defaultCart.map(item => ({ ...item }));
}

function saveCart() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) {}
}

let cart = loadCart();

// ===== Format rupiah =====
const formatNumber = n => n.toLocaleString('id-ID');
const rpItem = n => 'Rp. ' + formatNumber(n) + ',00';
const rpSummary = n => 'Rp.' + formatNumber(n) + ',00';

// ===== Render daftar produk =====
const cartList = document.getElementById('cartList');

function render() {
  cartList.innerHTML = '';

  if (cart.length === 0) {
    cartList.innerHTML = '<p class="empty">Keranjang belanja masih kosong.</p>';
  }

  cart.forEach(item => {
    const el = document.createElement('article');
    el.className = 'cart-item';

    const optionHtml = item.option.type === 'size'
      ? `<div class="item-option" style="background:#c9b49d">${item.option.value}</div>`
      : `<div class="item-option color" style="background:${item.option.value}"></div>`;

    el.innerHTML = `
      <div class="item-img ${item.tall ? 'tall' : ''}">
        <img src="${item.img}" alt="${item.name}" onerror="this.style.display='none'">
      </div>
      <div class="item-info">
        <h3 class="item-name">${item.name}</h3>
        <p class="item-price">${rpItem(item.price)}</p>
        ${optionHtml}
        <div class="qty">
          <button type="button" data-act="minus" data-id="${item.id}" aria-label="Kurangi">−</button>
          <span>${item.qty}</span>
          <button type="button" data-act="plus" data-id="${item.id}" aria-label="Tambah">+</button>
        </div>
      </div>
      <button type="button" class="item-remove" data-act="remove" data-id="${item.id}" aria-label="Hapus">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;
    cartList.appendChild(el);
  });

  updateSummary();
  saveCart();
}

// ===== Ringkasan =====
function updateSummary() {
  const items = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  document.getElementById('sumItems').textContent = items;
  document.getElementById('sumSubtotal').textContent = rpSummary(subtotal);
  document.getElementById('sumTotal').textContent = rpSummary(subtotal);
}

// ===== Tombol + / − / hapus =====
cartList.addEventListener('click', e => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const item = cart.find(i => i.id === id);
  if (!item) return;

  if (btn.dataset.act === 'plus') item.qty++;
  if (btn.dataset.act === 'minus' && item.qty > 1) item.qty--;
  if (btn.dataset.act === 'remove') cart = cart.filter(i => i.id !== id);

  render();
});

// ===== Checkout & kembali =====
document.getElementById('btnCheckout').addEventListener('click', () => {
  if (cart.length === 0) {
    alert('Keranjang masih kosong.');
    return;
  }
  window.location.href = 'checkout.html';
});

document.getElementById('btnBack').addEventListener('click', () => {
  if (history.length > 1) history.back();
  else window.location.href = 'index.html';
});

render();
