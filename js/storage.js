Kihongo.storage = function (peringatSimpan) {
  // === PENYIMPANAN AMAN (fallback ke memori kalau diblokir browser) ===
  var penyimpananDiblokir = false;
  function amanStorage(nama) {
    try {
      var st = window[nama];
      st.getItem('__kotoba_uji__');
      return st;
    } catch (e) {
      penyimpananDiblokir = true;
      var data = {};
      return {
        getItem: function(k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
        setItem: function(k, v) { data[k] = String(v); },
        removeItem: function(k) { delete data[k]; },
        clear: function() { data = {}; },
        key: function(i) { var ks = Object.keys(data); return i < ks.length ? ks[i] : null; },
        get length() { return Object.keys(data).length; }
      };
    }
  }
  var localStorage = amanStorage('localStorage');
  var sessionStorage = amanStorage('sessionStorage');

  // === PENYIMPANAN TERTUNDA (untuk data yang ditulis tiap jawaban: srs, salah, stat) ===
  // Penulisan digabung dan dilakukan ~1,5 detik setelah jawaban terakhir. Semua akses lain
  // (baca, tulis langsung, hapus, enumerasi untuk backup) otomatis membilas dulu, jadi tidak pernah membaca data basi.
  var _tunda = {}, _tTunda = null, _tMulai = 0, _storageAsli = localStorage;
  function _bilasKunci(k) {
    if (!Object.prototype.hasOwnProperty.call(_tunda, k)) return;
    try { localStorage.setItem(k, JSON.stringify(_tunda[k])); } catch (e) { peringatSimpan(); }
  }
  function bilasSemua() {
    clearTimeout(_tTunda); _tTunda = null; _tMulai = 0;
    Object.keys(gagalTulis).forEach(function(k) {
      try { localStorage.setItem(k, gagalTulis[k]); } catch (e) { peringatSimpan(); }
    });
    Object.keys(_tunda).forEach(_bilasKunci);
  }
  function simpanTunda(k, nilai) {
    _tunda[k] = nilai;
    var kini = Date.now();
    if (!_tMulai) _tMulai = kini;
    clearTimeout(_tTunda);
    _tTunda = setTimeout(bilasSemua, kini - _tMulai >= 8000 ? 0 : 1500);
  }
  // Pertahankan versi terbaru untuk dibaca dan diekspor meski kuota habis.
  var gagalTulis = Object.create(null);
  window.addEventListener('beforeunload', function(e) {
    bilasSemua();
    if (penyimpananDiblokir || Object.keys(gagalTulis).length || Object.keys(_tunda).length) {
      e.preventDefault(); e.returnValue = true;
    }
  });
  localStorage = {
    getItem: function(k) {
      _bilasKunci(k);
      return k in gagalTulis ? gagalTulis[k] : _storageAsli.getItem(k);
    },
    setItem: function(k, v) {
      delete _tunda[k];
      try { _storageAsli.setItem(k, v); delete gagalTulis[k]; }
      catch (e) { gagalTulis[k] = String(v); peringatSimpan(); throw e; }
    },
    removeItem: function(k) {
      _storageAsli.removeItem(k); delete _tunda[k]; delete gagalTulis[k];
    },
    clear: function() { _storageAsli.clear(); _tunda = {}; gagalTulis = Object.create(null); },
    key: function(i) { bilasSemua(); return _storageAsli.key(i); },
    get length() { bilasSemua(); return _storageAsli.length; }
  };
  document.addEventListener('visibilitychange', function() { if (document.visibilityState === 'hidden') bilasSemua(); });
  window.addEventListener('pagehide', bilasSemua);

  document.addEventListener('freeze', bilasSemua);

  function muatJson(storage, kunci, fallback) {
    try {
      var raw = storage.getItem(kunci);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }


  window.kihSimpanJson = function(k, v) { return simpanJson(localStorage, k, v); };
  function simpanStr(storage, k, v) {
    try { storage.setItem(k, v); return true; } catch (e) { peringatSimpan(); return false; }
  }
  function simpanJson(storage, kunci, nilai) {
    return simpanStr(storage, kunci, JSON.stringify(nilai));
  }

  // --- Optimasi bank besar ---
  // Cache baca-saja: parse ulang hanya kalau isi localStorage berubah (jangan dipakai bila hasilnya akan diubah)
  var _cacheBaca = {};
  function muatBaca(k, fallback) {
    try {
      var raw = localStorage.getItem(k);
      if (!raw) return fallback;
      var c = _cacheBaca[k];
      if (c && c.raw === raw) return c.val;
      var v = JSON.parse(raw);
      if (v === null || v === undefined) return fallback;
      _cacheBaca[k] = { raw: raw, val: v };
      return v;
    } catch (e) { return fallback; }
  }
  return { localStorage, sessionStorage, simpanTunda, muatJson, simpanStr, simpanJson, muatBaca, penyimpananDiblokir, bilasSemua, _storageAsli , get gagalTulis(){return gagalTulis}, get tertunda(){return Object.keys(_tunda).length} };
};
