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
    return '<button class="color-btn' + (i === 0 ? ' active' : '') + '"><span class="swatch ' + c.css + '"></span>' + c.name + '</button>';
  }).join('');
  pickOne('sizes', 'size-btn');
  pickOne('colors', 'color-btn');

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
  var product = id ? PRODUCTS.find(function (x) { return x.id === id; }) : PRODUCTS[0];

  if (!product) {
    document.getElementById('productView').innerHTML =
      '<div class="text-center py-5"><h2 class="sec-title">Produk tidak ditemukan</h2>' +
      '<p class="p-note mt-2">Produk yang kamu cari tidak ada atau sudah dihapus.</p>' +
      '<a href="javascript:history.back()" class="btn-cart d-inline-block text-decoration-none mt-3" style="max-width:220px;padding:12px 0">Kembali</a></div>';
    return;
  }
  renderProduct(product);
})();
