// ===== Data keranjang (sama dengan cart.js, dibaca dari localStorage) =====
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

// ===== Helper format =====
const formatNumber = n => n.toLocaleString('id-ID');
const rp = n => 'Rp. ' + formatNumber(n);

// ===== Elemen =====
const productList = document.getElementById('productList');
const dProduct = document.getElementById('dProduct');
const dShipping = document.getElementById('dShipping');
const dTotal = document.getElementById('dTotal');
const grandTotal = document.getElementById('grandTotal');

// ===== Render produk dari keranjang =====
function renderProducts() {
  productList.innerHTML = '';

  if (cart.length === 0) {
    productList.innerHTML = `
      <section class="card card-maroon product empty-card">
        <h2 class="store-name">Tidak ada barang untuk di-checkout</h2>
        <p class="empty-note">Keranjang kamu kosong. <a href="cart.html">Kembali ke keranjang</a></p>
      </section>`;
    return;
  }

  cart.forEach(item => {
    const selectedSize = item.option && item.option.type === 'size' ? item.option.value : (item.size || '');
    const dotColor = item.option && item.option.type === 'color' ? item.option.value : '#c9b49d';

    const sizeOptions = ['', 'S', 'M', 'L', 'XL']
      .map(s => `<option value="${s}" ${s === selectedSize ? 'selected' : ''}>${s}</option>`)
      .join('');

    const el = document.createElement('section');
    el.className = 'card card-maroon product';
    el.innerHTML = `
      <h2 class="store-name">Nama Toko Produk</h2>

      <div class="product-row">
        <div class="product-img">
          <img src="${item.img}" alt="${item.name}" onerror="this.style.display='none'">
        </div>

        <div class="product-info">
          <h3>${item.name}</h3>

          <div class="opt-row">
            <span>Size</span>
            <select class="size-pill" data-id="${item.id}" aria-label="Ukuran">${sizeOptions}</select>
            <span class="color-label">Select Color</span>
            <span class="color-dot" style="background:${dotColor}"></span>
          </div>

          <p class="price">Rp ${formatNumber(item.price)}</p>

          <div class="opt-row qty-row">
            <span>Quantity</span>
            <div class="qty">
              <button type="button" data-act="minus" data-id="${item.id}" aria-label="Kurangi">−</button>
              <span>${item.qty}</span>
              <button type="button" data-act="plus" data-id="${item.id}" aria-label="Tambah">+</button>
            </div>
          </div>
        </div>
      </div>
    `;
    productList.appendChild(el);
  });
}

// ===== Hitung rincian pembayaran =====
function updateDetail() {
  const ongkir = cart.length ? Number(document.querySelector('input[name="shipping"]:checked').value) : 0;
  const produk = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const total = produk + ongkir;

  dProduct.textContent = rp(produk);
  dShipping.textContent = rp(ongkir);
  dTotal.textContent = rp(total);
  grandTotal.textContent = formatNumber(total);
}

// ===== Quantity & ukuran per produk =====
productList.addEventListener('click', e => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;

  const item = cart.find(i => i.id === Number(btn.dataset.id));
  if (!item) return;

  if (btn.dataset.act === 'plus') item.qty++;
  if (btn.dataset.act === 'minus' && item.qty > 1) item.qty--;

  saveCart();
  renderProducts();
  updateDetail();
});

productList.addEventListener('change', e => {
  if (!e.target.classList.contains('size-pill')) return;
  const item = cart.find(i => i.id === Number(e.target.dataset.id));
  if (item) {
    item.size = e.target.value;
    saveCart();
  }
});

// ===== Opsi pengiriman =====
document.querySelectorAll('input[name="shipping"]').forEach(input => {
  input.addEventListener('change', updateDetail);
});

// ===== Ubah alamat =====
document.getElementById('btnEdit').addEventListener('click', () => {
  const alamat = prompt('Masukkan alamat pengiriman:');
  if (alamat && alamat.trim() !== '') {
    document.getElementById('addressText').textContent = alamat.trim();
  }
});

// ===== Buat pesanan =====
document.getElementById('btnOrder').addEventListener('click', () => {
  if (cart.length === 0) {
    alert('Tidak ada barang untuk di-checkout.');
    return;
  }

  const payment = document.querySelector('input[name="payment"]:checked');
  const alamat = document.getElementById('addressText').textContent.trim();

  if (!alamat) {
    alert('Silakan isi alamat pengiriman terlebih dahulu (klik "Ubah").');
    return;
  }

  if (!payment) {
    alert('Silakan pilih metode pembayaran terlebih dahulu.');
    return;
  }

  alert('Pesanan berhasil dibuat!\nMetode pembayaran: ' + payment.value + '\nTotal: ' + dTotal.textContent);

  // Keranjang dikosongkan setelah pesanan dibuat
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  window.location.href = 'index.html';
});

renderProducts();
updateDetail();
