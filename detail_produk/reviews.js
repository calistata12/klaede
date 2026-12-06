// ===== Ulasan pelanggan (CONTOH / dummy) =====
// Tiap produk otomatis dapat REVIEW_COUNT ulasan contoh (tetap/stabil per produk).
// Jumlah bintangnya mengikuti sebaran rating produk (rating & jumlah review di products.js),
// dan kalimatnya menyesuaikan jenis produk, material, dan warna.
// Mau pakai ulasan sendiri? Isi di products.js pada produk terkait:
//   reviewList: [
//     { name: 'Rina A.', rating: 5, date: '12 Nov 2026', text: 'Bahannya adem banget.', variant: 'Size M • White' },
//   ]
(function () {
  var REVIEW_COUNT = 20;
  var TODAY = new Date(2026, 11, 5);

  var NAMES = ['Rina A.', 'Dimas P.', 'Salsa M.', 'Budi S.', 'Nadia R.', 'Fajar H.', 'Putri L.', 'Andi W.', 'Citra D.', 'Rizky F.',
    'Maya K.', 'Agus T.', 'Dewi N.', 'Bagas Y.', 'Anisa B.', 'Yoga S.', 'Intan P.', 'Reza M.', 'Wulan D.', 'Hendra K.',
    'Lestari O.', 'Galih R.', 'Tiara S.', 'Eko P.', 'Ayu W.', 'Farhan Z.', 'Sinta H.', 'Arif N.', 'Mega L.', 'Bayu C.',
    'Nisa F.', 'Rafi A.', 'Yuni T.', 'Doni M.', 'Amel V.', 'Kevin J.', 'Laras E.', 'Tito G.', 'Vina Q.', 'Raka D.'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Placeholder: {n} nama produk, {mat} material, {col} warna (kalimat ber-{col} hanya dipakai kalau warna ada)
  // ---- Kalimat umum untuk pakaian (A = kualitas/bahan) ----
  var CLOTH_A = {
    5: ['Bahan {mat}-nya terasa halus dan berkualitas, nyaman banget di kulit.', 'Kualitas {mat}-nya bagus, tidak gerah dipakai seharian.',
        '{n} ini kualitasnya melebihi ekspektasi saya, jahitannya rapi sampai ke detail.', 'Warna {col} persis seperti di foto, tidak pucat sama sekali.',
        'Bahannya {mat} dan terasa premium, sudah beberapa kali dicuci tetap awet.', 'Beli {n} karena penasaran, ternyata worth it banget.'],
    4: ['Bahan {mat}-nya enak dan nyaman, kualitas sepadan dengan harganya.', 'Jahitan rapi dan warna {col} sesuai foto.',
        '{n} ini bagus, bahan {mat}-nya terasa adem.', 'Kualitasnya bagus dan sesuai deskripsi.'],
    3: ['Bahan {mat}-nya oke, tapi tidak sehalus yang saya bayangkan.', 'Secara keseluruhan lumayan untuk harganya.',
        '{n} ini cukup oke, tapi ada beberapa benang yang keluar di jahitan.']
  };

  // ---- B = fit/penampilan, per jenis pakaian ----
  var CLOTH_B = {
    shirt: {
      5: ['Potongannya pas di badan dan jatuhnya rapi, cocok buat kantor.', 'Dipakai dengan celana kain atau chino sama-sama bagus.',
          'Lengannya pas dan mudah digulung kalau mau tampil santai.', 'Tidak gampang kusut, setelah dicuci cukup disetrika sebentar.'],
      4: ['Hanya lengannya sedikit panjang buat saya.', 'Ukuran agak besar, sebaiknya ambil satu size lebih kecil kalau suka yang slim.', 'Perlu disetrika dulu sebelum dipakai.'],
      3: ['Ukurannya agak kecil di bagian bahu.', 'Lebih gampang kusut dari yang saya kira.', 'Warnanya sedikit berbeda di bawah cahaya lampu.']
    },
    trousers: {
      5: ['Potongannya rapi dan jatuhnya bagus di kaki.', 'Pinggangnya pas dan nyaman dipakai duduk lama.',
          'Cocok dipakai ke kantor maupun jalan santai.', 'Tidak gampang kusut dan tidak menerawang.'],
      4: ['Perlu dipendekkan sedikit di bagian bawah.', 'Pinggang sedikit longgar tapi masih aman dengan ikat pinggang.', 'Bagus, hanya perlu disetrika sebelum dipakai.'],
      3: ['Agak kecil di bagian paha, sebaiknya naik satu size.', 'Panjangnya kurang pas untuk saya yang tinggi.', 'Gampang kusut kalau dipakai duduk lama.']
    },
    set: {
      5: ['Setelannya terlihat rapi dan serasi, banyak yang memuji.', 'Padu padannya mudah, tinggal pakai langsung terlihat matching.',
          'Cocok untuk acara formal maupun kerja.', 'Siluetnya enak dan membuat penampilan lebih elegan.'],
      4: ['Perlu disetrika dulu sebelum dipakai.', 'Ukuran sedikit besar di bagian pinggang.', 'Warna sedikit lebih gelap dari foto, tapi tetap bagus.'],
      3: ['Salah satu bagian terasa lebih kecil dari yang lain.', 'Jahitannya kurang rapi di beberapa bagian.', 'Bahannya agak mudah kusut.']
    },
    skirt: {
      5: ['Jatuhnya cantik dan bergerak anggun saat dipakai.', 'Panjang midi-nya pas dan mudah dipadukan dengan atasan apa saja.',
          'Pinggangnya nyaman dan tidak sesak.', 'Dipakai ke kantor atau jalan-jalan sama-sama cocok.'],
      4: ['Pinggangnya sedikit longgar.', 'Cantik, tapi perlu disetrika dulu sebelum dipakai.', 'Panjangnya sedikit lebih pendek dari bayangan saya.'],
      3: ['Gampang kusut dan harus sering disetrika.', 'Ukurannya sedikit lebih besar dari size chart.', 'Warnanya agak berbeda dari foto.']
    },
    coat: {
      5: ['Hangat tapi tidak berat, potongannya sangat flattering.', 'Tali wrap-nya membuat siluet terlihat lebih ramping.',
          'Bisa dipadukan dengan outfit apa saja, selalu terlihat elegan.', 'Terlihat mahal dan nyaman dipakai di ruangan ber-AC.'],
      4: ['Lengannya sedikit panjang.', 'Hangat, hanya perlu menyesuaikan ikatan di pinggang.', 'Bagus, tapi lumayan berat kalau dipakai lama.'],
      3: ['Kurang hangat untuk cuaca yang sangat dingin.', 'Ukurannya agak besar.', 'Gampang berbulu kalau tergesek.']
    },
    outfit: {
      5: ['Warna netralnya cantik dan mudah dipadukan.', 'Siluetnya longgar dan nyaman, tidak membuat gerah.',
          'Terlihat rapi dan elegan dengan aksesori sederhana.', 'Dipakai seharian tetap nyaman dan tidak mudah kusut.'],
      4: ['Perlu disetrika dulu sebelum dipakai.', 'Ukuran sedikit besar, tapi tetap enak dipakai.', 'Warna sedikit berbeda dari foto, tapi tetap cantik.'],
      3: ['Bahannya agak tipis.', 'Ukurannya kurang pas di pinggang.', 'Jahitan kurang rapi di bagian lengan.']
    }
  };

  // ---- Aksesori: A dan B per jenis ----
  var ACC = {
    bag: {
      A: { 5: ['Kulitnya halus dan terlihat berkualitas.', 'Bentuknya kokoh dan tidak gampang penyok.', 'Jahitannya rapi sampai ke detail.', 'Hardware-nya terlihat mewah dan tidak mudah lecet.'],
           4: ['Kulitnya bagus dan rapi.', 'Bentuknya kokoh, jahitannya bagus.'], 3: ['Modelnya cantik.', 'Jahitannya cukup rapi.'] },
      B: { 5: ['Muat dompet, ponsel, dan kosmetik harian.', 'Desainnya simpel dan cocok untuk kerja maupun acara santai.', 'Handle-nya nyaman digenggam dan kuat.', 'Dipadukan dengan outfit apa saja tetap terlihat elegan.'],
           4: ['Hanya ukurannya sedikit lebih kecil dari bayangan saya.', 'Bagian dalamnya tidak terlalu banyak sekat.'], 3: ['Kulitnya agak kaku, perlu waktu supaya lebih lentur.', 'Ukurannya lebih kecil dari yang saya kira.'] }
    },
    scarf: {
      A: { 5: ['Bahan {mat}-nya halus dan jatuh dengan indah.', 'Warnanya persis seperti di foto.', 'Motifnya tajam dan terlihat mewah.', 'Ringan dan adem dipakai.'],
           4: ['Bahannya halus dan warnanya cantik.', 'Motifnya bagus dan sesuai foto.'], 3: ['Motifnya bagus.', 'Bahannya cukup halus.'] },
      B: { 5: ['Bisa dipakai di leher, di rambut, atau diikat di tas.', 'Jadi pemanis outfit yang sederhana.', 'Ukurannya pas dan simpulnya tidak mudah lepas.', 'Cocok dipadukan dengan blouse atau kemeja putih.'],
           4: ['Hanya sedikit licin saat diikat.', 'Perlu disetrika dulu karena sedikit kusut.'], 3: ['Ukurannya lebih kecil dari yang saya kira.', 'Mudah kusut dan agak licin.'] }
    },
    sunglasses: {
      A: { 5: ['Bingkainya kokoh tapi ringan.', 'Lensanya gelap pas dan nyaman di mata.', 'Finishing bingkainya halus dan rapi.', 'Bentuknya sesuai foto dan terlihat stylish.'],
           4: ['Ringan dan nyaman dipakai.', 'Bingkainya bagus dan sesuai foto.'], 3: ['Modelnya cukup bagus.', 'Bingkainya lumayan.'] },
      B: { 5: ['Nyaman dipakai lama tanpa membuat telinga sakit.', 'Cocok untuk bentuk wajah saya.', 'Dipakai jalan atau berkendara sama-sama enak.', 'Desainnya simpel dan cocok dengan outfit apa saja.'],
           4: ['Hanya sedikit longgar di telinga.', 'Lensanya agak mudah berdebu, perlu sering dilap.'], 3: ['Ukurannya agak kecil untuk wajah saya.', 'Gagangnya terasa sedikit longgar.'] }
    },
    jewelry: {
      A: { 5: ['Desainnya simpel dan elegan.', 'Kilaunya halus dan terlihat berkelas.', 'Ringan dan nyaman dipakai setiap hari.', 'Terlihat lebih mewah dari harganya.'],
           4: ['Cantik dan ringan.', 'Sesuai foto dan terlihat rapi.'], 3: ['Desainnya bagus.', 'Cukup ringan.'] },
      B: { 5: ['Cocok dipakai sendiri maupun ditumpuk dengan aksesori lain.', 'Tidak membuat alergi di kulit saya.', 'Kemasannya rapi, cocok juga untuk hadiah.', 'Dipakai ke kantor atau acara santai sama-sama cocok.'],
           4: ['Ukurannya sedikit lebih kecil dari bayangan saya.', 'Kemasannya bisa dibuat lebih rapi.'], 3: ['Ukurannya lebih kecil dari yang saya bayangkan.', 'Kilaunya kurang sama dengan di foto.'] }
    }
  };

  // ---- Penutup & bintang rendah (umum) ----
  var C = {
    5: ['Pengiriman cepat dan packing rapi.', 'Pasti beli lagi di Klaede.', 'Recommended banget!', 'Barang sampai dengan aman.', 'Packing aman, sampai dalam 3 hari.',
        'Sangat puas, worth it.', 'Akan saya rekomendasikan ke teman.', 'Terima kasih Klaede!'],
    4: ['Pengiriman cepat dan packing aman.', 'Secara keseluruhan puas.', 'Tetap recommended.', 'Pasti akan beli lagi.'],
    3: ['Cukup puas secara keseluruhan.', 'Mungkin bisa lebih baik lagi.', 'Masih mau coba produk lain dari Klaede.'],
    2: ['Kualitasnya kurang sesuai dengan harga, agak kecewa.', 'Tampilan aslinya berbeda dari foto.', 'Kurang puas, ada bagian yang kurang rapi.',
        'Hasilnya tidak seperti yang saya harapkan, ada beberapa bagian yang kurang rapi.', 'Warna dan ukuran tidak sesuai harapan, agak menyesal.', 'Biasa saja, kurang sebanding dengan harganya.'],
    1: ['Barang tidak sesuai ekspektasi, kecewa.', 'Kualitas jauh dari foto produk, tidak akan beli lagi.',
        'Sangat kecewa, produk yang datang berbeda dari yang ada di foto.', 'Kualitasnya jauh di bawah harapan, menyesal membeli.',
        'Barang sampai dalam kondisi kurang rapi dan tidak sesuai deskripsi.', 'Tidak sesuai ekspektasi sama sekali, semoga bisa diperbaiki.']
  };

  function typeOf(p) {
    var id = String(p.id).toLowerCase();
    if (/handbag/.test(id)) return 'bag';
    if (/scarf/.test(id)) return 'scarf';
    if (/sunglass/.test(id)) return 'sunglasses';
    if (/earring|bangle|bracelet/.test(id)) return 'jewelry';
    if (/skirt/.test(id)) return 'skirt';
    if (/coat/.test(id)) return 'coat';
    if (/trouser|pants/.test(id)) return 'trousers';
    if (/set|co-ord|ensemble/.test(id)) return 'set';
    if (/shirt|polo/.test(id)) return 'shirt';
    return 'outfit';
  }

  function hash(str) {
    var h = 7;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 1000003;
    return h;
  }
  function rng(seed) { // pseudo-random stabil
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
  }

  // Bagi N ulasan ke bintang 5..1 mengikuti sebaran rating produk (counts = [b5..b1])
  function starsFromCounts(counts, n) {
    var total = counts.reduce(function (a, b) { return a + b; }, 0) || 1;
    var raw = counts.map(function (c) { return c / total * n; });
    var base = raw.map(Math.floor);
    var rest = n - base.reduce(function (a, b) { return a + b; }, 0);
    raw.map(function (v, i) { return { i: i, f: v - Math.floor(v) }; })
       .sort(function (a, b) { return b.f - a.f; }).slice(0, rest).forEach(function (o) { base[o.i]++; });
    // Setiap bintang yang ada di sebaran rating (counts > 0) harus punya minimal 1 ulasan,
    // supaya filter bintang cocok dengan bar rating. Diambil dari bintang yang paling banyak.
    counts.forEach(function (c, i) {
      if (c > 0 && base[i] === 0) {
        var j = 0;
        base.forEach(function (v, k) { if (v > base[j]) j = k; });
        if (base[j] > 1) { base[j]--; base[i]++; }
      }
    });
    var out = [];
    base.forEach(function (c, i) { for (var k = 0; k < c; k++) out.push(5 - i); });
    return out;
  }

  window.buildReviews = function (p, counts) {
    if (p.reviewList && p.reviewList.length) return p.reviewList;
    var seed = hash(String(p.id)), rand = rng(seed);
    var type = typeOf(p), isAcc = !!ACC[type];
    var mat = String(p.material || '').toLowerCase();
    var rating = Number(p.rating) || 4;
    counts = counts && counts.length === 5 ? counts : (rating >= 4.995 ? [1, 0, 0, 0, 0] : [4, 3, 2, 1, 0]);

    var stars = starsFromCounts(counts, REVIEW_COUNT);
    for (var i = stars.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = stars[i]; stars[i] = stars[j]; stars[j] = t; }

    var useColor = p.collection !== 'women' && p.colors && p.colors.length; // swatch women hanya tampilan
    var used = {}, seenText = {};
    function pick(arr, key, col) {
      var pool = arr.filter(function (s) { return col || s.indexOf('{col}') < 0; });
      if (!pool.length) return '';
      if (pool.every(function (s) { return used[key + ':' + s]; })) {
        pool.forEach(function (s) { delete used[key + ':' + s]; });
      }
      var k = Math.floor(rand() * pool.length), g = 0;
      while (used[key + ':' + pool[k]] && g++ < pool.length) k = (k + 1) % pool.length;
      used[key + ':' + pool[k]] = 1;
      return pool[k];
    }

    var reviews = stars.map(function (st, i) {
      var parts = [], colName = '';
      if (p.sizes && p.sizes.length) parts.push('Size ' + p.sizes[Math.floor(rand() * p.sizes.length)]);
      if (useColor) { colName = p.colors[Math.floor(rand() * p.colors.length)].name; parts.push(colName); }
      var col = colName.toLowerCase();

      var text = '', tries = 0;
      do {
        var A, B;
        if (isAcc) {
          A = ACC[type].A[st] ? pick(ACC[type].A[st], 'A' + st, col) : '';
          B = ACC[type].B[st] ? pick(ACC[type].B[st], 'B' + st, col) : '';
        } else {
          A = CLOTH_A[st] ? pick(CLOTH_A[st], 'A' + st, col) : '';
          B = CLOTH_B[type][st] ? pick(CLOTH_B[type][st], 'B' + st, col) : '';
        }
        var Cc = C[st] ? pick(C[st], 'C' + st, col) : '';

        var pat = Math.floor(rand() * 4), segs;
        if (st <= 2) segs = [pat % 2 ? '' : A, Cc || B, ''].filter(Boolean).slice(0, 2);
        else segs = pat === 0 ? [A, B] : pat === 1 ? [B, Cc] : pat === 2 ? [A, B, Cc] : [A, Cc];
        segs = segs.filter(Boolean);
        if (!segs.length) segs = [Cc || B || A];
        text = segs.join(' ')
          .replace(/\{n\}/g, p.name).replace(/\{mat\}/g, mat).replace(/\{col\}/g, col);
      } while (seenText[text] && ++tries < 40);
      seenText[text] = 1;

      return { rating: st, text: text, variant: parts.join(' • ') };
    });

    // nama & tanggal (terbaru dulu)
    var step = 7, off = seed % NAMES.length, day = 1 + (seed % 4);
    reviews.forEach(function (r, i) {
      r.name = NAMES[(off + i * step) % NAMES.length];
      day += 3 + Math.floor(rand() * 9);
      var d = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - day);
      r.date = MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
    });
    return reviews;
  };
})();
