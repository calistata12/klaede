(function () {
  // Lokasi halaman detail relatif terhadap halaman katalog ini.
  // Contoh: halaman detail ada di klaede/detail_produk/detail_produk.html, katalog ada di klaede/women.html
  var DETAIL_PAGE = 'detail_produk/detail_produk.html';

  function slug(text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  document.querySelectorAll('.p-card').forEach(function (card) {
    var nameEl = card.querySelector('.p-name');
    if (!nameEl) return;
    var name = nameEl.textContent.split(' - ').slice(1).join(' - ').trim();
    var url = DETAIL_PAGE + '?id=' + encodeURIComponent(slug(name));

    var link = card.querySelector('.p-img');
    if (link) link.href = url;

    card.style.cursor = 'pointer';
    card.addEventListener('click', function (e) {
      if (e.target.closest('a')) return; // link foto sudah menangani kliknya sendiri
      window.location.href = url;
    });
  });
})();
