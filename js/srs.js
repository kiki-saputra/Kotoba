Kihongo.srs = function (localStorage, kunciTgl) {
  function hariKe() { return Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000); }
  function acakDari(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  // SM-2+ ringan: kompatibel mundur dengan data SRS lama (i, e, n, due, h, dll.).
  function fuzzInterval(hari, pct) {
    if (!hari || hari < 7) return hari;
    var p = (typeof pct === 'number') ? pct : 0.05;
    var spread = Math.max(1, Math.round(hari * p));
    var delta = Math.floor(Math.random() * (spread * 2 + 1)) - spread;
    return Math.max(1, hari + delta);
  }

  function labelIntervalSrs(hari) {
    var n = Math.round(hari || 0);
    if (n <= 0) return 'hari ini';
    if (n === 1) return '1 hr';
    if (n < 30) return n + ' hr';
    if (n < 365) return Math.round(n / 30) + ' bln';
    return (n / 365).toFixed(1) + ' thn';
  }

  // Sisa hari sampai tanggal target (0 jika target belum diatur atau sudah lewat)
  function sisaHariTarget() {
    var u = '';
    try { u = localStorage.getItem('kotoba_tgl_jlpt') || ''; } catch (e) { return 0; }
    if (!u) return 0;
    var s = Math.round((new Date(u + 'T00:00') - new Date(kunciTgl(new Date()) + 'T00:00')) / 86400000);
    return (isFinite(s) && s > 0) ? s : 0;
  }
  // Pengaturan: interval maksimal tetap (hari, 0 = tanpa batas) dan persen soal sisipan dari deck sebelumnya
  function maksInterval() {
    var v = parseInt(localStorage.getItem('kotoba_maks_interval'), 10);
    return (isNaN(v) || v < 0) ? 180 : v;
  }
  function persenSisipan() {
    var v = parseInt(localStorage.getItem('kotoba_sisipan'), 10);
    return (isNaN(v) || v < 0) ? 25 : Math.min(60, v);
  }
  // Interval dibatasi dua hal: (1) batas tetap (default 180 hari), dan
  // (2) tanggal target: paling lama dua pertiga sisa waktu (minimal 2 hari), jadi masih ada beberapa
  // kali pengulangan sebelum hari H tanpa membuat beban harian melonjak di minggu-minggu terakhir.
  function batasiKeTarget(hari) {
    if (!hari) return hari;
    var mk = maksInterval();
    if (mk > 0) hari = Math.min(hari, mk);
    var sisa = sisaHariTarget();
    if (!sisa) return hari;
    return Math.min(hari, Math.max(2, Math.floor(sisa * 2 / 3)));
  }

  var srsDini = false; // true jika jawaban terakhir adalah review sebelum jatuh tempo (jadwal tidak diubah)

  function hitungSrsBerikutnya(rLama, easeVal, t) {
    var r = rLama ? Object.assign({}, rLama) : { i: 0, e: 2.5, n: 0, due: t, st: 'new', lap: 0 };
    r.e = (typeof r.e === 'number' && isFinite(r.e)) ? r.e : 2.5;
    r.i = (typeof r.i === 'number' && isFinite(r.i)) ? r.i : 0;
    r.n = (typeof r.n === 'number' && isFinite(r.n)) ? r.n : 0;
    r.lap = (typeof r.lap === 'number' && isFinite(r.lap)) ? r.lap : 0;

    // Review sebelum jatuh tempo (latihan bebas, atau arah lain dari kartu yang sama hari ini)
    // tidak boleh menaikkan interval/ease. Hanya jawaban Again yang tetap dihitung sebagai lapse.
    srsDini = false;
    if (rLama && typeof rLama.due === 'number' && rLama.due > t && easeVal !== '1') {
      srsDini = true;
      r.l = t;
      return r;
    }

    if (easeVal === '1') {
      // Ingat ~30% interval sebelum lapse supaya kartu matang tidak mulai dari nol selamanya
      if (r.i >= 6) r.pi = Math.max(2, Math.round(r.i * 0.3));
      r.e = Math.max(1.3, +(r.e - 0.2).toFixed(2));
      r.i = 0;
      r.n = 0;
      r.lap = r.lap + 1;
      r.st = 'relearning';
      r.due = t;
    } else if (easeVal === '2') {
      // Hard masuk hutang (diulang 2-3 hari berturut-turut), jadi interval dan tangga tidak ikut naik
      r.e = Math.max(1.3, +(r.e - 0.15).toFixed(2));
      r.i = batasiKeTarget(r.i ? r.i : 1);
      r.st = r.i >= 2 ? 'review' : 'learning';
      r.due = t + r.i;
    } else if (easeVal === '3') {
      var iGood;
      if (r.n === 0) { iGood = 1; r.st = 'learning'; }
      else if (r.n === 1) { iGood = 6; r.st = 'review'; }
      else {
        iGood = Math.max(r.i + 1, Math.round(r.i * r.e));
        if (r.pi) { iGood = Math.max(iGood, r.pi); delete r.pi; }
        iGood = fuzzInterval(iGood, 0.05);
        r.st = 'review';
      }
      r.i = batasiKeTarget(iGood);
      r.n = r.n + 1;
      r.due = t + r.i;
    } else {
      r.e = Math.min(3.0, +(r.e + 0.15).toFixed(2));
      var iEasy;
      if (r.n === 0) iEasy = 4;
      else {
        iEasy = Math.max(r.i + 2, Math.round(r.i * r.e * 1.3));
        if (r.pi) { iEasy = Math.max(iEasy, r.pi); delete r.pi; }
        iEasy = fuzzInterval(iEasy, 0.07);
      }
      r.i = batasiKeTarget(iEasy);
      r.n = r.n + 1;
      r.st = 'review';
      r.due = t + r.i;
    }
    r.l = t;
    return r;
  }
  return { hariKe, acakDari, labelIntervalSrs, sisaHariTarget, maksInterval, persenSisipan, batasiKeTarget, hitungSrsBerikutnya , get dini(){return srsDini} };
};
