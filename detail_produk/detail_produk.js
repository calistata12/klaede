var DETAIL_PAGE = 'detail_produk.html';
var ROOT = '../';
function assetPath(src) {
  return /^(https?:|\/|data:)/.test(src) ? src : ROOT + src;
}

function rupiah(n) { return 'Rp. ' + Number(n).toLocaleString('id-ID'); }
function photoHTML(src, extraClass) {
  if (src) {
    return '<div class="photo ' + extraClass + '"><img src="' + assetPath(src) + '" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></div>';
  }
  return '<div class="photo ' + extraClass + '"><div class="fig"><div class="head"></div><div class="shirt"></div><div class="pants"></div></div></div>';
}

function pickOne(groupId, cls) {
  var items = document.querySelectorAll('#' + groupId + ' .' + cls);
  items.forEach(function (btn) {
    btn.addEventListener('click', function () {
      items.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
    });
  });
}

var CART_KEY = 'klaedeCart';
var SWATCH_HEX = {
  'sw-white': '#ffffff', 'sw-black': '#000000', 'sw-grey': '#c4b9b8',
  'sw-gold': '#e7c658ff', 'sw-silver': '#c0c0c0', 'sw-rosegold': '#b76e79',
  'sw-brown': '#7b4a2d', 'sw-cream': '#f1e6d0', 'sw-navy': '#1f2a44',
  'sw-blue': '#6f8fb3', 'sw-green': '#7c8a6c', 'sw-red': '#b3342f', 'sw-pink': '#e7a9b4',
  'sw-beige': '#d8c3a5', 'sw-charcoal': '#5a5d63', 'sw-lightblue': '#8e9fb1', 'sw-sage': '#8f9c7e',
  'sw-bluestripe': 'repeating-linear-gradient(90deg,#f4f4f6 0 3px,#7f95b3 3px 6px)',
  'sw-darkbrown': '#4f4430', 'sw-navyblue': '#2b3f66',
  'sw-beige': '#d8c3a5', 'sw-charcoal': '#4a4d52'
};

function loadCart() {
  try {
    var saved = JSON.parse(localStorage.getItem(CART_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (e) {}
  return [];
}
function saveCart(cart) {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
}

function showNotice(msg, isError) {
  var el = document.getElementById('cartNotice');
  if (!el) {
    el = document.createElement('div');
    el.id = 'cartNotice';
    el.setAttribute('role', 'status');
    el.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);padding:12px 20px;border-radius:10px;color:#fff;font-size:.85rem;z-index:9999;box-shadow:0 6px 20px rgba(0,0,0,.25);transition:opacity .25s';
    document.body.appendChild(el);
  }
  el.style.background = isError ? '#a8322a' : '#3b1a1a';
  el.innerHTML = msg;
  el.style.opacity = '1';
  clearTimeout(showNotice._t);
  showNotice._t = setTimeout(function () { el.style.opacity = '0'; }, 2600);
}

// Masukkan produk + size/warna terpilih ke keranjang (localStorage 'klaedeCart')
function addToCart(p, colorList) {
  var sizeBtn = document.querySelector('#sizes .size-btn.active');
  var colorBtn = document.querySelector('#colors .color-btn.active');
  var needSize = p.sizes && p.sizes.length;

  if (needSize && !sizeBtn) {
    var box = document.getElementById('sizes');
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showNotice('Pilih ukuran terlebih dahulu.', true);
    return;
  }

  var size = sizeBtn ? sizeBtn.textContent.trim() : '';
  var colorIdx = colorBtn ? Number(colorBtn.dataset.idx) : -1;
  // Warna hanya disimpan kalau produk memang punya data warna di products.js
  // (swatch default White/Black/Grey hanya tampilan, bukan varian asli)
  var hasRealColors = p.colors && p.colors.length;
  var color = (hasRealColors && colorIdx >= 0) ? colorList[colorIdx] : null;
  var colorName = color ? color.name : '';
  var colorHex = color ? (SWATCH_HEX[color.css] || '#c9b49d') : '';

  // id unik per varian: produk yang sama dengan size/warna berbeda = baris berbeda di cart
  var id = [p.id, size, colorName].filter(Boolean).join('__');
  var img = p.images && p.images.length ? p.images[0] : '';

  var cart = loadCart();
  var found = cart.find(function (i) { return String(i.id) === id; });
  if (found) {
    found.qty++;
  } else {
    cart.push({
      id: id,
      productId: p.id,
      name: p.name,
      price: p.price,
      qty: 1,
      img: img,
      size: size,
      color: colorName,
      colorHex: colorHex,
      option: size ? { type: 'size', value: size } : (color ? { type: 'color', value: colorHex } : null),
      tall: false
    });
  }
  saveCart(cart);

  var label = [size && 'Size ' + size, colorName].filter(Boolean).join(' • ');
  showNotice(p.name + (label ? ' (' + label + ')' : '') + ' ditambahkan. <a href="../cart/cart.html" style="color:#fff;text-decoration:underline;margin-left:8px">Lihat cart</a>');
}

function renderProduct(p) {
  document.title = p.name;
  var catalogPage = { women: 'women.html', men: 'men.html', accessories: 'accessories.html' }[p.collection];
  if (catalogPage) document.getElementById('closeBtn').href = ROOT + catalogPage;
  document.getElementById('productTitle').textContent = p.name;
  document.getElementById('productPrice').textContent = rupiah(p.price);

  var oldEl = document.getElementById('productOld');
  if (p.oldPrice) { oldEl.textContent = rupiah(p.oldPrice); } else { oldEl.style.display = 'none'; }

  document.getElementById('productRating').innerHTML =
    p.rating + ' <i class="bi bi-star-fill"></i>' + (p.reviews ? ' (' + p.reviews + ' Reviews)' : '');

  // Galeri: foto utama + thumbnail (klik thumbnail untuk mengganti foto utama)
  var imgs = p.images && p.images.length ? p.images : [null];
  var list = [];
  for (var i = 0; i < 3; i++) list.push(imgs[i % imgs.length]);
  var main = document.getElementById('mainPhoto');
  var thumbs = document.getElementById('thumbs');
  main.innerHTML = photoHTML(list[0], 'main-photo');
  thumbs.innerHTML = list.map(function (src, i) {
    return '<div class="col-4" data-i="' + i + '">' + photoHTML(src, 'thumb') + '</div>';
  }).join('');
  thumbs.querySelectorAll('[data-i]').forEach(function (el) {
    el.addEventListener('click', function () {
      main.innerHTML = photoHTML(list[Number(el.dataset.i)], 'main-photo');
    });
  });
  var hasSizes = p.sizes && p.sizes.length;
  var colorList = (p.colors && p.colors.length) ? p.colors
  : (p.collection === 'accessories' ? [] : [
      { name: 'White', css: 'sw-white' },
      { name: 'Black', css: 'sw-black' },
      { name: 'Grey',  css: 'sw-grey' }
    ]);
  var hasColors = colorList.length;
  var selTitle = document.getElementById('selTitle');
  if (!hasSizes && !hasColors) { selTitle.style.display = 'none'; }
  else if (!hasSizes) { selTitle.textContent = 'Select colour'; }
  else if (!hasColors) { selTitle.textContent = 'Select size'; }
  document.getElementById('sizes').style.display = hasSizes ? '' : 'none';
  document.getElementById('colors').style.display = hasColors ? '' : 'none';
  document.getElementById('sizes').innerHTML = (p.sizes || []).map(function (s) {
    return '<button class="size-btn">' + s + '</button>';
  }).join('');
  document.getElementById('colors').innerHTML = colorList.map(function (c, i) {
    return '<button class="color-btn' + (i === 0 ? ' active' : '') + '" data-idx="' + i + '"><span class="swatch ' + c.css + '"></span>' + c.name + '</button>';
  }).join('');
  pickOne('sizes', 'size-btn');
  pickOne('colors', 'color-btn');

  // Tombol ADD TO CART
  var cartBtn = document.querySelector('.btn-cart');
  cartBtn.onclick = function () { addToCart(p, colorList); };

  // Deskripsi & detail
  var d = (p.description && p.description[0] && p.description[0].indexOf('Isi deskripsi') !== 0)
  ? p.description.slice()
  : [
      p.name + ' (' + p.tagline + ') is made from ' + String(p.material).toLowerCase() + ' for a soft feel, a neat fit, and all-day comfort.',
      'Its clean design makes it easy to style with your favourite pieces, making it a smart addition to your wardrobe.'
    ];
  var html = '<p><strong>' + p.name + '</strong> ' + d[0].replace(p.name, '').trim() + '</p>';
  if (d.length > 1) html += '<p class="mt-2">' + d.slice(1).join('</p><p class="mt-2">') + '</p>';
  document.getElementById('descText').innerHTML = html;

  var rows = [
    ['Product Name', p.name],
    ['Category', p.category],
    ['Material', p.material]
  ];
  if (p.model) rows.push(['Model', p.model]);
  if (hasSizes) rows.push(['Size', p.sizes.join(', ')]);
  document.getElementById('detailList').innerHTML = rows.map(function (r, i) {
    return '<div class="detail-row' + (i === rows.length - 1 ? ' mb-0' : '') + '"><span class="k">' + r[0] +
           '</span><span class="s">:</span><span class="v">' + r[1] + '</span></div>';
  }).join('');

  // Produk serupa: maksimal 3 produk lain dari katalog yang sama (women / men / accessories)
  var others = PRODUCTS.filter(function (x) { return x.id !== p.id && x.collection === p.collection; }).slice(0, 3);
  if (!others.length) { document.getElementById('relatedTitle').style.display = 'none'; }
  document.getElementById('relatedList').innerHTML = others.map(function (x) {
    var img = x.images && x.images.length
      ? '<img src="' + assetPath(x.images[0]) + '" alt="" class="rel-img" style="width:100%;object-fit:cover;display:block">'
      : '<div class="rel-img ' + (x.placeholder || 'r1') + '"></div>';
    return '<div class="col-12 col-sm-4">' +
      '<a href="' + DETAIL_PAGE + '?id=' + encodeURIComponent(x.id) + '" class="rel-card">' +
        '<div class="rel-img-wrap">' + img + '</div>' +
        '<div class="rel-body"><div class="rel-name">CLOTHES - ' + x.name + '</div><div class="rel-sub">' + x.tagline + '</div></div>' +
        '<div class="rel-price">' + rupiah(x.price).replace('Rp. ', 'Rp.') + '</div>' +
      '</a></div>';
  }).join('');
}

(function () {
  var id = new URLSearchParams(location.search).get('id');
  // Tanpa ?id= -> tampilkan produk pertama (berguna saat membuka file langsung)
  var product = null;
if (!id) {
  product = PRODUCTS[0];
} else {
  var want = id.toLowerCase();
  product = PRODUCTS.find(function (x) { return x.id.toLowerCase() === want; }) ||
            PRODUCTS.find(function (x) { return x.id.toLowerCase().indexOf(want) === 0; });
}

      if (!product) {
    document.getElementById('productView').innerHTML =
      '<div class="text-center py-5"><h2 class="sec-title">Produk tidak ditemukan</h2>' +
      '<p class="p-note mt-2">id yang dicari: <strong>' + id + '</strong></p>' +
      '<p class="p-note mt-2">Jumlah produk yang terbaca: <strong>' + PRODUCTS.length + '</strong></p>' +
      '<p class="p-note mt-2" style="word-break:break-all">' + PRODUCTS.map(function (x) { return x.id; }).join(', ') + '</p>' +
      '<a href="javascript:history.back()" class="btn-cart d-inline-block text-decoration-none mt-3" style="max-width:220px;padding:12px 0">Kembali</a></div>';
    return;
  }
  renderProduct(product);
})();
