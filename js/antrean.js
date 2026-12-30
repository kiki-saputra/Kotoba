Kihongo.antrean = function ({ localStorage, muatJson, cari, hariKe, hitunganHariIni, muatBaca, kunci, kunciItem, batasSalah, batasHutang, kocokArray, koleksi }) {
  function aturJaga() {
    var v = muatJson(localStorage, 'kotoba_jaga', null);
    if (v && typeof v === 'object') return { f: v.f || '', n: Math.max(0, parseInt(v.n, 10) || 0) };
    var k = koleksi().decks.filter(function(d) { return d.folder && /^kotoba$/i.test((d.nama || '').trim()); })[0];
    return { f: k ? k.id : '', n: 30 };
  }
  function deckJaga() {
    var j = aturJaga(), o = {};
    if (!j.f || !j.n) return o;
    koleksi().decks.forEach(function(d) {
      if (!d.folder && d.id === j.f) o[d.id] = 1;
      var x = d, i = 0;
      while (!d.folder && x && x.induk && i++ < 20) {
        if (x.induk === j.f) { o[d.id] = 1; break; }
        x = cari(x.induk);
      }
    });
    return o;
  }

  function bangunAntrean(sudahAda) {
    var t = hariKe(), A = [], F = [], B = [], J = [], jg = deckJaga();
    var lewat = {}, terpakai = 0;
    var liburan = new Set(deckLibur()), totalHutang = 0, harian = hitunganHariIni();
    var bandel = new Set(koleksi().daftarBandel.map(function(x) { return x.d + '|' + x.k; }));
    (sudahAda || []).forEach(function(x) { lewat[idAntrean(x)] = 1; if (x[3]) terpakai++; });
    koleksi().decks.forEach(function(d) {
      if (d.folder) return;
      var b = muatBaca(kunci('bank', d.id), []), sr = muatBaca(kunci('srs', d.id), {});
      if (!Array.isArray(b)) return;
      var libur = liburan.has(d.id);
      b.forEach(function(x) {
        var kk = kunciItem(x), r = sr[kk];
        var id = d.id + '|' + kk;
        if (r && r.h && !r.tun) totalHutang++;
        if (lewat[id] || harian[id] >= batasSalah) return;
        if (jg[d.id]) {
          if (lewat[d.id + '|' + kk] || (r && (r.tun || (r.h && (r.nx || 0) > t)))) return;
          // urutan: yang salah, jatuh tempo, belum pernah, lalu yang paling lama tidak muncul
          var u = !r ? 2 : r.h ? 0 : typeof r.due === 'number' && r.due <= t ? 1 : 3;
          J.push({ d: d.id, k: kk, h: r && r.h ? 1 : 0, l: (r && r.l) || 0, u: u, acak: Math.random() });
          return;
        }
        if (!r) { if (!libur) B.push({ d: d.id, k: kk, h: 2 }); return; }
        if (libur && !r.h) return;
        if (r.tun || (r.nx || 0) > t) return;
        if (!r.h && r.due > t && !bandel.has(id)) return;
        (r.h ? A : F).push({ d: d.id, k: kk, h: r.h ? 1 : 0, l: r.l || 0, j: r.due <= t ? 1 : 0 });
      });
    });
    A.sort(function(a, b) { return a.l - b.l; });
    F.sort(function(a, b) { return (b.j - a.j) || (a.l - b.l); });
    J.sort(function(a, b) { return (a.u - b.u) || (a.l - b.l) || (a.acak - b.acak); });
    J = J.slice(0, Math.max(0, aturJaga().n - terpakai));
    var selesai = sudahAda || [];
    var sisaUlang = batasHutang(), sisaBaru = batasBaru(totalHutang);
    selesai.forEach(function(x) { if (!x[3]) { if (x[2] === 2) sisaBaru--; else sisaUlang--; } });
    var utama = A.concat(F).slice(0, Math.max(0, sisaUlang));
    var baru = kocokArray(B).slice(0, Math.max(0, sisaBaru));
    function entri(x) { return [x.d, x.k, x.h]; }
    var jaga = J.map(function(x) { return [x.d, x.k, x.h, 1]; });
    return { adaptif: 1, tgl: t, ids: utama.map(entri).concat(jaga, baru.map(entri)), acak: 1, i: 0, lunas: 0, masuk: 0 };
  }
  function batasBaru(total) {
    var maks = jumlahBaru();
    if (localStorage.getItem('kotoba_adaptif') === '0') return maks;
    return Math.min(maks, total > 150 ? 0 : total > 100 ? 5 : total > 50 ? 15 : total > 20 ? 30 : maks);
  }

  function jumlahBaru() {
    var v = parseInt(localStorage.getItem('kotoba_baru'), 10);
    return isNaN(v) || v < 0 ? 50 : v;
  }
  function idAntrean(x) { return x[0] + '|' + x[1]; }
  // Deck yang tidak dicentang: fukushuu dan kata barunya dilewati
  function deckLibur() {
    var v = muatJson(localStorage, 'kotoba_lewati', []);
    return Array.isArray(v) ? v : [];
  }
  return { aturJaga, deckJaga, bangunAntrean, batasBaru, jumlahBaru, idAntrean, deckLibur };
};
