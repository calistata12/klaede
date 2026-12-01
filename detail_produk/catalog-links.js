(function () {
  // Lokasi halaman detail relatif terhadap halaman katalog ini.
  // Contoh: halaman detail ada di klaede/detail_produk/detail_produk.html, katalog ada di klaede/women.html
  var DETAIL_PAGE = 'detail_produk/detail_produk.html';

  function slug(text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function nameOf(card) {
    var el = card.querySelector('.p-name');
    return el ? el.textContent.split(' - ').slice(1).join(' - ').trim() : '';
  }
  function subOf(card) {
    var el = card.querySelector('.p-sub');
    return el ? el.textContent.trim() : '';
  }

  var cards = Array.prototype.slice.call(document.querySelectorAll('.p-card'));

  // Nama yang muncul lebih dari sekali di halaman ini (mis. Silk Scarf) dibedakan dengan subjudulnya,
  // aturan yang sama dipakai saat membuat id di products.js
  var count = {};
  cards.forEach(function (c) { var n = nameOf(c); count[n] = (count[n] || 0) + 1; });

  cards.forEach(function (card) {
    var name = nameOf(card);
    if (!name) return;
    var id = card.getAttribute('data-id') ||
             (count[name] > 1 ? slug(name + ' ' + subOf(card)) : slug(name));
    var url = DETAIL_PAGE + '?id=' + encodeURIComponent(id);

    var link = card.querySelector('.p-img');
    if (link) link.href = url;
    card.setAttribute('data-detail-url', url);

    card.style.cursor = 'pointer';
    card.addEventListener('click', function (e) {
      if (e.target.closest('a')) return; // link foto sudah menangani kliknya sendiri
      window.location.href = url;
    });
  });
})();
