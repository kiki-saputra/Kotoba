Kihongo.kuis = function ({ localStorage, aktif }) {
  var semuaArah = [
    { id: 'kanji->meaning', soal: 'kanji', jawab: 'meaning', badge: 'KANJI → ARTI', nama: 'Kanji → Arti', tombol: 'ARAH: KANJI → ARTI ▾' },
    { id: 'meaning->kanji', soal: 'meaning', jawab: 'kanji', badge: 'ARTI → KANJI', nama: 'Arti → Kanji', tombol: 'ARAH: ARTI → KANJI ▾' },
    { id: 'meaning->reading', soal: 'meaning', jawab: 'reading', badge: 'ARTI → HIRAGANA', nama: 'Arti → Hiragana', tombol: 'ARAH: ARTI → HIRAGANA ▾' },
    { id: 'reading->meaning', soal: 'reading', jawab: 'meaning', badge: 'HIRAGANA → ARTI', nama: 'Hiragana → Arti', tombol: 'ARAH: HIRAGANA → ARTI ▾' },
    { id: 'kanji->reading', soal: 'kanji', jawab: 'reading', badge: 'KANJI → HIRAGANA', nama: 'Kanji → Hiragana', tombol: 'ARAH: KANJI → HIRAGANA ▾' },
    { id: 'reading->kanji', soal: 'reading', jawab: 'kanji', badge: 'HIRAGANA → KANJI', nama: 'Hiragana → Kanji', tombol: 'ARAH: HIRAGANA → KANJI ▾' }
  ];

  // Kartu 2 kolom (mis. template bunpou: pola;arti) tidak punya bacaan terpisah,
  // jadi arah yang memakai Hiragana hanya duplikat dan dibuang -> tersisa 2 arah.
  function tanpaBacaan(item) { return !item.reading || item.reading === item.kanji; }
  function arahBerlaku(item) {
    var sebagian = tanpaBacaan(item);
    return semuaArah.filter(function(a) {
      if (!item[a.soal] || !item[a.jawab] || item[a.soal] === item[a.jawab]) return false;
      if (sebagian && (a.soal === 'reading' || a.jawab === 'reading')) return false;
      return true;
    });
  }
  function kunciItem(item) {
    return (item.kanji || '') + '||' + (item.reading || '') + '||' + (item.meaning || '');
  }
  function kocokArray(arr) {
    var salinan = arr.slice();
    for (var i = salinan.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = salinan[i];
      salinan[i] = salinan[j];
      salinan[j] = tmp;
    }
    return salinan;
  }

  function normalisasiTeks(str) {
    return (str || '').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function jarakLevenshtein(a, b) {
    var s = normalisasiTeks(a);
    var t = normalisasiTeks(b);
    if (s === t) return 0;
    if (!s.length) return t.length;
    if (!t.length) return s.length;
    var dp = [];
    for (var i = 0; i <= s.length; i++) dp[i] = [i];
    for (var j = 0; j <= t.length; j++) dp[0][j] = j;
    for (var i2 = 1; i2 <= s.length; i2++) {
      for (var j2 = 1; j2 <= t.length; j2++) {
        var biaya = s.charAt(i2 - 1) === t.charAt(j2 - 1) ? 0 : 1;
        dp[i2][j2] = Math.min(dp[i2 - 1][j2] + 1, dp[i2][j2 - 1] + 1, dp[i2 - 1][j2 - 1] + biaya);
      }
    }
    return dp[s.length][t.length];
  }

  function hitungKemiripan(kandidat, target) {
    var a = normalisasiTeks(kandidat);
    var b = normalisasiTeks(target);
    var lenMax = Math.max(a.length, b.length, 1);
    var dist = jarakLevenshtein(a, b);
    var skorEdit = 1 - Math.min(1, dist / lenMax);

    var charsA = Array.from(a);
    var charsB = Array.from(b);
    var samaChar = 0;
    var salinanB = charsB.slice();
    for (var i = 0; i < charsA.length; i++) {
      var idx = salinanB.indexOf(charsA[i]);
      if (idx !== -1) {
        samaChar++;
        salinanB.splice(idx, 1);
      }
    }
    var skorChar = samaChar / Math.max(charsA.length, charsB.length, 1);

    var kataA = a.split(' ').filter(Boolean);
    var kataB = b.split(' ').filter(Boolean);
    var samaKata = 0;
    if (kataA.length > 0 && kataB.length > 0) {
      var setB = {};
      kataB.forEach(function(w) { setB[w] = true; });
      kataA.forEach(function(w) { if (setB[w]) samaKata++; });
    }
    var skorKata = (kataA.length > 0 && kataB.length > 0) ? (samaKata / Math.max(kataA.length, kataB.length)) : 0;

    return skorEdit * 0.45 + skorChar * 0.35 + skorKata * 0.20;
  }

  function pilihPengecohCerdas(poolItem, arah, jawabanBenar) {
    var kolomSoal = arah.soal;
    var kolomJawab = arah.jawab;
    var nilaiSoalAktif = normalisasiTeks(aktif()[kolomSoal]);
    var nilaiJawabBenar = normalisasiTeks(jawabanBenar);

    var unikKandidat = {};
    poolItem.forEach(function(entri) {
      var opsiCalon = (entri[kolomJawab] || '').trim();
      if (!opsiCalon) return;
      var normOpsi = normalisasiTeks(opsiCalon);
      if (normOpsi === nilaiJawabBenar) return;
      var soalEntri = normalisasiTeks(entri[kolomSoal]);
      if (nilaiSoalAktif && soalEntri && soalEntri === nilaiSoalAktif) return;
      if (!unikKandidat[normOpsi]) unikKandidat[normOpsi] = opsiCalon;
    });

    var daftarCalon = Object.keys(unikKandidat).map(function(k) {
      var teks = unikKandidat[k];
      return {
        teks: teks,
        skor: hitungKemiripan(teks, jawabanBenar) + (Math.random() - 0.5) * 0.24
      };
    });

    daftarCalon.sort(function(x, y) { return y.skor - x.skor; });

    var hasil = [];
    var tingkat = localStorage.getItem('kotoba_tingkat') || 'sulit';
    var jumlahMirip = tingkat === 'mudah' ? 0 : (tingkat === 'sedang' ? 1 : 3);
    for (var i = 0; i < daftarCalon.length && hasil.length < jumlahMirip; i++) hasil.push(daftarCalon[i].teks);
    var sisaCalon = kocokArray(daftarCalon.slice(hasil.length));
    for (var n = 0; n < sisaCalon.length && hasil.length < 3; n++) hasil.push(sisaCalon[n].teks);

    return hasil;
  }
  return { semuaArah, tanpaBacaan, arahBerlaku, kunciItem, kocokArray, normalisasiTeks, pilihPengecohCerdas };
};
