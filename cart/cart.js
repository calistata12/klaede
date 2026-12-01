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
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) {}
}

let cart = loadCart();
const imgSrc = p => (/^(https?:|\/|\.\.)/.test(p) ? p : '../' + p);

// Format rupiah
const formatNumber = n => n.toLocaleString('id-ID');
const rpItem = n => 'Rp. ' + formatNumber(n) + ',00';
const rpSummary = n => 'Rp.' + formatNumber(n) + ',00';

// Render daftar produk 
const cartList = document.getElementById('cartList');

function render() {
  cartList.innerHTML = '';

  if (cart.length === 0) {
    cartList.innerHTML = '<p class="empty">Shopping cart is still empty.</p>';
  }

  cart.forEach(item => {
    const el = document.createElement('article');
    el.className = 'cart-item';

    // Tampilkan size & warna sesuai pilihan di halaman detail produk
    const size = item.size || (item.option && item.option.type === 'size' ? item.option.value : '');
    const colorHex = item.colorHex || (item.option && item.option.type === 'color' ? item.option.value : '');
    let optionHtml = '';
    if (size) optionHtml += `<div class="item-option" style="background:#c9b49d" title="Size ${size}">${size}</div>`;
    if (colorHex) optionHtml += `<div class="item-option color" style="background:${colorHex}" title="${item.color || 'Warna'}"></div>`;
    if (optionHtml) optionHtml = `<div class="item-options">${optionHtml}${item.color ? `<span class="item-color-name">${item.color}</span>` : ''}</div>`;

    const checked = item.selected !== false;
    el.innerHTML = `
      <button type="button" class="item-select ${checked ? 'is-on' : ''}" data-act="select" data-id="${item.id}"
        role="radio" aria-checked="${checked}" aria-label="Pilih untuk checkout"><span></span></button>
      <div class="item-img ${item.tall ? 'tall' : ''}">
        <img src="${imgSrc(item.img)}" alt="${item.name}" onerror="this.style.display='none'">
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

function updateSummary() {
  const chosen = cart.filter(i => i.selected !== false);
  const items = chosen.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = chosen.reduce((sum, i) => sum + i.price * i.qty, 0);

  document.getElementById('sumItems').textContent = items;
  document.getElementById('sumSubtotal').textContent = rpSummary(subtotal);
  document.getElementById('sumTotal').textContent = rpSummary(subtotal);
}

cartList.addEventListener('click', e => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;

  const id = btn.dataset.id;
  const item = cart.find(i => String(i.id) === id);
  if (!item) return;

  if (btn.dataset.act === 'plus') item.qty++;
  if (btn.dataset.act === 'minus' && item.qty > 1) item.qty--;
  if (btn.dataset.act === 'select') item.selected = item.selected === false;
  if (btn.dataset.act === 'remove') cart = cart.filter(i => String(i.id) !== id);

  render();
});


document.getElementById('btnCheckout').addEventListener('click', () => {
  if (cart.length === 0) {
    alert('The cart is still empty.');
    return;
  }
  if (!cart.some(i => i.selected !== false)) {
    alert('Select at least one item to check out.');
    return;
  }
  window.location.href = '../checkout/checkout.html';
});

// Dipakai oleh tombol back (pojok kiri atas) dan tombol Continue Shopping
function goBack() {
  // Kalau cart dibuka dari checkout, jangan mundur ke checkout lagi -> ke halaman shop
  const fromCheckout = document.referrer.indexOf('/checkout/') !== -1;
  if (fromCheckout) window.location.href = '../shop.html';
  else if (history.length > 1) history.back();
  else window.location.href = '../index.html';
}
document.getElementById('btnBack').addEventListener('click', goBack);
document.getElementById('btnContinue').addEventListener('click', goBack);

render();
