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
    showNotice('Please select a size first.', true);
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
  showNotice(p.name + (label ? ' (' + label + ')' : '') + ' added to cart. <a href="../cart/cart.html" style="color:#fff;text-decoration:underline;margin-left:8px">View cart</a>');
}


// ===== Rating & review =====
// Jumlah review: pakai p.reviews ('1.25k' / '860') kalau ada; kalau kosong dibuat tetap (stabil) dari id produk.
function reviewInfo(p) {
  var total, label;
  if (p.reviews) {
    var r = String(p.reviews).trim().toLowerCase();
    total = r.slice(-1) === 'k' ? Math.round(parseFloat(r) * 1000) : parseInt(r.replace(/[^\d]/g, ''), 10);
    label = p.reviews;
  } else {
    var h = 0, s = String(p.id);
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000;
    total = 80 + (h % 420);
    label = String(total);
  }
  return { total: total || 0, label: label };
}

// Sebaran bintang 5..1. Pakai p.breakdown = [b5, b4, b3, b2, b1] (jumlah review) kalau diisi manual di products.js,
// kalau tidak, dihitung agar rata-ratanya cocok dengan p.rating.
function ratingBreakdown(p, total) {
  if (p.breakdown && p.breakdown.length === 5) return p.breakdown.slice();
  // Rating 5.0 = semua review bintang 5 (supaya angka dan sebaran tidak saling bertentangan)
  if ((Number(p.rating) || 0) >= 4.995) return [total, 0, 0, 0, 0];
  var m = Math.min(4.95, Math.max(1.05, Number(p.rating) || 4));
  function mean(l) {
    var sw = 0, s = 0;
    for (var k = 1; k <= 5; k++) { var w = Math.exp(l * k); sw += w; s += w * k; }
    return s / sw;
  }
  var lo = -6, hi = 6;
  for (var n = 0; n < 60; n++) { var mid = (lo + hi) / 2; if (mean(mid) < m) lo = mid; else hi = mid; }
  var lam = (lo + hi) / 2, ws = [], sum = 0;
  for (var k = 5; k >= 1; k--) { var w = Math.exp(lam * k); ws.push(w); sum += w; }
  var raw = ws.map(function (w) { return w / sum * total; });
  var counts = raw.map(Math.floor);
  var rest = total - counts.reduce(function (a, b) { return a + b; }, 0);
  raw.map(function (v, i) { return { i: i, f: v - Math.floor(v) }; })
     .sort(function (a, b) { return b.f - a.f; })
     .slice(0, rest).forEach(function (o) { counts[o.i]++; });
  return counts;
}

function starsHTML(v) {
  var out = '';
  for (var i = 1; i <= 5; i++) {
    out += v >= i - 0.25 ? '<i class="bi bi-star-fill"></i>'
         : v >= i - 0.75 ? '<i class="bi bi-star-half"></i>'
         : '<i class="bi bi-star"></i>';
  }
  return out;
}

function renderRatings(p, rv) {
  var box = document.getElementById('ratingBox');
  if (!box) return;
  var total = rv.total, counts = ratingBreakdown(p, total);
  var rows = counts.map(function (c, i) {
    var star = 5 - i, pct = total ? Math.round(c / total * 100) : 0;
    return '<div class="rb-row">' +
      '<span class="rb-star">' + star + ' <i class="bi bi-star-fill"></i></span>' +
      '<div class="rb-bar"><span style="width:' + pct + '%"></span></div>' +
      '<span class="rb-pct">' + pct + '%</span>' +
      '<span class="rb-count">' + c.toLocaleString('en-US') + '</span>' +
    '</div>';
  }).join('');
  var rating = Number(p.rating) || 0;
  box.innerHTML =
    '<div class="rb-wrap">' +
      '<div class="rb-sum">' +
        '<div class="rb-big">' + rating.toFixed(1) + '<small>/5</small></div>' +
        '<div class="rb-stars">' + starsHTML(rating) + '</div>' +
        '<div class="rb-total">' + total.toLocaleString('en-US') + ' reviews</div>' +
      '</div>' +
      '<div class="rb-bars">' + rows + '</div>' +
    '</div>' +
    '<div class="rv-list"><div class="rv-title">Customer Reviews <span class="rv-title-n" id="rvCount"></span></div>' +
    '<div class="rv-chips" id="rvChips"></div><div id="rvItems"></div>' +
    '<button type="button" class="rv-more" id="rvMore"></button></div>';
  initReviews(p, counts);
}

// Ulasan dari pelanggan yang sudah membeli (data dari reviews.js / p.reviewList)
function initReviews(p, counts) {
  if (typeof buildReviews !== 'function') return;
  var all = buildReviews(p, counts);
  var STEP = 5, shown = STEP, filter = 0; // filter 0 = semua bintang
  var chipsEl = document.getElementById('rvChips');
  var itemsEl = document.getElementById('rvItems');
  var moreEl = document.getElementById('rvMore');
  document.getElementById('rvCount').textContent = '(' + all.length + ')';

  // Chip filter selalu 5 sampai 1 (sama seperti bar rating); bintang tanpa ulasan dinonaktifkan
  chipsEl.innerHTML = [0, 5, 4, 3, 2, 1].map(function (s) {
    var has = s === 0 || all.some(function (r) { return r.rating === s; });
    return '<button type="button" class="rv-chip' + (s === filter ? ' active' : '') + '"' + (has ? '' : ' disabled title="No reviews with ' + s + ' stars yet"') +
      ' data-s="' + s + '">' + (s === 0 ? 'All' : s + ' <i class="bi bi-star-fill"></i>') + '</button>';
  }).join('');

  function draw() {
    var list = all.filter(function (r) { return !filter || r.rating === filter; });
    itemsEl.innerHTML = list.slice(0, shown).map(function (r) {
      return '<div class="rv-item">' +
        '<div class="rv-avatar">' + r.name.charAt(0) + '</div>' +
        '<div class="rv-main">' +
          '<div class="rv-head"><span class="rv-name">' + r.name + '</span>' +
            '<span class="rv-badge"><i class="bi bi-patch-check-fill"></i> Verified Purchase</span></div>' +
          '<div class="rv-meta"><span class="rv-stars">' + starsHTML(r.rating) + '</span><span class="rv-date">' + r.date + '</span></div>' +
          (r.variant ? '<div class="rv-variant">' + r.variant + '</div>' : '') +
          '<p class="rv-text">' + r.text + '</p>' +
        '</div></div>';
    }).join('');
    if (list.length > shown) {
      moreEl.style.display = '';
      moreEl.textContent = 'Show more (' + (list.length - shown) + ')';
    } else { moreEl.style.display = 'none'; }
  }
  chipsEl.querySelectorAll('.rv-chip').forEach(function (el) {
    el.onclick = function () {
      filter = Number(el.dataset.s); shown = STEP;
      chipsEl.querySelectorAll('.rv-chip').forEach(function (c) { c.classList.toggle('active', c === el); });
      draw();
    };
  });
  moreEl.onclick = function () { shown += STEP; draw(); };
  draw();
}

// ===== Size guide (satu komponen untuk semua produk) =====
var SIZE_CHARTS = {
  women_top: {
    title: "Women's Tops & Dresses",
    cols: ['Size', 'Bust', 'Waist', 'Hip'],
    rows: [
      ['S',  '82–86', '64–68', '88–92'],
      ['M',  '86–90', '68–72', '92–96'],
      ['L',  '90–94', '72–76', '96–100'],
      ['XL', '94–98', '76–80', '100–104']
    ]
  },
  women_bottom: {
    title: "Women's Skirts & Trousers",
    cols: ['Size', 'Waist', 'Hip'],
    rows: [
      ['S',  '64–68', '88–92'],
      ['M',  '68–72', '92–96'],
      ['L',  '72–76', '96–100'],
      ['XL', '76–80', '100–104']
    ]
  },
  men_top: {
    title: "Men's Tops",
    cols: ['Size', 'Chest', 'Waist', 'Shoulder'],
    rows: [
      ['S',   '90–94',   '76–80', '42'],
      ['M',   '94–98',   '80–84', '44'],
      ['L',   '98–102',  '84–88', '46'],
      ['XL',  '102–106', '88–92', '48'],
      ['XXL', '106–110', '92–96', '50']
    ]
  },
  men_bottom: {
    title: "Men's Trousers",
    cols: ['Size', 'Waist', 'Hip'],
    rows: [
      ['S',   '74–78', '92–96'],
      ['M',   '78–82', '96–100'],
      ['L',   '82–86', '100–104'],
      ['XL',  '86–90', '104–108'],
      ['XXL', '90–94', '108–112']
    ]
  }
};

// Pilih tabel: pakai p.sizeChart kalau produk punya sendiri, kalau tidak tebak dari katalog + nama
function pickSizeChart(p) {
  if (p.sizeChart) return p.sizeChart;
  var isBottom = /skirt|trouser|pant|chino|jeans|short/i.test(p.name);
  var key = (p.collection === 'men' ? 'men' : 'women') + (isBottom ? '_bottom' : '_top');
  return SIZE_CHARTS[key];
}

function buildSizeGuideHTML(p, selected) {
  var chart = pickSizeChart(p);
  var rows = chart.rows;
  if (p.sizes && p.sizes.length) {
    var only = rows.filter(function (r) { return p.sizes.indexOf(r[0]) !== -1; });
    if (only.length) rows = only;
  }
  var head = chart.cols.map(function (c) { return '<th>' + c + '</th>'; }).join('');
  var body = rows.map(function (r) {
    return '<tr class="' + (r[0] === selected ? 'is-selected' : '') + '">' +
      r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
  }).join('');

  return '<div class="sg-modal" role="dialog" aria-modal="true" aria-label="Size guide">' +
    '<div class="sg-head"><h3>Size Guide</h3><button type="button" class="sg-close" aria-label="Close">&times;</button></div>' +
    '<p class="sg-sub">' + chart.title + ' &middot; body measurements in cm</p>' +
    '<div class="sg-table-wrap"><table class="sg-table"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>' +
    '<div class="sg-tips"><strong>How to measure</strong>' +
    '<p>Bust / Chest: measure around the fullest part.</p>' +
    '<p>Waist: measure around the narrowest part of your waist.</p>' +
    '<p>Hip: measure around the fullest part of your hips.</p>' +
    '<p>Between two sizes? Choose the larger one for a looser fit.</p></div>' +
    '</div>';
}

function openSizeGuide(p) {
  var activeBtn = document.querySelector('#sizes .size-btn.active');
  var selected = activeBtn ? activeBtn.textContent.trim() : '';

  var overlay = document.createElement('div');
  overlay.className = 'sg-overlay';
  overlay.innerHTML = buildSizeGuideHTML(p, selected);
  document.body.appendChild(overlay);

  var close = function () {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
  };
  var onKey = function (e) { if (e.key === 'Escape') close(); };

  overlay.addEventListener('click', function (e) {
    if (e.target === overlay || e.target.closest('.sg-close')) close();
  });
  document.addEventListener('keydown', onKey);
}

function setupSizeGuide(p) {
  if (!(p.sizes && p.sizes.length)) return;   // produk tanpa ukuran (mis. perhiasan) tidak butuh size guide
  var sizesBox = document.getElementById('sizes');
  if (!sizesBox || document.getElementById('sizeGuideBtn')) return;

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'sizeGuideBtn';
  btn.className = 'sg-link';
  btn.innerHTML = '<i class="bi bi-rulers"></i> Size Guide';
  btn.addEventListener('click', function () { openSizeGuide(p); });
  sizesBox.insertAdjacentElement('afterend', btn);
}

function renderProduct(p) {
  document.title = p.name;
  var catalogPage = { women: 'women.html', men: 'men.html', accessories: 'accessories.html' }[p.collection];
  if (catalogPage) document.getElementById('closeBtn').href = ROOT + catalogPage;
  document.getElementById('productTitle').textContent = p.name;
  document.getElementById('productPrice').textContent = rupiah(p.price);

  var oldEl = document.getElementById('productOld');
  if (p.oldPrice) { oldEl.textContent = rupiah(p.oldPrice); } else { oldEl.style.display = 'none'; }

  var rv = reviewInfo(p);
  document.getElementById('productRating').innerHTML =
    (Number(p.rating) || 0).toFixed(1) + ' <i class="bi bi-star-fill"></i> (' + rv.label + ' Reviews)';
  renderRatings(p, rv);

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
  var first = d[0].indexOf(p.name) === 0
    ? '<strong>' + p.name + '</strong>' + d[0].slice(p.name.length)
    : d[0];
  var html = '<p>' + first + '</p>';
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
      '<div class="text-center py-5"><h2 class="sec-title">Product not found</h2>' +
      '<p class="p-note mt-2">Requested id: <strong>' + id + '</strong></p>' +
      '<p class="p-note mt-2">Products loaded: <strong>' + PRODUCTS.length + '</strong></p>' +
      '<p class="p-note mt-2" style="word-break:break-all">' + PRODUCTS.map(function (x) { return x.id; }).join(', ') + '</p>' +
      '<a href="javascript:history.back()" class="btn-cart d-inline-block text-decoration-none mt-3" style="max-width:220px;padding:12px 0">Go back</a></div>';
    return;
  }
  renderProduct(product);
  setupSizeGuide(product);
})();
