(function() {
  const penyimpanan = Kihongo.storage(peringatSimpan);
  const { localStorage, sessionStorage, simpanTunda, muatJson, simpanStr, simpanJson, muatBaca, penyimpananDiblokir, bilasSemua, _storageAsli } = penyimpanan;

    // === NAVIGASI TOMBOL/GESTUR KEMBALI (HISTORY API) ===
  var sedangPopState = false;
  function dorongRiwayat(kunciState, data) {
    if (sedangPopState) return;
    try {
      var saatIni = history.state;
      // Folder di dalam folder: state sama-sama 'folder', jadi bedakan lewat id supaya tiap tingkat punya riwayat sendiri
      var samaFolder = kunciState === 'folder' ? (saatIni && saatIni.id === (data && data.id)) : true;
      if (saatIni && saatIni.k === kunciState && samaFolder) return;
      history.pushState(Object.assign({ k: kunciState }, data || {}), '');
    } catch (e) {}
  }
  try {
    if (!history.state || !history.state.k) {
      history.replaceState({ k: 'beranda' }, '');
    }
  } catch (e) {}

  window.addEventListener('popstate', function(e) {
    sedangPopState = true;
    try {
      var dlg = document.querySelector('.dlg-pindah:not(.menutup)');
      if (dlg) {
        lepaskan(dlg);
        dorongRiwayatDariLayar();
        return;
      }
      if (modalKelola && modalKelola.style.display === 'flex' && !modalKelola.classList.contains('menutup')) {
        sembunyiModalKelola();
        keluarModeEdit();
        if (pratinjauAktif && pratinjauAktif.tipe === 'deck') {
          renderDaftarPratinjau();
        } else if (!bank.length) {
          tampilkanBeranda(true);
        } else if (!itemIni) {
          muatKartuBaru();
        }
        return;
      }
      var st = (e.state && e.state.k) || 'beranda';
      if (st === 'pratinjau_bandel') {
        bukaPratinjauBandel(true);
      } else if (st === 'pratinjau_deck') {
        var dObj = e.state.id ? cari(e.state.id) : null;
        if (dObj) bukaPratinjauDeck(dObj, true);
        else tampilkanBeranda(true);
      } else if (st === 'folder') {
        folderAktif = e.state.id || null;
        tampilkanBeranda(true);
      } else {
        folderAktif = null;
        tampilkanBeranda(true);
      }
    } finally {
      sedangPopState = false;
    }
  });

  function dorongRiwayatDariLayar() {
    if (wadahKuis.style.display === 'flex' || kotakRekap.style.display === 'block') {
      dorongRiwayat(modeHutang ? 'kuis_hutang' : (modeBandel ? 'kuis_bandel' : 'kuis_deck'), { id: deckAktif });
    } else if (el('pratinjau-deck').style.display === 'flex') {
      if (pratinjauAktif && pratinjauAktif.tipe === 'bandel') dorongRiwayat('pratinjau_bandel');
      else if (pratinjauAktif && pratinjauAktif.deck) dorongRiwayat('pratinjau_deck', { id: pratinjauAktif.deck.id });
    }
  }

  // === DATA BAWAAN AWAL ===
  var cadanganDefault = [
    { kanji: '食べる', reading: 'たべる', meaning: 'makan', audioUrl: '' },
    { kanji: '飲む', reading: 'のむ', meaning: 'minum', audioUrl: '' },
    { kanji: '行く', reading: 'いく', meaning: 'pergi', audioUrl: '' },
    { kanji: '来る', reading: 'くる', meaning: 'datang', audioUrl: '' },
    { kanji: '見る', reading: 'みる', meaning: 'melihat', audioUrl: '' },
    { kanji: '聞く', reading: 'きく', meaning: 'mendengar', audioUrl: '' },
    { kanji: '話す', reading: 'はなす', meaning: 'berbicara', audioUrl: '' },
    { kanji: '買う', reading: 'かう', meaning: 'membeli', audioUrl: '' },
    { kanji: '読む', reading: 'よむ', meaning: 'membaca', audioUrl: '' },
    { kanji: '書く', reading: 'かく', meaning: 'menulis', audioUrl: '' },
    { kanji: '場所', reading: 'ばしょ', meaning: 'tempat', audioUrl: '' },
    { kanji: '時間', reading: 'じかん', meaning: 'waktu', audioUrl: '' }
  ];

  // === HELPER PENYIMPANAN ===

  var peringatTerakhir = 0;
  function tampilToast(teks, lama) {
    var lamaEl = document.getElementById('toast');
    if (lamaEl) lamaEl.remove();
    var p = document.createElement('div');
    p.id = 'toast'; p.textContent = teks;
    document.body.appendChild(p);
    setTimeout(function() { lepaskan(p); }, lama || 2500);
  }
  window.kihToast = tampilToast;
  function peringatSimpan() {
    if (Date.now() - peringatTerakhir < 8000) return;
    peringatTerakhir = Date.now();
    tampilToast('⚠ Gagal menyimpan. Penyimpanan penuh atau diblokir browser. Segera backup!', 4500);
  }

  // --- Pencarian romaji: "taberu" menemukan たべる / タベル ---
  var _RM = {
    a:'あ',i:'い',u:'う',e:'え',o:'お',
    ka:'か',ki:'き',ku:'く',ke:'け',ko:'こ',sa:'さ',shi:'し',si:'し',su:'す',se:'せ',so:'そ',
    ta:'た',chi:'ち',ti:'ち',tsu:'つ',tu:'つ',te:'て',to:'と',na:'な',ni:'に',nu:'ぬ',ne:'ね',no:'の',
    ha:'は',hi:'ひ',fu:'ふ',hu:'ふ',he:'へ',ho:'ほ',ma:'ま',mi:'み',mu:'む',me:'め',mo:'も',
    ya:'や',yu:'ゆ',yo:'よ',ra:'ら',ri:'り',ru:'る',re:'れ',ro:'ろ',wa:'わ',wo:'を',
    ga:'が',gi:'ぎ',gu:'ぐ',ge:'げ',go:'ご',za:'ざ',ji:'じ',zi:'じ',zu:'ず',ze:'ぜ',zo:'ぞ',
    da:'だ',di:'ぢ',du:'づ',de:'で','do':'ど',ba:'ば',bi:'び',bu:'ぶ',be:'べ',bo:'ぼ',
    pa:'ぱ',pi:'ぴ',pu:'ぷ',pe:'ぺ',po:'ぽ',
    kya:'きゃ',kyu:'きゅ',kyo:'きょ',sha:'しゃ',shu:'しゅ',sho:'しょ',sya:'しゃ',syu:'しゅ',syo:'しょ',
    cha:'ちゃ',chu:'ちゅ',cho:'ちょ',tya:'ちゃ',tyu:'ちゅ',tyo:'ちょ',nya:'にゃ',nyu:'にゅ',nyo:'にょ',
    hya:'ひゃ',hyu:'ひゅ',hyo:'ひょ',mya:'みゃ',myu:'みゅ',myo:'みょ',rya:'りゃ',ryu:'りゅ',ryo:'りょ',
    gya:'ぎゃ',gyu:'ぎゅ',gyo:'ぎょ',ja:'じゃ',ju:'じゅ',jo:'じょ',jya:'じゃ',jyu:'じゅ',jyo:'じょ',
    zya:'じゃ',zyu:'じゅ',zyo:'じょ',bya:'びゃ',byu:'びゅ',byo:'びょ',pya:'ぴゃ',pyu:'ぴゅ',pyo:'ぴょ',
    fa:'ふぁ',fe:'ふぇ',fo:'ふぉ',je:'じぇ',che:'ちぇ',she:'しぇ','-':'ー'
  };
  var _RMKUNCI = Object.keys(_RM);
  function kataKeHira(t) {
    return (t || '').replace(/[\u30a1-\u30f6]/g, function(c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
  }
  // Mengembalikan hiragana dari ketikan romaji, atau '' bila ketikan bukan romaji yang valid
  function romajiKeKana(q) {
    q = (q || '').toLowerCase().replace(/\s+/g, '');
    if (!q || !/^[a-z'\-]+$/.test(q)) return '';
    var out = '', i = 0;
    while (i < q.length) {
      var c = q.charAt(i), n = q.charAt(i + 1);
      if (c === "'") { i++; continue; }
      if (n && ((c === n && 'bcdfghjklmpqrstvwxyz'.indexOf(c) > -1) || (c === 't' && n === 'c'))) { out += 'っ'; i++; continue; }
      var m3 = q.length - i >= 3 ? _RM[q.substr(i, 3)] : undefined;
      if (m3) { out += m3; i += 3; continue; }
      var m2 = q.length - i >= 2 ? _RM[q.substr(i, 2)] : undefined;
      if (m2) { out += m2; i += 2; continue; }
      if (_RM[c]) { out += _RM[c]; i++; continue; }
      if (c === 'n') {
        if (!n) { if (!out) return ''; out += 'ん'; i++; continue; }
        if (n === "'" || 'aiueoy'.indexOf(n) === -1) { out += 'ん'; i++; if (n === "'") i++; continue; }
      }
      var sisa = q.slice(i);
      if (sisa.length <= 2 && _RMKUNCI.some(function(k) { return k.indexOf(sisa) === 0; })) break; // ketikan belum selesai
      return '';
    }
    return out;
  }
  function kanaHay(item) { return kataKeHira((item.reading || '') + ' ' + (item.kanji || '')); }

  // Tunda eksekusi sampai pengguna berhenti mengetik
  function tunda(fn, ms) {
    var t = null;
    return function() {
      var a = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function() { fn.apply(self, a); }, ms);
    };
  }
  // Render daftar panjang bertahap (80 baris, lanjut otomatis saat discroll atau lewat tombol)
  function renderBertahap(wadah, daftar, buatBaris) {
    var UK = 80, i = 0, pemicu = null;
    if (wadah.pengamat) wadah.pengamat.disconnect();
    function lagi() {
      if (pemicu) { pemicu.remove(); pemicu = null; }
      var frag = document.createDocumentFragment(), akhir = Math.min(i + UK, daftar.length);
      for (; i < akhir; i++) frag.appendChild(buatBaris(daftar[i]));
      wadah.appendChild(frag);
      if (i < daftar.length) {
        pemicu = document.createElement('button');
        pemicu.type = 'button';
        pemicu.className = 'btn-kelola';
        pemicu.style.cssText = 'width:100%;margin:8px 0';
        pemicu.textContent = 'Tampilkan ' + Math.min(UK, daftar.length - i) + ' lagi (sisa ' + (daftar.length - i) + ')';
        pemicu.onclick = lagi;
        wadah.appendChild(pemicu);
        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(function(es) {
            if (es[0].isIntersecting) { io.disconnect(); if (pemicu && pemicu.isConnected) lagi(); }
          });
          wadah.pengamat = io; io.observe(pemicu);
        }
      }
    }
    lagi();
  }

  var deckAktif = null;
  function kunci(jenis, id) { return 'kotoba_deck_' + (id || deckAktif) + '_' + jenis; }
  var decks = muatJson(localStorage, 'kotoba_decks', null);
  if (!Array.isArray(decks)) {
    decks = [{ id: 'n5', nama: 'N5' }, { id: 'n4', nama: 'N4' }];
    simpanJson(localStorage, kunci('bank', 'n5'), cadanganDefault);
    var lama = muatJson(localStorage, 'kotoba_bank_kuis', null);
    if (Array.isArray(lama) && lama.length) {
      decks.push({ id: 'lama', nama: 'Deck Lama' });
      simpanJson(localStorage, kunci('bank', 'lama'), lama);
    }
    simpanJson(localStorage, 'kotoba_decks', decks);
  }
  var bank = [], daftarSeringSalah = [], statistikArah = {}, srs = {}, sesiId = 0, tersembunyiSejak = 0, catatan = {}, modeHutang = null, modeBandel = false, konteks = {}, deckFilter = null, satuArah = null;
  // Kuis hasil filter meminjam mode target; mode pilihanmu dikembalikan saat keluar
  function pulihkanModeFilter() {
    if (!satuArah) return;
    modeAktif = satuArah.mode; arahTarget = satuArah.arah; satuArah = null;
    antreanTarget = []; targetTotal = 0;
    sinkronTeksTombolMode();
  }
  var daftarBandel = muatJson(localStorage, 'kotoba_bandel', []);
  var gabunganAktif = null;
  if (!Array.isArray(daftarBandel)) daftarBandel = [];

  function idBandel(deckId, kk) { return deckId + '||' + kk; }
  function adalahBandel(deckId, kk) {
    if (!deckId || deckId === '_hutang' || deckId === '_bandel') return false;
    return daftarBandel.some(function(x) { return x.d === deckId && x.k === kk; });
  }
  function toggleBandel(deckId, item, arahNama) {
    if (!deckId || deckId === '_hutang' || deckId === '_bandel' || !item) return false;
    var kk = kunciItem(item);
    var idx = daftarBandel.findIndex(function(x) { return x.d === deckId && x.k === kk; });
    var aktif = false;
    if (idx !== -1) {
      daftarBandel.splice(idx, 1);
    } else {
      daftarBandel.push({
        d: deckId,
        k: kk,
        kanji: item.kanji || '-',
        reading: item.reading || '-',
        meaning: item.meaning || '-',
        arah: arahNama || '',
        waktu: Date.now()
      });
      aktif = true;
    }
    simpanJson(localStorage, 'kotoba_bandel', daftarBandel);
    return aktif;
  }
  function tambahBandelOtomatis(deckId, item, arahNama) {
    if (!deckId || deckId === '_hutang' || deckId === '_bandel' || !item) return false;
    var kk = kunciItem(item);
    if (adalahBandel(deckId, kk)) return false;
    daftarBandel.push({
      d: deckId,
      k: kk,
      kanji: item.kanji || '-',
      reading: item.reading || '-',
      meaning: item.meaning || '-',
      arah: arahNama || '',
      otomatis: true, hari: hariKe(), waktu: Date.now()
    });
    simpanJson(localStorage, 'kotoba_bandel', daftarBandel);
    return true;
  }
  function evaluasiBandel(item, nilai, r) {
    var id = item._deckId || deckAktif, kk = kunciItem(item), hari = hariKe();
    if (nilai === '1' && r.lap >= 3) {
      if (tambahBandelOtomatis(id, item, arahDipilih ? arahDipilih.nama : '')) return true;
    }
    var i = daftarBandel.findIndex(function(x) { return x.otomatis && x.d === id && x.k === kk; });
    if (i < 0) return false;
    var entri = daftarBandel[i];
    if (nilai === '1' || nilai === '2') {
      entri.berhasil = 0; entri.hari = hari;
    } else if (entri.hari !== hari) {
      entri.hari = hari;
      entri.berhasil = (entri.berhasil || 0) + 1;
      if (entri.berhasil >= 3) daftarBandel.splice(i, 1);
    } else return false;
    simpanJson(localStorage, 'kotoba_bandel', daftarBandel);
    return false;
  }
  function kumpulkanKartuBandel() {
    var hasil = [], peta = {};
    daftarBandel.forEach(function(entri) {
      var d = cari(entri.d);
      if (!d || d.folder) return;
      if (!(entri.d in peta)) {
        var b = muatBaca(kunci('bank', entri.d), []);
        var pm = null;
        if (Array.isArray(b)) {
          pm = {};
          b.forEach(function(x) { var kx = kunciItem(x); if (!(kx in pm)) pm[kx] = x; });
        }
        peta[entri.d] = pm;
      }
      if (!peta[entri.d]) return;
      var ketemu = peta[entri.d][entri.k];
      if (ketemu) {
        hasil.push({
          deckId: entri.d,
          deckNama: d.nama,
          item: ketemu,
          arah: entri.arah || ''
        });
      }
    });
    return hasil;
  }

  function kumpulkanKartuGabungan(ids) {
    var hasil = [];
    (ids || []).forEach(function(id) {
      var d = cari(id);
      if (!d || d.folder) return;
      var b = muatJson(localStorage, kunci('bank', id), []);
      if (!Array.isArray(b)) return;
      b.forEach(function(it) { hasil.push({ deckId: id, deckNama: d.nama, item: it, arah: '' }); });
    });
    return hasil;
  }
  function kumpulkanKartuKumpulan() {
    return gabunganAktif ? kumpulkanKartuGabungan(gabunganAktif) : kumpulkanKartuBandel();
  }
  function judulKumpulan() {
    return gabunganAktif ? '🧩 Gabungan (' + gabunganAktif.length + ' deck)' : '🔩 Kartu Bandel';
  }

  var totalTerjawab = parseInt(sessionStorage.getItem('kuis_total_terjawab') || '0', 10) || 0;
  var masukHutangSesi = 0, salahTargetSesi = 0, targetJeda = false;
  var batasSalah = 3;
  var latihan = muatJson(localStorage, 'kotoba_salah_harian', null);
  function hitunganHariIni() {
    var hari = hariKe();
    if (!latihan || latihan.hari !== hari || !latihan.kartu || typeof latihan.kartu !== 'object') {
      latihan = { hari: hari, kartu: {} };
    }
    return latihan.kartu;
  }
  function idLatihan(item) { return (item._deckId || deckAktif) + '|' + kunciItem(item); }
  function istirahat(item) { return hitunganHariIni()[idLatihan(item)] >= batasSalah; }
  function motivasi(n, item) {
    var kata = item.kanji && item.kanji !== '-' ? item.kanji : item.reading;
    var arti = String(item.meaning || '').split(/[;,]/)[0].trim();
    var petunjuk = kata && arti ? kata + ' — ' + arti + '. ' : '';
    if (n >= batasSalah) return '3/3 · ' + petunjuk + 'Kamu sudah berusaha. Kita istirahatkan kartu ini sampai besok. 🌱';
    return n === 1 ? '1/3 · ' + petunjuk + 'Coba ucapkan pelan-pelan. Kamu bisa!'
      : '2/3 · ' + petunjuk + 'Bayangkan satu situasi saat kamu memakai kata ini. Masih ada satu kesempatan hari ini.';
  }
  var streakJalan = parseInt(sessionStorage.getItem('kuis_streak_jalan') || '0', 10) || 0;
  var streakTerbaikBlok = parseInt(sessionStorage.getItem('kuis_streak_terbaik_blok') || '0', 10) || 0;
  var streakRekor = parseInt(localStorage.getItem('kotoba_streak_rekor') || '0', 10) || 0;
  var riwayat10 = muatJson(sessionStorage, 'kuis_riwayat_10', []);
  if (!Array.isArray(riwayat10)) riwayat10 = [];

  const { semuaArah, tanpaBacaan, arahBerlaku, kunciItem, kocokArray, normalisasiTeks, pilihPengecohCerdas } = Kihongo.kuis({ localStorage, aktif:()=>itemIni });

  var daftarMode = [
    { id: 'acak', label: 'ARAH: ACAK ▾' },
  ].concat(semuaArah.map(function(a) {
    return { id: a.id, label: a.tombol };
  }));

  var modeAktif = localStorage.getItem('kotoba_mode_arah') || 'acak';
  var arahTarget = muatJson(localStorage, 'kotoba_arah_target', []);
  if (!Array.isArray(arahTarget)) arahTarget = [];
  var antreanTarget = []; // berisi [{ item, arah }]
  var targetTotal = 0;
  var sekaliSaja = localStorage.getItem('kotoba_sekali') === '1'; // tiap kata sekali, arah diacak
  var targetDipotong = false; // true kalau target dibatasi jumlah pilihan sendiri
  var targetSelesai = 0;
  if (modeAktif !== 'target' && !daftarMode.some(function(m) { return m.id === modeAktif; })) modeAktif = 'acak';

  // === REFERENSI DOM ===
  var wadahKuis = document.getElementById('wadah-kuis');
  var kotakRekap = document.getElementById('kotak-rekap');
  var labelBlokEl = document.getElementById('label-blok-rekap');
  var angkaProgresEl = document.getElementById('teks-angka-progres');
  var isiProgresEl = document.getElementById('isi-progres');
  var badgeStreakEl = document.getElementById('badge-streak-jalan');
  var badgePrioritasEl = document.getElementById('badge-prioritas');
  var btnModeArah = document.getElementById('tombol-mode-arah');
  var labelArahEl = document.getElementById('label-arah');
  var soalEl = document.getElementById('teks-soal');
  var wadahOpsi = document.getElementById('daftar-opsi');
  var wadahLanjut = document.getElementById('wadah-lanjut');
  var badgeJumlahBank = document.getElementById('badge-jumlah-bank');

  var itemIni = null;
  var kunciKartuTerakhir = '';
  var arahDipilih = semuaArah[0];
  var arahTerakhir = '';
  var jawabanBenar = '';
  var semuaOpsi = [];
  var terkunci = false;
  var waktuMulai = Date.now();
  var huruf = ['A', 'B', 'C', 'D'];

  function perbaruiBadgeBank() {
    badgeJumlahBank.textContent = bank.length + ' kata';
  }



  function adaDiBank(item) {
    var kk = kunciItem(item);
    return bank.some(function(b) { return kunciItem(b) === kk; });
  }


  const jadwal = Kihongo.srs(localStorage,kunciTgl);
  const { hariKe, acakDari, labelIntervalSrs, maksInterval, persenSisipan, batasiKeTarget, hitungSrsBerikutnya } = jadwal;
  function perbaruiSrs(item, easeVal) {
    var autoBandel = false;
    if ((modeBandel && item._deckId) || item._sisip) {
      var kkB = kunciItem(item), tB = hariKe();
      var srB = muatJson(localStorage, kunci('srs', item._deckId), {});
      var rB = hitungSrsBerikutnya(srB[kkB], easeVal, tB);
      if (easeVal === '1' || easeVal === '2') {
        if (!rB.h) { rB.h = 1; rB.b = (rB.b || 0) + 1; }
        rB.hs = 0; rB.hd = 0; rB.tg = 2; rB.ok = []; rB.a = rB.a || [];
        if (arahDipilih && rB.a.indexOf(arahDipilih.nama) === -1) rB.a.push(arahDipilih.nama);
        rB.nx = istirahat(item) ? tB + 1 : tB; rB.dep = rB.nx === tB ? 1 : 0;
      } else if (rB.h && deckFilter) {
        // Kuis hasil filter di deck: jawaban benar ikut dihitung untuk melunasi hutang
        if (easeVal === '3') rB.tg = Math.max(rB.tg || 2, 3);
        else if (!rB.tg) rB.tg = 2;
        if (rB.hd !== tB) { rB.hs = (rB.hs || 0) + 1; rB.hd = tB; }
        rB.dep = 0; rB.nx = tB + 1;
        rB.ok = rB.ok || [];
        if (arahDipilih && rB.ok.indexOf(arahDipilih.nama) === -1) rB.ok.push(arahDipilih.nama);
        if (rB.hs >= rB.tg && !arahBelumLulus(item, rB).length) {
          rB.h = 0; rB.hs = 0; rB.tg = 2; rB.a = []; rB.ok = [];
          if (rB.i < 1) rB.i = 1;
          rB.st = 'review';
          rB.i = batasiKeTarget(rB.i);
          rB.due = tB + rB.i;
        }
      }
      srB[kkB] = rB;
      simpanTunda(kunci('srs', item._deckId), srB);
      return { due: rB.due, i: rB.i, lap: rB.lap || 0, autoBandel: evaluasiBandel(item, easeVal, rB), dini: jadwal.dini };
    }
    var kk = kunciItem(item), t = hariKe();
    var r = hitungSrsBerikutnya(srs[kk], easeVal, t);
    if (easeVal === '1' || easeVal === '2') {
      // Again/Hard: masuk hutang, harus diulang HARI INI (nx = t) dan BESOK
      if (!r.h) { r.h = 1; r.b = (r.b || 0) + 1; masukHutangSesi++; if (modeHutang) modeHutang.masuk++; }
      r.hs = 0; r.hd = 0; r.tg = 2; r.ok = []; r.a = r.a || [];
      if (arahDipilih && r.a.indexOf(arahDipilih.nama) === -1) r.a.push(arahDipilih.nama);
      r.nx = istirahat(item) || (modeHutang && easeVal === '2') ? t + 1 : t; r.dep = r.nx === t ? 1 : 0;

    } else if (r.h && modeHutang) {
      // GOOD ('3'): butuh 3 hari berturut-turut untuk lunas; EASY ('4'): cukup 2 hari berturut-turut
      if (easeVal === '3') r.tg = Math.max(r.tg || 2, 3);
      else if (!r.tg) r.tg = 2;
      if (r.hd !== t) { r.hs = (r.hs || 0) + 1; r.hd = t; }
      r.dep = 0; r.nx = t + 1;
      r.ok = r.ok || [];
      if (arahDipilih && r.ok.indexOf(arahDipilih.nama) === -1) r.ok.push(arahDipilih.nama);
      if (r.hs >= r.tg && !arahBelumLulus(item, r).length) {
        r.h = 0; r.hs = 0; r.tg = 2; r.a = []; r.ok = [];
        if (r.i < 1) r.i = 1;
        r.st = 'review';
        r.i = batasiKeTarget(r.i);
        r.due = t + r.i;
        modeHutang.lunas++;
      }
    }
    autoBandel = evaluasiBandel(item, easeVal, r);
    srs[kk] = r;
    simpanTunda(kunci('srs'), srs);
    return { due: r.due, i: r.i, lap: r.lap || 0, autoBandel: autoBandel, dini: jadwal.dini };
  }

  // === SISIPAN HARI LAMPAU ===
  // Tiap deck dianggap satu "hari". Saat belajar sebuah deck, sebagian soal (default 25%) diambil diam-diam
  // dari deck-deck sebelumnya di urutan yang sama, dipilih yang paling lemah (bukan acak).
  const { deckSebelum, turunanDeck, cari, jalur } = Kihongo.deck({ daftarDeck:()=>decks });
  var cacheSisipan = { sid: -1, deck: '', daftar: [] };
  function siapkanSisipan() {
    if (cacheSisipan.sid === sesiId && cacheSisipan.deck === deckAktif) return cacheSisipan;
    cacheSisipan = { sid: sesiId, deck: deckAktif, daftar: [] };
    var d = cari(deckAktif);
    if (!d || d.folder) return cacheSisipan;
    deckSebelum(d).forEach(function(x) {
      var bk = muatJson(localStorage, kunci('bank', x.id), []);
      if (!Array.isArray(bk)) return;
      bk.forEach(function(it) { cacheSisipan.daftar.push({ item: it, deckId: x.id, deckNama: x.nama }); });
    });
    return cacheSisipan;
  }
  // Skor kelemahan: makin tinggi makin lemah. -1 = tidak layak jadi sisipan.
  function skorLemah(r, t) {
    if (!r || r.h || r.tun) return -1;                  // hutang ditangani mode hutang; kartu ditunda dilewati
    if (!(r.n > 0) && !(r.i > 0)) return -1;            // belum pernah benar-benar dipelajari
    var skor = (r.lap || 0) * 1.5;                      // sering lupa
    skor += Math.max(0, 2.5 - (typeof r.e === 'number' ? r.e : 2.5)) * 3; // ease rendah = sulit
    skor += (r.b || 0) * 0.5;                           // pernah masuk hutang
    if (r.st === 'relearning') skor += 2;
    if (r.due <= t) skor += 2 + Math.min(3, (t - r.due) * 0.25); // sudah waktunya, makin telat makin naik
    return skor;
  }
  function pilihSisipan() {
    var c = siapkanSisipan();
    if (!c.daftar.length) return null;
    var t = hariKe(), srsDeck = {}, kandidat = [];
    c.daftar.forEach(function(e) {
      if (!srsDeck[e.deckId]) srsDeck[e.deckId] = muatBaca(kunci('srs', e.deckId), {}) || {};
      var kk = kunciItem(e.item);
      if (kk === kunciKartuTerakhir || hitunganHariIni()[e.deckId + '|' + kk] >= batasSalah) return;
      var sk = skorLemah(srsDeck[e.deckId][kk], t);
      if (sk >= 0) kandidat.push({ e: e, skor: sk + Math.random() * 0.4 });
    });
    if (!kandidat.length) return null;
    kandidat.sort(function(a, b) { return b.skor - a.skor; });
    var pick = kandidat[Math.floor(Math.random() * Math.max(3, Math.ceil(kandidat.length * 0.15)))] || kandidat[0];
    var salin = Object.assign({}, pick.e.item);
    salin._sisip = true; salin._deckId = pick.e.deckId; salin._deckNama = pick.e.deckNama;
    return salin;
  }

  function pilihKartuBerikutnya() {
    if (bank.length === 0) bank = cadanganDefault.slice();
    badgePrioritasEl.style.display = 'none';
    if (!modeBandel && !modeHutang && modeAktif !== 'target' && persenSisipan() > 0 && Math.random() * 100 < persenSisipan()) {
      var sisipan = pilihSisipan();
      if (sisipan) return sisipan;
    }
    var harian = hitunganHariIni(), kandidat = [], cadangan = [];
    bank.forEach(function(x) {
      var kk = kunciItem(x), r = srs[kk];
      if (harian[(x._deckId || deckAktif) + '|' + kk] >= batasSalah || (r && r.tun)) return;
      cadangan.push(x);
      if (kk !== kunciKartuTerakhir && !(r && r.h)) kandidat.push(x);
    });
    if (!kandidat.length) kandidat = cadangan;
    if (!kandidat.length) return null;

    // Prioritas: relearning & jatuh tempo (paling telat dulu), lalu kartu baru, lalu latihan bebas
    var t = hariKe(), relearn = [], jatuh = [], baru = [];
    kandidat.forEach(function(x) {
      var r = srs[kunciItem(x)];
      if (!r) baru.push(x);
      else if (r.due <= t) {
        if (r.st === 'relearning') relearn.push(x);
        else jatuh.push(x);
      }
    });
    if (relearn.length && (!baru.length || Math.random() < 0.8)) return acakDari(relearn);
    if (jatuh.length && (!baru.length || Math.random() < 0.7)) {
      var urutJatuh = jatuh.slice().sort(function(a, b) { return srs[kunciItem(a)].due - srs[kunciItem(b)].due; });
      return acakDari(urutJatuh.slice(0, Math.max(3, Math.ceil(urutJatuh.length / 2))));
    }
    if (baru.length) return acakDari(baru);
    var urut = kandidat.slice().sort(function(a, b) { return srs[kunciItem(a)].due - srs[kunciItem(b)].due; });
    return acakDari(urut.slice(0, Math.max(3, Math.ceil(urut.length / 4))));
  }

  function buatKantongEnam() {
    var daftarNama = semuaArah.map(function(a) { return a.nama; });
    var kocokan = kocokArray(daftarNama);
    if (kocokan.length > 1 && kocokan[0] === arahTerakhir) {
      for (var k = 1; k < kocokan.length; k++) {
        if (kocokan[k] !== arahTerakhir) {
          var t = kocokan[0];
          kocokan[0] = kocokan[k];
          kocokan[k] = t;
          break;
        }
      }
    }
    return kocokan;
  }

  function pilihArahTerbobot(kandidat) {
    if (kandidat.length === 1) return kandidat[0];
    var berbobot = kandidat.map(function(a) {
      var st = statistikArah[a.nama];
      var akurasi = (st && st.total > 0) ? (st.benar / st.total) : 0.5;
      var tingkatKesulitan = 1 - akurasi;
      var bobot = 0.25 + Math.pow(tingkatKesulitan, 1.8) * 4.5;
      if (a.nama === arahTerakhir) bobot *= 0.25;
      return { arah: a, bobot: bobot };
    });
    var totalBobot = berbobot.reduce(function(acc, item) { return acc + item.bobot; }, 0);
    var acak = Math.random() * totalBobot;
    for (var i = 0; i < berbobot.length; i++) {
      acak -= berbobot[i].bobot;
      if (acak <= 0) return berbobot[i].arah;
    }
    return berbobot[berbobot.length - 1].arah;
  }

  function tentukanArah(mode, item) {
    var arahValid = arahBerlaku(item);
    if (arahValid.length === 0) arahValid = [semuaArah[0]];

    var petaValid = {};
    arahValid.forEach(function(a) { petaValid[a.nama] = a; });

    if (mode === 'terlemah') return pilihArahTerbobot(arahValid);

    if (mode !== 'acak') {
      var spesifik = semuaArah.find(function(a) { return a.id === mode; });
      if (spesifik && petaValid[spesifik.nama]) return petaValid[spesifik.nama];
    }

    var kantongArah = muatJson(sessionStorage, 'kuis_kantong_arah_6', []);
    if (!Array.isArray(kantongArah) || kantongArah.length === 0) kantongArah = buatKantongEnam();

    var idxCocok = -1;
    for (var m = 0; m < kantongArah.length; m++) {
      if (petaValid[kantongArah[m]]) { idxCocok = m; break; }
    }

    if (idxCocok !== -1) {
      var namaTerpilih = kantongArah.splice(idxCocok, 1)[0];
      simpanJson(sessionStorage, 'kuis_kantong_arah_6', kantongArah);
      return petaValid[namaTerpilih];
    }

    var kandidatArah = arahValid.filter(function(a) { return a.nama !== arahTerakhir; });
    if (kandidatArah.length === 0) kandidatArah = arahValid;
    return kandidatArah[Math.floor(Math.random() * kandidatArah.length)];
  }


  function perbaruiDaftarSalah(item, easeVal) {
    if (modeBandel || (item && item._sisip)) return;
    var key = kunciItem(item);
    var idx = daftarSeringSalah.findIndex(function(x) { return kunciItem(x) === key; });

    if (easeVal === '1') {
      if (idx !== -1) {
        daftarSeringSalah[idx].sisa = (parseInt(daftarSeringSalah[idx].sisa || '0', 10) || 0) + 2;
        daftarSeringSalah[idx].terakhir = Date.now();
      } else {
        daftarSeringSalah.push({
          kanji: item.kanji || '-',
          reading: item.reading || '-',
          meaning: item.meaning || '-',
          sisa: 2,
          terakhir: Date.now()
        });
      }
    } else if (idx !== -1) {
      var pengurang = easeVal === '4' ? 2 : (easeVal === '3' ? 1 : 0);
      if (pengurang > 0) {
        var sisaBaru = (parseInt(daftarSeringSalah[idx].sisa || '0', 10) || 0) - pengurang;
        if (sisaBaru <= 0) daftarSeringSalah.splice(idx, 1);
        else {
          daftarSeringSalah[idx].sisa = sisaBaru;
          daftarSeringSalah[idx].terakhir = Date.now();
        }
      }
    }
    simpanTunda(kunci('salah'), daftarSeringSalah);
  }

  // Catatan salah per kartu per arah: salah +2, benar -1
  function catatLemah(item, arahNama, isBenar) {
    if (!item) return;
    var data = muatJson(localStorage, 'kotoba_lemah', {}) || {};
    var key = kunciItem(item) + '|' + arahNama;
    var skor = (data[key] || 0) + (isBenar ? -1 : 2);
    if (skor > 0) data[key] = Math.min(skor, 6); else delete data[key];
    simpanJson(localStorage, 'kotoba_lemah', data);
  }

  // Acak berbobot: arah yang sering salah di kartu ini lebih sering keluar
  function pilihArahKartu(item, kandidat) {
    var data = muatJson(localStorage, 'kotoba_lemah', {}) || {};
    var bobot = kandidat.map(function(a) { return 1 + (data[kunciItem(item) + '|' + a.nama] || 0) * 3; });
    var x = Math.random() * bobot.reduce(function(t, b) { return t + b; }, 0);
    for (var i = 0; i < kandidat.length; i++) { x -= bobot[i]; if (x < 0) return kandidat[i]; }
    return kandidat[kandidat.length - 1];
  }

  function catatStatArah(arahNama, isBenar) {
    catatLemah(itemIni, arahNama, isBenar);
    if ((modeBandel && itemIni && itemIni._deckId) || (itemIni && itemIni._sisip)) {
      var stAsal = muatJson(localStorage, kunci('stat', itemIni._deckId), {});
      if (!stAsal[arahNama]) stAsal[arahNama] = { total: 0, benar: 0 };
      stAsal[arahNama].total += 1;
      if (isBenar) stAsal[arahNama].benar += 1;
      simpanTunda(kunci('stat', itemIni._deckId), stAsal);
      return;
    }
    if (!statistikArah[arahNama]) statistikArah[arahNama] = { total: 0, benar: 0 };
    statistikArah[arahNama].total += 1;
    if (isBenar) statistikArah[arahNama].benar += 1;
    simpanTunda(kunci('stat'), statistikArah);
  }

  function sinkronTeksTombolMode() {
    if (modeAktif === 'target' && arahTarget.length > 0) {
      btnModeArah.textContent = sekaliSaja ? 'TARGET: 1× ACAK ▾' : 'TARGET: ' + arahTarget.length + ' ARAH ▾';
      return;
    }
    var m = daftarMode.find(function(x) { return x.id === modeAktif; }) || daftarMode[0];
    btnModeArah.textContent = m.label;
  }

  function bangunAntreanTarget() {
    antreanTarget = []; targetJeda = false;
    masukHutangSesi = 0; salahTargetSesi = 0;
    hapusSesiTarget();
    if (!bank.length || !arahTarget.length) {
      targetTotal = 0; targetSelesai = 0; return;
    }
    var srsAsal = {};
    bank.forEach(function(item) {
      if (istirahat(item)) { targetJeda = true; return; }
      var berlaku = arahBerlaku(item);
      if (satuArah) {
        // satu soal per kartu; kartu hutang ditanya di arah yang belum lulus
        var rs = item._deckId ? (srsAsal[item._deckId] || (srsAsal[item._deckId] = muatBaca(kunci('srs', item._deckId), {})))[kunciItem(item)] : null;
        var gagal = rs && rs.h ? arahBelumLulus(item, rs) : [];
        if (berlaku.length) antreanTarget.push({ item: item, arah: acakDari(gagal.length ? gagal : berlaku) });
        return;
      }
      if (sekaliSaja) {
        var pilih = berlaku.filter(function(a) { return arahTarget.indexOf(a.id) !== -1; });
        if (pilih.length) antreanTarget.push({ item: item, arah: pilihArahKartu(item, pilih) });
        return;
      }
      semuaArah.forEach(function(a) {
        if (arahTarget.indexOf(a.id) === -1) return;
        if (berlaku.indexOf(a) !== -1) {
          antreanTarget.push({ item: item, arah: a });
        }
      });
    });
    antreanTarget = kocokArray(antreanTarget);
    var batas = satuArah ? 0 : parseInt(localStorage.getItem(kunci('jml')), 10) || 0;
    targetDipotong = batas > 0 && batas < antreanTarget.length;
    if (targetDipotong) antreanTarget = antreanTarget.slice(0, batas);
    targetTotal = antreanTarget.length;
    targetSelesai = 0;
  }

  function renderOpsi() {
    var poolPengecoh = bank;
    if ((modeBandel && itemIni && itemIni._deckId) || (itemIni && itemIni._sisip)) {
      var bankAsal = muatJson(localStorage, kunci('bank', itemIni._deckId), []);
      if (Array.isArray(bankAsal) && bankAsal.length) poolPengecoh = bankAsal;
    }
    var pengecoh = pilihPengecohCerdas(poolPengecoh, arahDipilih, jawabanBenar);
    // Kata bawaan hanya dipakai kalau deck terlalu kecil untuk membuat satu pun pengecoh
    if (pengecoh.length === 0) pengecoh = pilihPengecohCerdas(poolPengecoh.concat(cadanganDefault), arahDipilih, jawabanBenar);
    semuaOpsi = kocokArray(pengecoh.concat([jawabanBenar]));

    wadahOpsi.innerHTML = '';
    semuaOpsi.forEach(function(teks, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tombol-opsi';

      var spanHuruf = document.createElement('span');
      spanHuruf.className = 'huruf-opsi';
      spanHuruf.textContent = huruf[idx];

      var spanTeks = document.createElement('span');
      spanTeks.textContent = teks;
      spanTeks.lang = arahDipilih.jawab === 'meaning' ? 'id' : 'ja';

      btn.appendChild(spanHuruf);
      btn.appendChild(spanTeks);

      btn.addEventListener('click', function() {
        if (terkunci) return;
        terkunci = true;
        var sid = sesiId;

        var durasiDetik = ((Date.now() - waktuMulai) / 1000).toFixed(1);
        var durasiAngka = parseFloat(durasiDetik);
        var isBenar = (teks === jawabanBenar);
        var harian = hitunganHariIni(), idHari = idLatihan(itemIni);
        if (!isBenar) {
          harian[idHari] = Math.min(batasSalah, (harian[idHari] || 0) + 1);
          simpanJson(localStorage, 'kotoba_salah_harian', latihan);
        }
        var jedaHari = harian[idHari] >= batasSalah;
        var nilaiEase = '3', labelNilai = '👍 GOOD', kelasNilai = 'good';

        if (isBenar) {
          btn.classList.add('benar');
          getar(12);
          streakJalan += 1;
          if (streakJalan > streakTerbaikBlok) streakTerbaikBlok = streakJalan;
          if (streakJalan > streakRekor) streakRekor = streakJalan;

          if (durasiAngka < 6.0) { nilaiEase = '4'; labelNilai = '⚡ EASY'; kelasNilai = 'easy'; }
          else if (durasiAngka <= 15.0) { nilaiEase = '3'; labelNilai = '👍 GOOD'; kelasNilai = 'good'; }
          else { nilaiEase = '2'; labelNilai = '🐢 HARD'; kelasNilai = 'hard'; }
        } else {
          btn.classList.add('salah');
          getar([25, 35, 25]);
          streakJalan = 0;
          nilaiEase = '1'; labelNilai = '↻ AGAIN'; kelasNilai = 'again';
          var semuaBtn = wadahOpsi.querySelectorAll('.tombol-opsi');
          for (var j = 0; j < semuaBtn.length; j++) {
            if (semuaOpsi[j] === jawabanBenar) semuaBtn[j].classList.add('benar');
          }
        }

        badgeStreakEl.textContent = '🔥 ' + streakJalan;
        badgeStreakEl.classList.remove('pop');
        if (isBenar) { void badgeStreakEl.offsetWidth; badgeStreakEl.classList.add('pop'); }
        simpanStr(sessionStorage, 'kuis_streak_jalan', String(streakJalan));
        simpanStr(sessionStorage, 'kuis_streak_terbaik_blok', String(streakTerbaikBlok));
        try { simpanStr(localStorage, 'kotoba_streak_rekor', String(streakRekor)); } catch (e) {}

        catatStatArah(arahDipilih.nama, isBenar);
        perbaruiDaftarSalah(itemIni, nilaiEase);
        var hasilSrs = perbaruiSrs(itemIni, nilaiEase);
        if (hasilSrs && typeof hasilSrs.i === 'number') {
          labelNilai = labelNilai + ' · ' + (hasilSrs.dini ? 'jadwal tetap' : labelIntervalSrs(hasilSrs.i));
        }
        if (!isBenar && modeAktif === 'target' && !modeHutang) salahTargetSesi++;
        if (hasilSrs && hasilSrs.autoBandel) tampilToast('🔩 Sering lupa · masuk Kartu Bandel', 2000);
        else if (!jedaHari && !modeHutang && (nilaiEase === '1' || nilaiEase === '2')) tampilToast('🚩 Masuk hutang · ' + labelIntervalSrs(hasilSrs ? hasilSrs.i : 0), 1400);
        if (modeHutang) {
          if (!isBenar && !jedaHari) {
            // Ulang hanya jika masih ada kesempatan hari ini.
            var entriUlang = modeHutang.ids.splice(modeHutang.i, 1)[0];
            if (entriUlang) {
              entriUlang[2] = 1;
              var sisaAntrean = modeHutang.ids.length - modeHutang.i;
              var jeda = sisaAntrean > 0 ? Math.floor(Math.random() * sisaAntrean) + 1 : 0;
              modeHutang.ids.splice(modeHutang.i + jeda, 0, entriUlang);
            }
          } else {
            // Jawaban benar atau batas harian tercapai.
            modeHutang.i++;
          }
          simpanQ();
        }
        if (!modeHutang && modeAktif === 'target' && antreanTarget.length) {
          var entriT = antreanTarget.shift();
          if (isBenar) {
            targetSelesai++;
          } else if (jedaHari) {
            targetJeda = true;
            antreanTarget = antreanTarget.filter(function(e) { return idLatihan(e.item) !== idHari; });
          } else {
            var pos = antreanTarget.length > 0 ? Math.floor(Math.random() * antreanTarget.length) + 1 : 0;
            antreanTarget.splice(pos, 0, entriT);
          }
        }
        if (!modeHutang && modeAktif === 'target') simpanSesiTarget();

        totalTerjawab += 1;
        document.dispatchEvent(new Event("kihongo-card"));
        catatBelajar(durasiAngka);
        tampilCatatan();
        simpanStr(sessionStorage, 'kuis_total_terjawab', String(totalTerjawab));

        var deckAsalId = itemIni._deckId || deckAktif;
        catatJawabanKartu(deckAsalId, itemIni);
        var deckAsalObj = cari(deckAsalId);
        riwayat10.push({
          deckId: deckAsalId,
          deckNama: deckAsalObj ? deckAsalObj.nama : '',
          kanji: itemIni.kanji || '-',
          reading: itemIni.reading || '-',
          meaning: itemIni.meaning || '-',
          arah: arahDipilih.nama,
          benar: isBenar,
          ease: nilaiEase,
          label: labelNilai,
          kelas: kelasNilai,
          detik: durasiDetik
        });
        simpanJson(sessionStorage, 'kuis_riwayat_10', riwayat10);

        var rekap = totalTerjawab % 10 === 0;
        wadahLanjut.innerHTML = '';
        if (!isBenar) {
          var pesan = document.createElement('div');
          pesan.className = 'motivasi';
          pesan.textContent = motivasi(harian[idHari], itemIni);
          wadahLanjut.appendChild(pesan);
        }
        var lihatContoh = kalimat.setelah(itemIni, deckAsalId);
        if (!lihatContoh && isBenar) {
          setTimeout(function() {
            if (sid === sesiId) { if (rekap) tampilkanRekap10(); else muatKartuBaru(); }
          }, rekap ? 450 : catatan[kunciItem(itemIni)] ? 1800 : 650);
          return;
        }
        var btnLanjut = document.createElement('button');
        btnLanjut.type = 'button';
        btnLanjut.className = 'tombol-lanjut-salah';
        btnLanjut.textContent = 'Lanjut →';
        btnLanjut.addEventListener('click', rekap ? tampilkanRekap10 : muatKartuBaru);
        wadahLanjut.appendChild(btnLanjut);
        wadahLanjut.style.display = 'block';
      });

      wadahOpsi.appendChild(btn);
    });
  }

  function terapkanSoalKeUI() {
    arahDipilih = modeHutang ? arahHutang(itemIni) : (modeAktif === 'target' && antreanTarget.length ? antreanTarget[0].arah : tentukanArah(modeAktif, itemIni));
    arahTerakhir = arahDipilih.nama;
    var rr = srs[kunciItem(itemIni)];
    labelArahEl.textContent = (tanpaBacaan(itemIni) ? arahDipilih.badge.replace('KANJI', 'KATA') : arahDipilih.badge) + (adalahBandel(itemIni._deckId || deckAktif, kunciItem(itemIni)) ? ' 🔩' : '');
    document.getElementById('tanda-hutang').hidden = !(rr && rr.h);
    var tu = document.getElementById('tanda-ulang');
    if (tu) tu.hidden = !hitunganHariIni()[idLatihan(itemIni)];
    var sisip = !!itemIni._sisip;
    var dk = cari((modeBandel || sisip) && itemIni._deckId ? itemIni._deckId : deckAktif), asal = document.getElementById('asal-deck');
    // Materi hari ini (deck yang sedang dibuka) ditandai biru jika fitur sisipan aktif, supaya beda jelas dari sisipan merah
    var hariIniTanda = !sisip && !modeHutang && !modeBandel && modeAktif !== 'target' && persenSisipan() > 0;
    asal.hidden = !(dk && (sisip || hariIniTanda || ((modeHutang || modeBandel) && localStorage.getItem('kotoba_asal') !== '0')));
    asal.classList.toggle('sisip', sisip);
    asal.classList.toggle('hari', hariIniTanda);
    if (!asal.hidden) asal.textContent = sisip ? 'Sisipan · ' + dk.nama : (hariIniTanda ? 'Hari ini · ' + dk.nama : '📚 ' + (dk.induk && cari(dk.induk) ? cari(dk.induk).nama + ' / ' : '') + dk.nama);

    var teksSoal = itemIni[arahDipilih.soal] || itemIni.kanji;
    jawabanBenar = itemIni[arahDipilih.jawab] || itemIni.meaning;

    soalEl.textContent = teksSoal;
    soalEl.lang = arahDipilih.soal === 'meaning' ? 'id' : 'ja';
    if (arahDipilih.soal === 'meaning') soalEl.classList.add('kecil');
    else soalEl.classList.remove('kecil');

    renderOpsi();
  }

  function muatKartuBaru() {
    if (!deckAktif) return;
    if (modeHutang && modeHutang.i >= modeHutang.ids.length) { selesaiHutang(); return; }
    document.getElementById('catatan-kartu').style.display = 'none';
    terkunci = false;
    waktuMulai = Date.now();
    wadahLanjut.style.display = 'none';
    wadahLanjut.innerHTML = '';
    kotakRekap.style.display = 'none';
    wadahKuis.style.display = 'flex';

    var langkahBlok = (totalTerjawab % 10) + 1;
    var nomorBlok = Math.floor(totalTerjawab / 10) + 1;
    var persenBlok = Math.min(100, Math.round((langkahBlok / 10) * 100));

    labelBlokEl.textContent = 'BLOK #' + nomorBlok + ' • REKAP 10';
    angkaProgresEl.textContent = langkahBlok + ' / 10';
    isiProgresEl.style.width = persenBlok + '%';
    badgeStreakEl.textContent = '🔥 ' + streakJalan;
    if (modeHutang) {
      var tot = modeHutang.ids.length;
      var sisaHariIni = Math.max(0, tot - modeHutang.i);
      badgeJumlahBank.textContent = sisaHariIni + ' sisa';
      labelBlokEl.textContent = 'HUTANG • SISA ' + sisaHariIni;
      angkaProgresEl.textContent = modeHutang.i + ' / ' + tot;
      isiProgresEl.style.width = (tot ? Math.round(modeHutang.i / tot * 100) : 0) + '%';
    }

    if (!modeHutang && modeAktif === 'target' && arahTarget.length > 0) {
      if (targetTotal === 0) bangunAntreanTarget();
      if (antreanTarget.length === 0) {
        var barisT = targetJeda ? ['Ada kartu yang dijeda dalam sesi ini. Soal yang dijawab benar: ' + targetSelesai + '.'] :
          ['Semua ' + targetTotal + ' soal sudah dijawab benar!'];
        var tamatT = !targetJeda && tandaiTamatTarget();
        barisT.push('Salah selama target: ' + salahTargetSesi + ' kali · Baru masuk hutang: ' + masukHutangSesi + ' kartu');
        if (tamatT) barisT.push('🏆 Deck ini ditandai tamat 6 arah.');
        var aksi = [['Kembali ke Deck', tampilkanBeranda]];
        if (!targetJeda) aksi.unshift(['Ulangi Target Ini', function() { bangunAntreanTarget(); muatKartuBaru(); }]);
        dialogInfo(targetJeda ? 'Latihan hari ini selesai' : 'Target Selesai ✅', barisT, aksi);
        return;
      }
      labelBlokEl.textContent = 'TARGET • SISA ' + antreanTarget.length;
      angkaProgresEl.textContent = targetSelesai + ' / ' + targetTotal;
      isiProgresEl.style.width = (targetTotal ? Math.round(targetSelesai / targetTotal * 100) : 0) + '%';
      itemIni = antreanTarget[0].item;
      kunciKartuTerakhir = kunciItem(itemIni);
      terapkanSoalKeUI();
      return;
    }

    itemIni = modeHutang ? kartuHutang() : pilihKartuBerikutnya();
    if (!itemIni) {
      if (!modeHutang) dialogInfo('Latihan selesai', ['Semua kartu yang tersedia sedang dijeda. Sampai besok!'], [['Ke beranda', tampilkanBeranda]]);
      return;
    }
    kunciKartuTerakhir = kunciItem(itemIni);
    terapkanSoalKeUI();
  }

  function tampilkanRekap10() {
    if (!deckAktif) return;
    wadahKuis.style.display = 'none';
    kotakRekap.style.display = 'block';

    var daftarRiwayatEl = document.getElementById('daftar-riwayat');
    daftarRiwayatEl.innerHTML = '';

    document.getElementById('teks-judul-rekap').textContent =
      'Rekap Kartu ke-' + Math.max(1, (totalTerjawab - riwayat10.length + 1)) + ' s/d ' + totalTerjawab;

    var cEasy = 0, cGood = 0, cHard = 0, cAgain = 0, jumlahBenar = 0, totalDetik = 0;

    riwayat10.forEach(function(item) {
      if (item.ease === '4') cEasy++;
      else if (item.ease === '3') cGood++;
      else if (item.ease === '2') cHard++;
      else cAgain++;

      if (item.benar) jumlahBenar++;
      var d = parseFloat(item.detik || '0');
      if (!isNaN(d)) totalDetik += d;

      var bungkus = document.createElement('div');
      bungkus.className = 'bungkus-riwayat';
      var kkItem = kunciItem(item);
      var sudahBandel = item.deckId ? adalahBandel(item.deckId, kkItem) : false;
      bungkus.innerHTML =
        '<div class="item-riwayat">' +
          '<div class="info-kata"><div class="kata-utama"></div></div>' +
          '<div class="kanan-item-riwayat">' +
            '<button type="button" class="btn-baut-rekap' + (sudahBandel ? ' aktif' : '') + '" title="Masukkan ke Kartu Bandel">🔩</button>' +
            '<span class="tag-nilai ' + item.kelas + '">' + item.label + ' ' + item.detik + 's</span>' +
          '</div>' +
        '</div>' +
        '<div class="detail-kata">' +
          '<div class="baris-detail"><span class="label-detail">Kanji:</span> <span class="val-kanji"></span></div>' +
          '<div class="baris-detail"><span class="label-detail">Hiragana:</span> <span class="val-reading"></span></div>' +
          '<div class="baris-detail"><span class="label-detail">Arti:</span> <span class="val-meaning"></span></div>' +
        '</div>';

      bungkus.querySelector('.kata-utama').textContent = item.kanji;
      bungkus.querySelector('.kata-utama').lang = 'ja';
      bungkus.querySelector('.val-kanji').lang = 'ja';
      bungkus.querySelector('.val-reading').lang = 'ja';
      bungkus.querySelector('.val-kanji').textContent = item.kanji;
      bungkus.querySelector('.val-reading').textContent = item.reading;
      bungkus.querySelector('.val-meaning').textContent = item.meaning;

      var btnBautRekap = bungkus.querySelector('.btn-baut-rekap');
      btnBautRekap.addEventListener('click', function(ev) {
        ev.stopPropagation();
        if (!item.deckId) return;
        var jadiAktif = toggleBandel(item.deckId, item, item.arah);
        btnBautRekap.classList.toggle('aktif', jadiAktif);
        tampilToast(jadiAktif ? '🔩 Masuk ke Kartu Bandel' : 'Dihapus dari Kartu Bandel', 1800);
      });

      bungkus.querySelector('.item-riwayat').addEventListener('click', function() {
        bungkus.classList.toggle('terbuka');
      });

      daftarRiwayatEl.appendChild(bungkus);
    });

    var jumlahItem = riwayat10.length > 0 ? riwayat10.length : 1;
    document.getElementById('nilai-stat-akurasi').textContent = Math.round((jumlahBenar / jumlahItem) * 100) + '%';
    document.getElementById('nilai-stat-waktu').textContent = (totalDetik / jumlahItem).toFixed(1) + 's';
    document.getElementById('nilai-stat-streak-blok').textContent = String(streakTerbaikBlok);
    document.getElementById('nilai-stat-streak-rekor').textContent = streakJalan + ' / ' + streakRekor;

    var aktifSalah = daftarSeringSalah.filter(function(x) { return adaDiBank(x) && (parseInt(x.sisa || '0', 10) || 0) > 0; });
    aktifSalah.sort(function(a, b) {
      var diffSisa = (parseInt(b.sisa || '0', 10) || 0) - (parseInt(a.sisa || '0', 10) || 0);
      return diffSisa !== 0 ? diffSisa : (b.terakhir || 0) - (a.terakhir || 0);
    });

    var top5Salah = modeHutang ? [] : aktifSalah.slice(0, 5);
    var bagianPerluDiulang = document.getElementById('bagian-perlu-diulang');
    var wadahPerluDiulang = document.getElementById('daftar-perlu-diulang');
    if (top5Salah.length > 0) {
      wadahPerluDiulang.innerHTML = '';
      top5Salah.forEach(function(item) {
        var chip = document.createElement('div');
        chip.className = 'item-perlu-diulang';
        chip.innerHTML =
          '<div class="info-ulang">' +
            '<div class="kata-ulang"><span class="u-kanji"></span> <small>(<span class="u-reading"></span>)</small></div>' +
            '<div class="arti-ulang"></div>' +
          '</div>' +
          '<span class="sisa-ulang">' + Math.ceil((parseInt(item.sisa, 10) || 0) / 2) + '× Easy lagi</span>';
        chip.querySelector('.u-kanji').textContent = item.kanji;
        chip.querySelector('.u-reading').textContent = item.reading;
        chip.querySelector('.u-kanji').lang = 'ja';
        chip.querySelector('.u-reading').lang = 'ja';
        chip.querySelector('.arti-ulang').textContent = item.meaning;
        wadahPerluDiulang.appendChild(chip);
      });
      bagianPerluDiulang.style.display = 'block';
    } else {
      bagianPerluDiulang.style.display = 'none';
    }

    document.getElementById('teks-ringkasan-rekap').textContent =
      '⚡ Easy: ' + cEasy + ' • 👍 Good: ' + cGood + ' • 🐢 Hard: ' + cHard + ' • ↻ Again: ' + cAgain;

    riwayat10 = [];
    simpanStr(sessionStorage, 'kuis_riwayat_10', '[]');
    streakTerbaikBlok = streakJalan;
    simpanStr(sessionStorage, 'kuis_streak_terbaik_blok', String(streakTerbaikBlok));
  }

  document.getElementById('btn-lanjut-sesi').addEventListener('click', muatKartuBaru);

  btnModeArah.addEventListener('click', function() {
    var lapis = document.createElement('div');
    lapis.className = 'dlg-pindah';
    var kotak = document.createElement('div');
    var judul = document.createElement('h4');
    judul.textContent = 'Pilih arah & target soal';
    kotak.appendChild(judul);

    function tutup() { lepaskan(lapis); }

    // Pilihan mode bebas (Acak)
    var bAcak = document.createElement('button');
    bAcak.type = 'button';
    bAcak.textContent = '🎲 Acak Bebas (tanpa batas selesai)' + (modeAktif === 'acak' ? '  ✓' : '');
    if (modeAktif === 'acak') bAcak.className = 'saat-ini';
    bAcak.onclick = function() {
      tutup(); modeAktif = 'acak'; antreanTarget = [];
      simpanStr(localStorage, 'kotoba_mode_arah', modeAktif);
      sinkronTeksTombolMode(); muatKartuBaru();
    };
    kotak.appendChild(bAcak);

    var info = document.createElement('p');
    info.style.marginTop = '8px';
    info.textContent = 'Atau centang arah untuk mode Target (ada garis finis):';
    kotak.appendChild(info);

    var pilihanSementara = arahTarget.slice();
    var infoJumlah = document.createElement('p');
    infoJumlah.style.cssText = 'color:var(--a2);font-weight:700;margin:4px 0';
    function perbaruiInfoJumlah() {
      var jml = 0;
      bank.forEach(function(item) {
        var berlaku = arahBerlaku(item);
        if (cbSekali.checked) {
          if (berlaku.some(function(a) { return pilihanSementara.indexOf(a.id) !== -1; })) jml++;
          return;
        }
        semuaArah.forEach(function(a) {
          if (pilihanSementara.indexOf(a.id) !== -1 && berlaku.indexOf(a) !== -1) jml++;
        });
      });
      var batas = parseInt(inJml.value, 10) || 0;
      var dibatasi = batas > 0 && batas < jml;
      if (dibatasi) jml = batas;
      infoJumlah.textContent = 'Total target: ' + jml + ' soal (' + bank.length + ' kata' + (cbSekali.checked ? ', arah diacak)' : ' × ' + pilihanSementara.length + ' arah)') + (dibatasi ? ' · dibatasi' : '');
    }

    var lblSekali = document.createElement('label');
    lblSekali.style.cssText = 'display:flex;align-items:center;gap:10px;padding:10px;border:1.5px solid var(--a);border-radius:12px;cursor:pointer;font-size:14px;font-weight:700;color:var(--a2)';
    var cbSekali = document.createElement('input');
    cbSekali.type = 'checkbox';
    cbSekali.style.cssText = 'width:18px;height:18px;accent-color:var(--a)';
    cbSekali.checked = sekaliSaja;
    cbSekali.onchange = function() { perbaruiInfoJumlah(); };
    lblSekali.appendChild(cbSekali);
    lblSekali.appendChild(document.createTextNode('🎲 1 soal per kata (arah diacak)'));
    kotak.appendChild(lblSekali);

    var lblJml = document.createElement('label');
    lblJml.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;border:1px solid var(--garis);border-radius:12px;font-size:14px;font-weight:700;color:var(--teks)';
    var inJml = document.createElement('input');
    inJml.type = 'number'; inJml.min = '1'; inJml.inputMode = 'numeric'; inJml.placeholder = 'semua';
    inJml.style.cssText = 'width:90px;padding:8px;border-radius:8px;border:1px solid var(--garis);background:var(--bg);color:var(--teks);font-size:16px;text-align:center';
    inJml.value = localStorage.getItem(kunci('jml')) || '';
    inJml.oninput = function() { perbaruiInfoJumlah(); };
    lblJml.appendChild(document.createTextNode('Jumlah soal deck ini'));
    lblJml.appendChild(inJml);
    kotak.appendChild(lblJml);

    var cekEls = [];
    semuaArah.forEach(function(a) {
      var lbl = document.createElement('label');
      lbl.style.cssText = 'display:flex;align-items:center;gap:10px;padding:8px 10px;background:var(--kartu2);border:1px solid var(--garis);border-radius:10px;cursor:pointer;font-size:14px;color:var(--teks)';
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.style.cssText = 'width:18px;height:18px;accent-color:var(--a)';
      cb.checked = pilihanSementara.indexOf(a.id) !== -1;
      cb.onchange = function() {
        if (cb.checked) { if (pilihanSementara.indexOf(a.id) === -1) pilihanSementara.push(a.id); }
        else pilihanSementara = pilihanSementara.filter(function(x) { return x !== a.id; });
        perbaruiInfoJumlah();
      };
      cekEls.push(cb);
      lbl.appendChild(cb);
      lbl.appendChild(document.createTextNode(a.nama));
      kotak.appendChild(lbl);
    });

    kotak.appendChild(infoJumlah);
    perbaruiInfoJumlah();

    var barisCepat = document.createElement('div');
    barisCepat.style.cssText = 'display:flex;gap:8px;margin-top:4px';
    var bSemua = document.createElement('button');
    bSemua.type = 'button'; bSemua.style.flex = '1'; bSemua.style.textAlign = 'center';
    bSemua.textContent = 'Pilih Semua';
    bSemua.onclick = function() {
      pilihanSementara = semuaArah.map(function(a) { return a.id; });
      cekEls.forEach(function(c) { c.checked = true; });
      perbaruiInfoJumlah();
    };
    var bReset = document.createElement('button');
    bReset.type = 'button'; bReset.style.flex = '1'; bReset.style.textAlign = 'center';
    bReset.textContent = 'Reset';
    bReset.onclick = function() {
      pilihanSementara = [];
      cekEls.forEach(function(c) { c.checked = false; });
      perbaruiInfoJumlah();
    };
    barisCepat.appendChild(bSemua);
    barisCepat.appendChild(bReset);
    kotak.appendChild(barisCepat);

    var bMulai = document.createElement('button');
    bMulai.type = 'button';
    bMulai.style.cssText = 'background:var(--a);border-color:var(--a);color:var(--on-a);text-align:center;font-weight:800;margin-top:4px';
    bMulai.textContent = '▶ Mulai Target Ini';
    bMulai.onclick = function() {
      if (!pilihanSementara.length) { tampilToast('Centang minimal 1 arah soal!'); return; }
      arahTarget = pilihanSementara.slice();
      modeAktif = 'target';
      sekaliSaja = cbSekali.checked;
      var isiJml = parseInt(inJml.value, 10) || 0;
      simpanStr(localStorage, kunci('jml'), isiJml > 0 ? String(isiJml) : '');
      simpanStr(localStorage, 'kotoba_sekali', sekaliSaja ? '1' : '0');
      simpanJson(localStorage, 'kotoba_arah_target', arahTarget);
      simpanStr(localStorage, 'kotoba_mode_arah', modeAktif);
      bangunAntreanTarget();
      sinkronTeksTombolMode();
      tutup();
      muatKartuBaru();
    };
    kotak.appendChild(bMulai);

    lapis.addEventListener('click', function(e) { if (e.target === lapis) tutup(); });
    lapis.appendChild(kotak);
    document.body.appendChild(lapis);
  });

  // === PENGELOLA KOSAKATA (MODAL) ===
  var modalKelola = document.getElementById('modal-kelola');
  var daftarBankPreview = document.getElementById('daftar-bank-preview');

  var indeksEdit = -1;
  function keluarModeEdit() {
    indeksEdit = -1;
    document.getElementById('label-form-kata').textContent = 'Tambah 1 Kosakata Baru';
    document.getElementById('btn-tambah-satu').textContent = '+ Simpan ke Bank';
    document.getElementById('btn-batal-edit').style.display = 'none';
    document.getElementById('input-kanji').value = '';
    document.getElementById('input-reading').value = '';
    document.getElementById('input-meaning').value = '';
  }

  function catatJawabanKartu(id, item) {
    if (!id || !item) return;
    var key = kunci('jawab', id), kk = kunciItem(item);
    var data = muatJson(localStorage, key, {});
    data[kk] = (Number(data[kk]) || 0) + 1;
    simpanJson(localStorage, key, data);
  }

  function pindahHitungan(lama, baru) {
    var key = kunci('jawab'), data = muatJson(localStorage, key, {});
    if (!data[lama]) return;
    if (baru) data[baru] = data[lama];
    delete data[lama];
    simpanJson(localStorage, key, data);
  }

  function hapusKata(idx) {
    var kk = kunciItem(bank[idx]);
    bank.splice(idx, 1);
    daftarSeringSalah = daftarSeringSalah.filter(function(x) { return kunciItem(x) !== kk; });
    delete srs[kk];
    delete catatan[kk];
    pindahHitungan(kk);
    daftarBandel = daftarBandel.filter(function(x) { return !(x.d === deckAktif && x.k === kk); });
    simpanJson(localStorage, 'kotoba_bandel', daftarBandel);
    simpanJson(localStorage, kunci('cat'), catatan);
    simpanJson(localStorage, kunci('bank'), bank);
    simpanJson(localStorage, kunci('salah'), daftarSeringSalah);
    simpanJson(localStorage, kunci('srs'), srs);
    if (indeksEdit !== -1) keluarModeEdit();
    perbaruiBadgeBank();
    renderDaftarBankModal();
  }

  function renderStatistik() {
    var wadah = document.getElementById('blok-statistik');
    wadah.innerHTML = '';
    var t = hariKe(), baru = 0, jatuh = 0, belajar = 0, kuasai = 0, sumEase = 0, cntEase = 0, seringLupa = 0;
    bank.forEach(function(x) {
      var r = srs[kunciItem(x)];
      if (!r) { baru++; return; }
      if (typeof r.e === 'number' && isFinite(r.e)) { sumEase += r.e; cntEase++; }
      if ((r.lap || 0) >= 3) seringLupa++;
      if (r.due <= t) jatuh++; else if (r.i >= 21) kuasai++; else belajar++;
    });
    var ring = document.createElement('div');
    ring.className = 'ringkas-srs';
    [['Baru', baru], ['Jatuh tempo', jatuh], ['Belajar', belajar], ['Dikuasai', kuasai]].forEach(function(p) {
      var kotak = document.createElement('div');
      var angka = document.createElement('b');
      angka.textContent = String(p[1]);
      kotak.appendChild(angka);
      kotak.appendChild(document.createTextNode(p[0]));
      ring.appendChild(kotak);
    });
    wadah.appendChild(ring);
    if (cntEase > 0 || seringLupa > 0) {
      var metaSrs = document.createElement('div');
      metaSrs.className = 'meta-srs-ringkas';
      var eKiri = document.createElement('span');
      eKiri.appendChild(document.createTextNode('Ease rata-rata: '));
      var eVal = document.createElement('b');
      eVal.textContent = cntEase > 0 ? (sumEase / cntEase).toFixed(2) : '2.50';
      eKiri.appendChild(eVal);
      var lKanan = document.createElement('span');
      lKanan.appendChild(document.createTextNode('Sering lupa (≥3×): '));
      var lVal = document.createElement('b');
      lVal.textContent = String(seringLupa);
      lKanan.appendChild(lVal);
      metaSrs.appendChild(eKiri);
      metaSrs.appendChild(lKanan);
      wadah.appendChild(metaSrs);
    }
    semuaArah.forEach(function(a) {
      var st = statistikArah[a.nama];
      var pct = (st && st.total > 0) ? Math.round(st.benar / st.total * 100) : null;
      var baris = document.createElement('div');
      baris.className = 'baris-stat';
      var nama = document.createElement('span');
      nama.textContent = a.nama;
      var jalur = document.createElement('div');
      jalur.className = 'jalur-mini';
      var isi = document.createElement('i');
      isi.style.width = (pct === null ? 0 : pct) + '%';
      jalur.appendChild(isi);
      var nilai = document.createElement('span');
      nilai.textContent = pct === null ? '—' : pct + '% (' + st.benar + '/' + st.total + ')';
      baris.appendChild(nama); baris.appendChild(jalur); baris.appendChild(nilai);
      wadah.appendChild(baris);
    });
    var tun = bank.filter(function(x) { var r = srs[kunciItem(x)]; return r && r.tun; }).length;
    if (tun) {
      var bt = document.createElement('button');
      bt.type = 'button'; bt.className = 'btn-sekunder'; bt.style.marginTop = '8px';
      bt.textContent = '▶ Lanjutkan ' + tun + ' kartu yang ditunda';
      bt.addEventListener('click', function() {
        bank.forEach(function(x) { var r = srs[kunciItem(x)]; if (r && r.tun) delete r.tun; });
        simpanJson(localStorage, kunci('srs'), srs);
        renderStatistik();
      });
      wadah.appendChild(bt);
    }
  }

  var filterModalAktif = 'semua';
  function renderDaftarBankModal() {
    var kataCari = normalisasiTeks((document.getElementById('input-cari-modal') || {}).value || '');
    var kanaCari = romajiKeKana(kataCari);
    var t = hariKe();
    var daftarTersaring = [], sBandelM = {};
    if (filterModalAktif === 'bandel') daftarBandel.forEach(function(x) { if (x.d === deckAktif) sBandelM[x.k] = 1; });
    for (var i = bank.length - 1; i >= 0; i--) {
      var it = bank[i];
      var kk = kunciItem(it);
      var r = srs[kk];
      if (filterModalAktif === 'bandel' && !sBandelM[kk]) continue;
      if (filterModalAktif === 'hutang' && !(r && r.h)) continue;
      if (filterModalAktif === 'baru' && r) continue;
      if (kataCari) {
        var gabung = normalisasiTeks(it.kanji + ' ' + it.reading + ' ' + it.meaning);
        if (gabung.indexOf(kataCari) === -1 && !(kanaCari && kanaHay(it).indexOf(kanaCari) > -1)) continue;
      }
      daftarTersaring.push({ item: it, asliIdx: i });
    }
    document.getElementById('label-daftar-tersimpan').textContent =
      'Daftar Kosakata Tersimpan (' + daftarTersaring.length + (daftarTersaring.length !== bank.length ? ' dari ' + bank.length : '') + ')';
    renderStatistik();
    daftarBankPreview.innerHTML = '';
    if (!daftarTersaring.length) {
      var kosong = document.createElement('div');
      kosong.style.cssText = 'text-align:center;color:var(--redup);font-size:12.5px;padding:14px 8px';
      kosong.textContent = 'Tidak ada kosakata yang cocok dengan pencarian/filter.';
      daftarBankPreview.appendChild(kosong);
      return;
    }
    renderBertahap(daftarBankPreview, daftarTersaring, function(ent) {
      var item = ent.item;
      var asliIdx = ent.asliIdx;
      var row = document.createElement('div');
      row.className = 'item-bank';

      var teksSpan = document.createElement('span');
      teksSpan.className = 'teks-item';
      teksSpan.lang = 'ja';
      teksSpan.textContent = item.kanji + ' (' + item.reading + ') — ' + item.meaning;

      var aksi = document.createElement('div');
      aksi.className = 'aksi-item';

      var btnEdit = document.createElement('button');
      btnEdit.type = 'button';
      btnEdit.className = 'btn-edit-item';
      btnEdit.textContent = '✎';
      btnEdit.setAttribute('aria-label', 'Edit');
      btnEdit.addEventListener('click', function() {
        indeksEdit = asliIdx;
        document.getElementById('input-kanji').value = item.kanji;
        document.getElementById('input-reading').value = item.reading;
        document.getElementById('input-meaning').value = item.meaning;
        document.getElementById('label-form-kata').textContent = 'Edit Kosakata';
        document.getElementById('btn-tambah-satu').textContent = '💾 Simpan Perubahan';
        document.getElementById('btn-batal-edit').style.display = '';
        document.querySelector('#modal-kelola .modal-box').scrollTop = 0;
        document.getElementById('input-meaning').focus();
      });

      var btnHapus = document.createElement('button');
      btnHapus.type = 'button';
      btnHapus.className = 'btn-hapus-item';
      btnHapus.textContent = '✕';
      btnHapus.setAttribute('aria-label', 'Hapus');
      btnHapus.addEventListener('click', function() {
        if (bank.length <= 1) { dialogAlert('Minimal harus ada 1 kosakata di bank.'); return; }
        hapusKata(asliIdx);
      });

      aksi.appendChild(btnEdit);
      aksi.appendChild(btnHapus);
      row.appendChild(teksSpan);
      row.appendChild(aksi);
      return row;
    });
  }

  document.getElementById('btn-buka-kelola').addEventListener('click', function() {
    renderDaftarBankModal();
    tampilModalKelola();
    dorongRiwayat('modal_kelola');
  });

  document.getElementById('btn-tutup-modal').addEventListener('click', function() {
    if (history.state && history.state.k === 'modal_kelola') {
      history.back();
      return;
    }
    sembunyiModalKelola();
    keluarModeEdit();
    if (pratinjauAktif && pratinjauAktif.tipe === 'deck') {
      renderDaftarPratinjau();
      return;
    }
    if (!bank.length) tampilkanBeranda();
    else if (!itemIni) muatKartuBaru();
  });

  document.getElementById('btn-tambah-satu').addEventListener('click', function() {
    var k = document.getElementById('input-kanji').value.trim();
    var r = document.getElementById('input-reading').value.trim();
    var m = document.getElementById('input-meaning').value.trim();
    if (!m || (!k && !r)) {
      dialogAlert('Isi minimal Kanji/Hiragana dan Arti.');
      return;
    }
    var itemBaru = { kanji: k || r, reading: r || k, meaning: m, audioUrl: '' };
    var kembar = bank.some(function(x, i) {
      return i !== indeksEdit && x.kanji === itemBaru.kanji && x.reading === itemBaru.reading && x.meaning === itemBaru.meaning;
    });
    if (kembar) { dialogAlert('Kosakata ini sudah ada di deck.'); return; }

    if (indeksEdit >= 0 && bank[indeksEdit]) {
      var kunciLama = kunciItem(bank[indeksEdit]), kunciBaru = kunciItem(itemBaru);
      if (kunciLama !== kunciBaru) {
        pindahHitungan(kunciLama, kunciBaru);
        if (srs[kunciLama]) { srs[kunciBaru] = srs[kunciLama]; delete srs[kunciLama]; simpanJson(localStorage, kunci('srs'), srs); }
        if (catatan[kunciLama]) { catatan[kunciBaru] = catatan[kunciLama]; delete catatan[kunciLama]; simpanJson(localStorage, kunci('cat'), catatan); }
        daftarSeringSalah.forEach(function(x) {
          if (kunciItem(x) === kunciLama) { x.kanji = itemBaru.kanji; x.reading = itemBaru.reading; x.meaning = itemBaru.meaning; }
        });
        simpanJson(localStorage, kunci('salah'), daftarSeringSalah);
        var bandelBerubah = false;
        daftarBandel.forEach(function(x) {
          if (x.d === deckAktif && x.k === kunciLama) {
            x.k = kunciBaru; x.kanji = itemBaru.kanji; x.reading = itemBaru.reading; x.meaning = itemBaru.meaning;
            bandelBerubah = true;
          }
        });
        if (bandelBerubah) simpanJson(localStorage, 'kotoba_bandel', daftarBandel);
      }
      itemBaru.audioUrl = (bank[indeksEdit] && bank[indeksEdit].audioUrl) || '';
      bank[indeksEdit] = itemBaru;
      keluarModeEdit();
    } else {
      bank.push(itemBaru);
      document.getElementById('input-kanji').value = '';
      document.getElementById('input-reading').value = '';
      document.getElementById('input-meaning').value = '';
    }
    simpanJson(localStorage, kunci('bank'), bank);
    perbaruiBadgeBank();
    renderDaftarBankModal();
  });

  document.getElementById('btn-batal-edit').addEventListener('click', keluarModeEdit);

  function prosesTeksImpor(teksMentah) {
    var baris = String(teksMentah).replace(/^\uFEFF/, '').split(/\r?\n/);
    var tambahan = 0, lewat = 0, idxAda = {};
    bank.forEach(function(x) { var ky = (x.kanji || '') + '\u0000' + (x.meaning || ''); (idxAda[ky] || (idxAda[ky] = [])).push(x.reading); });
    baris.forEach(function(line) {
      var bersih = line.trim();
      if (!bersih || bersih.startsWith('#')) return;
      var bagian = bersih.includes('\t') ? bersih.split('\t') : (bersih.includes(';') ? bersih.split(';') : bersih.split(','));
      bagian = bagian.map(function(sel) {
        return sel.replace(/<br\s*\/?>/gi, ', ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim().replace(/^"(.*)"$/, '$1').trim();
      });
      if (bagian.length >= 2) {
        var k = (bagian[0] || '').trim();
        var r = bagian.length >= 3 ? (bagian[1] || '').trim() : k;
        var m = bagian.length >= 3 ? bagian.slice(2).join(', ').trim() : (bagian[1] || '').trim();
        if (k && m) {
          var kyBaru = k + '\u0000' + m, daftarR = idxAda[kyBaru];
          var sudahAda = !!daftarR && (bagian.length < 3 || daftarR.indexOf(r || k) !== -1);
          if (!sudahAda) {
            bank.push({ kanji: k, reading: r || k, meaning: m, audioUrl: '' });
            (idxAda[kyBaru] || (idxAda[kyBaru] = [])).push(r || k);
            tambahan++;
          } else {
            lewat++;
          }
        }
      }
    });
    simpanJson(localStorage, kunci('bank'), bank);
    perbaruiBadgeBank();
    renderDaftarBankModal();
    tampilToast('Berhasil mengimpor ' + tambahan + ' kosakata baru!' + (lewat ? ' (' + lewat + ' duplikat dilewati)' : ''), 3500);
  }

  document.getElementById('btn-proses-impor').addEventListener('click', function() {
    var isi = document.getElementById('textarea-impor').value;
    if (!isi.trim()) return;
    prosesTeksImpor(isi);
    document.getElementById('textarea-impor').value = '';
  });

  document.getElementById('input-file-impor').addEventListener('change', function(e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
      prosesTeksImpor(ev.target.result);
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  document.getElementById('btn-ekspor-csv').addEventListener('click', function() {
    var fmt = document.getElementById('pilih-format-ekspor').value;
    var isiCsv = bank.map(function(x) {
      if (fmt === '2k') return x.kanji + ';' + x.meaning;
      if (fmt === '2h') return (x.reading || x.kanji) + ';' + x.meaning;
      return x.kanji + ';' + x.reading + ';' + x.meaning;
    }).join('\n');
    var blob = new Blob(['\uFEFF' + isiCsv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = fmt === '3' ? 'bank-kihongo-backup.csv' : 'bank-kihongo-backup-2kolom.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function() { URL.revokeObjectURL(url); }, 4000);
  });

  document.getElementById('btn-reset-stat').addEventListener('click', function() {
    dialogTanya('Reset statistik arah, daftar salah, jadwal ulang (SRS), dan rekor streak? (Bank kosakata tetap aman)', 'Reset', function() {
    localStorage.removeItem(kunci('salah'));
    localStorage.removeItem(kunci('srs'));
    localStorage.removeItem(kunci('stat'));
    localStorage.removeItem('kotoba_streak_rekor');
    sessionStorage.clear();
    daftarSeringSalah = [];
    statistikArah = {};
    srs = {};
    totalTerjawab = 0;
    streakJalan = 0;
    streakTerbaikBlok = 0;
    streakRekor = 0;
    riwayat10 = [];
    konteks = {};
    sembunyiModalKelola();
    if (pratinjauAktif && pratinjauAktif.tipe === 'deck') renderDaftarPratinjau();
    else muatKartuBaru();
    });
  });

  // === BERANDA & DECK ===
  var el = function(id) { return document.getElementById(id); };
  var bar = document.querySelector('.top-bar');

  function tombol(teks, aksi, kelas) {
    var t = document.createElement('button');
    t.type = 'button'; t.textContent = teks; t.className = kelas || '';
    t.addEventListener('click', aksi);
    return t;
  }
  function batasHutang() {
    var v = parseInt(localStorage.getItem('kotoba_batas'), 10);
    return isNaN(v) || v < 0 ? 100 : v;
  }
  function muatQ() { return muatJson(localStorage, 'kotoba_antrean', null); }
  function simpanQ() { simpanJson(localStorage, 'kotoba_antrean', modeHutang); }

  function pakaiDeck(id) {
    var c = konteks[id];
    if (!c) {
      c = konteks[id] = {
        bank: muatJson(localStorage, kunci('bank', id), []),
        srs: muatJson(localStorage, kunci('srs', id), {}),
        salah: muatJson(localStorage, kunci('salah', id), []),
        stat: muatJson(localStorage, kunci('stat', id), {}),
        cat: muatJson(localStorage, kunci('cat', id), {})
      };
      if (!Array.isArray(c.bank)) c.bank = [];
      c.indeks = new Map();
      c.bank.forEach(function(x) { c.indeks.set(kunciItem(x), x); });
      if (!c.srs || typeof c.srs !== 'object' || Array.isArray(c.srs)) c.srs = {};
      if (!Array.isArray(c.salah)) c.salah = [];
    }
    deckAktif = id; bank = c.bank; srs = c.srs; daftarSeringSalah = c.salah; statistikArah = c.stat; catatan = c.cat;
  }

  // Antrean hari ini: Again/Hard dulu (yang salah kemarin paling depan), lalu fukushuu (yang paling lama tidak muncul)
  // Jaga ingatan: satu folder punya jatah tetap tiap hari, di dalam batas hutang
  const { aturJaga, bangunAntrean, batasBaru, jumlahBaru, idAntrean, deckLibur } = Kihongo.antrean({ localStorage, muatJson, cari, hariKe, hitunganHariIni, muatBaca, kunci, kunciItem, batasSalah, batasHutang, kocokArray, koleksi:()=>({decks,daftarBandel}) });

  // Kartu yang baru kena Again/Hard di deck langsung masuk antrean hari ini
  function segarkanQ() {
    var q = muatQ(), t = hariKe();
    if (!q || q.tgl !== t) return q;
    // Versi 2 mengisi kembali slot fukushuu tanpa mengulang bagian yang selesai.
    if (!q.adaptif || q.adaptif < 2) susunUlang(q);
    if (q.acak !== 2) {
      q.ids = q.ids.slice(0, q.i).concat(kocokArray(q.ids.slice(q.i)));
      q.acak = 2;
      simpanJson(localStorage, "kotoba_antrean", q);
    }
    var sudah = q.ids.slice(0, q.i), harian = hitunganHariIni();
    var sisa = q.ids.slice(q.i).filter(function(x) { return !(harian[idAntrean(x)] >= batasSalah); });
    var ada = sisa.map(idAntrean), tambah = [], adaSet = {};
    ada.forEach(function(x) { adaSet[x] = 1; });
    decks.forEach(function(d) {
      if (d.folder) return;
      var sr = muatBaca(kunci('srs', d.id), {});
      Object.keys(sr).forEach(function(k) {
        var r = sr[k];
        if (!(harian[d.id + '|' + k] >= batasSalah) && r && r.h && !r.tun && (r.nx || 0) <= t && !adaSet[d.id + '|' + k]) tambah.push([d.id, k, 1]);
      });
    });
    if (!tambah.length && sisa.length + q.i === q.ids.length) return q;
    var jaga = sisa.filter(function(x) { return x[3]; });
    var slot = Math.max(0, batasHutang() - sudah.filter(function(x) { return x[2] !== 2 && !x[3]; }).length);
    var ulang = sisa.filter(function(x) { return x[2] === 1 && !x[3]; }).concat(tambah, sisa.filter(function(x) { return !x[2] && !x[3]; }));
    var baru = sisa.filter(function(x) { return x[2] === 2; });
    var terjawab = sudah.filter(function(x) { return x[2] === 2; }).length;
    q.ids = sudah.concat(kocokArray(ulang.slice(0, slot).concat(jaga, baru.slice(0, Math.max(0, batasBaru(hitungHutang().total) - terjawab)))));
    simpanJson(localStorage, 'kotoba_antrean', q);
    return q;
  }


  function renderPilihDeck(w, setelah) {
    if (!w || !w.nodeType) return;
    w.innerHTML = '';
    var semua = decks.filter(function(d) { return !d.folder; });
    if (!semua.length) return;
    var libur = deckLibur();
    function aktif(id) { return libur.indexOf(id) === -1; }
    function terapkan(v) {
      simpanJson(localStorage, 'kotoba_lewati', v);
      var q = muatQ();
      if (q && q.tgl === hariKe()) susunUlang(q);
      renderPilihDeck(w, setelah);
      renderPanelHutang();
      if (setelah) setelah();
    }
    function setDeck(ids, nyala) {
      var v = deckLibur().filter(function(x) { return ids.indexOf(x) === -1; });
      terapkan(nyala ? v : v.concat(ids));
    }
    var lipat = muatJson(localStorage, 'kotoba_lipat_pilih', {});
    if (!lipat || typeof lipat !== 'object' || Array.isArray(lipat)) lipat = {};

    // Kelompokkan deck per folder (urutan folder = urutan kemunculan pertama)
    var grup = [], peta = {};
    semua.forEach(function(d) {
      var f = d.induk && cari(d.induk), k = f ? f.id : '_';
      if (!peta[k]) { peta[k] = { id: k, nama: f ? jalur(f) : 'Tanpa folder', decks: [] }; grup.push(peta[k]); }
      peta[k].decks.push(d);
    });

    // Bar atas: penghitung + pilih semua / kosongkan
    var semuaId = semua.map(function(d) { return d.id; });
    var nAktif = semuaId.filter(aktif).length;
    var bar = document.createElement('div');
    bar.className = 'pg-bar';
    var info = document.createElement('span');
    info.textContent = nAktif + ' dari ' + semuaId.length + ' deck dipilih';
    var bSemua = document.createElement('button');
    bSemua.type = 'button';
    bSemua.textContent = nAktif === semuaId.length ? '☐ Kosongkan semua' : '☑ Pilih semua';
    bSemua.addEventListener('click', function() { setDeck(semuaId, nAktif !== semuaId.length); });
    bar.appendChild(info);
    bar.appendChild(bSemua);
    w.appendChild(bar);

    grup.forEach(function(g) {
      var ids = g.decks.map(function(d) { return d.id; });
      var n = ids.filter(aktif).length;
      var terbuka = lipat[g.id] !== undefined ? !lipat[g.id] : n > 0;
      function simpanLipat() { lipat[g.id] = !terbuka; simpanJson(localStorage, 'kotoba_lipat_pilih', lipat); }

      var kotak = document.createElement('div');
      kotak.className = 'pg' + (terbuka ? ' terbuka' : '');
      var kepala = document.createElement('div');
      kepala.className = 'pg-kepala';
      kepala.setAttribute('role', 'button');
      kepala.tabIndex = 0;
      kepala.setAttribute('aria-expanded', terbuka ? 'true' : 'false');
      var isi = document.createElement('div');
      isi.className = 'pg-isi';
      isi.hidden = !terbuka;

      var cekG = document.createElement('input');
      cekG.type = 'checkbox';
      cekG.checked = n === ids.length;
      cekG.indeterminate = n > 0 && n < ids.length;
      cekG.setAttribute('aria-label', 'Pilih semua deck di ' + g.nama);
      cekG.addEventListener('click', function(e) { e.stopPropagation(); });
      cekG.addEventListener('change', function() { simpanLipat(); setDeck(ids, cekG.checked); });
      var nama = document.createElement('span');
      nama.className = 'pg-nama';
      nama.textContent = g.nama;
      var jml = document.createElement('span');
      jml.className = 'pg-jml';
      jml.textContent = n + '/' + ids.length;
      var panah = document.createElement('span');
      panah.className = 'pg-panah';
      panah.textContent = '›';
      kepala.appendChild(cekG);
      kepala.appendChild(nama);
      kepala.appendChild(jml);
      kepala.appendChild(panah);
      kepala.addEventListener('click', function() {
        terbuka = !terbuka;
        isi.hidden = !terbuka;
        isi.classList.remove('buka');
        if (terbuka) { void isi.offsetWidth; isi.classList.add('buka'); }
        kotak.classList.toggle('terbuka', terbuka);
        kepala.setAttribute('aria-expanded', terbuka ? 'true' : 'false');
        simpanLipat();
      });
      kepala.addEventListener('keydown', function(e) {
        if (e.target !== kepala) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kepala.click(); }
      });

      g.decks.forEach(function(d) {
        var baris = document.createElement('label'), cek = document.createElement('input');
        baris.className = 'pg-baris';
        cek.type = 'checkbox';
        cek.checked = aktif(d.id);
        cek.addEventListener('change', function() { simpanLipat(); setDeck([d.id], cek.checked); });
        baris.appendChild(cek);
        baris.appendChild(document.createTextNode(d.nama));
        isi.appendChild(baris);
      });

      kotak.appendChild(kepala);
      kotak.appendChild(isi);
      w.appendChild(kotak);
    });
  }

  // Susun ulang sisa antrean hari ini, lalu acak per kartu
  function susunUlang(q) {
    var sudah = q.ids.slice(0, q.i);
    q.ids = sudah.concat(bangunAntrean(sudah).ids);
    q.adaptif = 2;
    q.acak = 2;
    simpanJson(localStorage, 'kotoba_antrean', q);
  }

  function semuaArahDipilih() {
    return semuaArah.every(function(a) { return arahTarget.indexOf(a.id) !== -1; });
  }
  function tandaiTamatTarget() {
    if (modeBandel || modeHutang || !targetTotal || sekaliSaja || targetDipotong || !semuaArahDipilih()) return false;
    var d = cari(deckAktif);
    if (!d || d.folder) return false;
    simpanJson(localStorage, kunci('tamat6', d.id), { n: bank.length, q: targetTotal, t: Date.now() });
    return true;
  }
  function tamatEnamArah(d) {
    if (!d || d.folder) return false;
    var m = muatBaca(kunci('tamat6', d.id), null), b = muatBaca(kunci('bank', d.id), []);
    return !!(m && Array.isArray(b) && m.n === b.length);
  }

  // === Simpan & lanjutkan kuis target per deck ===
  function hapusSesiTarget(id) { try { localStorage.removeItem(kunci('sesi', id || deckAktif)); } catch (e) {} }
  function simpanSesiTarget() {
    if (modeBandel || modeHutang || modeAktif !== 'target' || !targetTotal) return;
    var d = cari(deckAktif);
    if (!d || d.folder) return;
    if (!antreanTarget.length) { hapusSesiTarget(d.id); return; }
    simpanJson(localStorage, kunci('sesi', d.id), {
      jeda: targetJeda, a: arahTarget.slice(), k: sekaliSaja ? 1 : 0, p: targetDipotong ? 1 : 0, s: targetSelesai, h: masukHutangSesi, x: salahTargetSesi, t: Date.now(),
      q: antreanTarget.map(function(e) { return [kunciItem(e.item), e.arah.id]; })
    });
  }
  function sesiTersimpan(d) {
    if (!d || d.folder) return null;
    var sv = muatBaca(kunci('sesi', d.id), null);
    return (sv && Array.isArray(sv.q) && sv.q.length && sv.s > 0) ? sv : null;
  }
  function pulihkanSesiTarget(sv) {
    var peta = {}, antre = [];
    targetJeda = !!sv.jeda;
    bank.forEach(function(x) { peta[kunciItem(x)] = x; });
    sv.q.forEach(function(e) {
      var it = peta[e[0]], ar = semuaArah.filter(function(a) { return a.id === e[1]; })[0];
      if (it && istirahat(it)) { targetJeda = true; return; }
      if (it && ar) antre.push({ item: it, arah: ar });
    });
    if (!antre.length) { hapusSesiTarget(); return false; }
    arahTarget = Array.isArray(sv.a) && sv.a.length ? sv.a.slice() : semuaArah.map(function(a) { return a.id; });
    modeAktif = 'target';
    simpanJson(localStorage, 'kotoba_arah_target', arahTarget);
    simpanStr(localStorage, 'kotoba_mode_arah', modeAktif);
    sekaliSaja = !!sv.k;
    targetDipotong = !!sv.p;
    simpanStr(localStorage, 'kotoba_sekali', sekaliSaja ? '1' : '0');
    antreanTarget = antre;
    targetSelesai = sv.s || 0;
    targetTotal = targetSelesai + antre.length;
    masukHutangSesi = sv.h || 0; salahTargetSesi = sv.x || 0;
    sinkronTeksTombolMode();
    return true;
  }

  function hitungHutang() {
    var tot = 0, band = 0;
    var bandel = new Set(daftarBandel.map(function(x) { return x.d + '|' + x.k; }));
    decks.forEach(function(d) {
      if (d.folder) return;
      var sr = muatBaca(kunci('srs', d.id), {});
      Object.keys(sr).forEach(function(k) {
        var r = sr[k];
        if (r && r.h && !r.tun) { tot++; if (bandel.has(d.id + '|' + k)) band++; }
      });
    });
    return { total: tot, bandel: band };
  }

  function kartuHutang() {
    while (modeHutang.i < modeHutang.ids.length) {
      var id = modeHutang.ids[modeHutang.i];
      pakaiDeck(id[0]);
      var item = konteks[id[0]].indeks.get(id[1]);
      var r = srs[id[1]];
      if (item && !istirahat(item) && !(r && r.h && (r.nx || 0) > hariKe())) return item;
      modeHutang.i++;
    }
    simpanQ(); selesaiHutang();
    return null;
  }

  // Sesi hutang memakai arah yang pernah salah; kartu fukushuu memakai arah acak
  function arahBelumLulus(item, r) {
    var berlaku = arahBerlaku(item);
    return semuaArah.filter(function(a) {
      return berlaku.indexOf(a) !== -1 &&
        r && r.a && r.a.indexOf(a.nama) !== -1 && (r.ok || []).indexOf(a.nama) === -1;
    });
  }
  function arahHutang(item) {
    var r = srs[kunciItem(item)];
    var valid = arahBerlaku(item);
    var gagal = arahBelumLulus(item, r);
    if (!gagal.length) gagal = valid.filter(function(a) { return r && r.a && r.a.indexOf(a.nama) !== -1; });
    var pool = gagal.length ? gagal : valid;
    return pool.length ? acakDari(pool) : semuaArah[0];
  }

  function tampilCatatan() {
    var w = document.getElementById('catatan-kartu'), c = itemIni && catatan[kunciItem(itemIni)];
    w.style.display = c ? 'block' : 'none';
    w.textContent = c ? '📝 ' + c : '';
  }

  function dialogInfo(judul, baris, tombolAksi) {
    var lapis = document.createElement('div');
    lapis.className = 'dlg-pindah';
    var kotak = document.createElement('div');
    var h = document.createElement('h4');
    h.textContent = judul;
    kotak.appendChild(h);
    baris.forEach(function(teks) { var p = document.createElement('p'); p.textContent = teks; kotak.appendChild(p); });
    function tutup() { lepaskan(lapis); }
    tombolAksi.forEach(function(a) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = a[0];
      b.addEventListener('click', function() { tutup(); if (a[1]) a[1](); });
      kotak.appendChild(b);
    });
    lapis.appendChild(kotak);
    document.body.appendChild(lapis);
  }

  // Pengganti alert/confirm/prompt bawaan browser
  function dialogAlert(pesan, judul) { dialogInfo(judul || 'Info', [pesan], [['OK']]); }
  function dialogTanya(pesan, labelYa, fnYa, judul) {
    dialogInfo(judul || 'Konfirmasi', [pesan], [['Batal'], [labelYa || 'Ya', fnYa]]);
  }
  function dialogIsi(judul, petunjuk, nilaiAwal, fn) {
    var lapis = document.createElement('div');
    lapis.className = 'dlg-pindah';
    var kotak = document.createElement('div');
    var h = document.createElement('h4'); h.textContent = judul; kotak.appendChild(h);
    if (petunjuk) { var pt = document.createElement('p'); pt.textContent = petunjuk; kotak.appendChild(pt); }
    var inp = document.createElement('input');
    inp.type = 'text'; inp.className = 'input-teks'; inp.value = nilaiAwal || '';
    inp.style.fontSize = '16px';
    kotak.appendChild(inp);
    function tutup() { lepaskan(lapis); }
    function simpan() { var v = inp.value; tutup(); fn(v); }
    var bb = document.createElement('button'); bb.type = 'button'; bb.textContent = 'Batal';
    bb.addEventListener('click', tutup);
    var bs = document.createElement('button'); bs.type = 'button'; bs.textContent = 'Simpan';
    bs.addEventListener('click', simpan);
    inp.addEventListener('keydown', function(e) { if (e.key === 'Enter') { e.preventDefault(); simpan(); } });
    kotak.appendChild(bb); kotak.appendChild(bs);
    lapis.appendChild(kotak);
    document.body.appendChild(lapis);
    setTimeout(function() { inp.focus(); inp.select(); }, 60);
  }

  function selesaiHutang() {
    var q = modeHutang, h = hitungHutang();
    dialogInfo('Selesai ✅', [
      'Dijawab hari ini: ' + q.i + ' kartu',
      'Lunas: ' + q.lunas + ' · Baru masuk hutang: ' + q.masuk,
      'Sisa hutang total: ' + h.total + (h.bandel ? ' · 🔩 ' + h.bandel + ' kartu bandel' : ''),
      'Kartu yang salah kembali besok.'
    ], [['Kembali ke beranda', tampilkanBeranda]]);
  }

  function mulaiHutang(q) {
    simpanJson(localStorage, 'kotoba_antrean', q);
    modeHutang = q; konteks = {};
    sesiId++;
    totalTerjawab = streakJalan = streakTerbaikBlok = 0;
    riwayat10 = []; itemIni = null; kunciKartuTerakhir = '';
    sessionStorage.clear();
    deckAktif = '_hutang';
    el('beranda').style.display = 'none';
    el('pratinjau-deck').style.display = 'none';
    bar.style.display = 'flex';
    el('nama-deck').textContent = '🧾 Hutang';
    badgeJumlahBank.textContent = (q.ids.length - q.i) + ' sisa';
    el('btn-buka-kelola').style.display = 'none';
    btnModeArah.style.display = 'none';
    dorongRiwayat('kuis_hutang');
    muatKartuBaru();
  }

  function dialogRingkasHutang() {
    var lapis = document.createElement('div');
    lapis.className = 'dlg-pindah';
    var kotak = document.createElement('div');
    var kepala = document.createElement('div');
    kepala.className = 'dh-kepala';
    var h = document.createElement('h4');
    h.textContent = 'Hutang hari ini';
    var bDeck = document.createElement('button');
    bDeck.type = 'button';
    bDeck.className = 'dh-deck';
    kepala.appendChild(h);
    kepala.appendChild(bDeck);
    var wadahInfo = document.createElement('div');
    wadahInfo.className = 'dh-info';
    var panel = document.createElement('div');
    panel.className = 'dh-panel';
    panel.hidden = true;
    var bMulai = document.createElement('button');
    bMulai.type = 'button';
    var bBatal = document.createElement('button');
    bBatal.type = 'button';
    bBatal.textContent = 'Batal';
    function tutup() { lepaskan(lapis); }
    var qKini = null;
    bMulai.addEventListener('click', function() { if (!qKini) return; var q = qKini; tutup(); mulaiHutang(q); });
    bBatal.addEventListener('click', tutup);

    function baris(teks) { var p = document.createElement('p'); p.textContent = teks; wadahInfo.appendChild(p); }
    function segarkan() {
      var t = hariKe(), q = segarkanQ();
      var ada = !!(q && q.tgl === t);
      if (!ada) q = bangunAntrean();
      var sisa = q.ids.slice(q.i), hh = hitungHutang();
      var semua = decks.filter(function(d) { return !d.folder; }), libur = deckLibur();
      var nDeck = semua.filter(function(d) { return libur.indexOf(d.id) === -1; }).length;
      bDeck.textContent = '🗂 Deck ' + nDeck + '/' + semua.length + (panel.hidden ? ' ▾' : ' ▴');
      bDeck.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true');
      wadahInfo.innerHTML = '';
      if (!sisa.length) {
        qKini = null;
        baris(ada && q.ids.length ? 'Antrean hari ini sudah selesai ✅' : 'Belum ada kartu untuk diulang. Belajar dulu dari deck, atau cek pilihan deck di kanan atas.');
        bMulai.hidden = true;
        return;
      }
      qKini = q;
      var a = sisa.filter(function(x) { return x[2] === 1; }).length, perDeck = {};
      var br = sisa.filter(function(x) { return x[2] === 2; }).length;
      sisa.forEach(function(x) { var d = cari(x[0]); var n = d ? d.nama : '?'; perDeck[n] = (perDeck[n] || 0) + 1; });
      baris(sisa.length + ' kartu · Again/Hard ' + a + ' · fukushuu ' + (sisa.length - a - br) + ' · baru ' + br);
      baris(Object.keys(perDeck).map(function(n) { return n + ' ' + perDeck[n]; }).join(' · '));
      var nj = sisa.filter(function(x) { return x[3]; }).length;
      if (nj) baris('Termasuk jaga ingatan ' + nj + ' kartu');
      if (hh.bandel) baris('🔩 ' + hh.bandel + ' kartu bandel dalam hutang');
      if (batasBaru(hh.total) < jumlahBaru()) baris('Batas adaptif hari ini ' + batasBaru(hh.total) + ' kata baru.');
      baris('Perkiraan ' + Math.max(1, Math.round(sisa.length * 11 / 60)) + ' menit. Setelah 3 kali salah, kartu istirahat sampai besok.');
      bMulai.hidden = false;
      bMulai.textContent = ada && q.i > 0 ? '▶ Lanjutkan' : '▶ Mulai';
    }
    function isiPanel() {
      renderPilihDeck(panel, segarkan);
      var cat = document.createElement('p');
      cat.textContent = 'Deck yang tidak dicentang dilewati (fukushuu dan kata barunya).';
      panel.appendChild(cat);

      var j = aturJaga(), kotakJ = document.createElement('p');
      var sel = document.createElement('select'), angka = document.createElement('input');
      function opsi(id, teks) {
        var o = document.createElement('option'); o.value = id; o.textContent = teks; sel.appendChild(o);
      }
      opsi('', 'Mati');
      decks.filter(function(d) { return d.folder; }).forEach(function(f) {
        opsi(f.id, '📁 ' + f.nama + ' (semua)');
        decks.filter(function(d) { return !d.folder && d.induk === f.id; }).forEach(function(d) { opsi(d.id, f.nama + ' › ' + d.nama); });
      });
      decks.filter(function(d) { return !d.folder && !d.induk; }).forEach(function(d) { opsi(d.id, d.nama); });
      sel.style.maxWidth = '100%';
      sel.value = j.f;
      angka.type = 'number'; angka.min = 0; angka.value = j.n; angka.style.width = '70px';
      function simpanJaga() {
        simpanJson(localStorage, 'kotoba_jaga', { f: sel.value, n: Math.max(0, parseInt(angka.value, 10) || 0) });
        var q = muatQ();
        if (q && q.tgl === hariKe()) susunUlang(q);
        renderPanelHutang(); segarkan();
      }
      sel.addEventListener('change', simpanJaga);
      angka.addEventListener('change', simpanJaga);
      kotakJ.append('Jaga ingatan: ', sel, ' jatah ', angka, ' kartu/hari (ikut walau tidak dicentang)');
      panel.appendChild(kotakJ);
    }
    bDeck.addEventListener('click', function() {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) isiPanel();
      segarkan();
    });

    kotak.appendChild(kepala);
    kotak.appendChild(wadahInfo);
    kotak.appendChild(panel);
    kotak.appendChild(bMulai);
    kotak.appendChild(bBatal);
    lapis.appendChild(kotak);
    document.body.appendChild(lapis);
    segarkan();
  }

  function renderPanelHutang() {
    var t = hariKe(), q = segarkanQ(), h = hitungHutang();
    var hariIniQ = !!(q && q.tgl === t);
    var total = hariIniQ ? q.ids.length : bangunAntrean().ids.length;
    var sel = hariIniQ ? Math.min(q.i, total) : 0;
    var log = muatJson(localStorage, 'kotoba_log', {})[kunciTgl(new Date())] || { d: 0, n: 0 };
    var lain = Math.max(0, (log.n || 0) - sel);
    el('ringkas').innerHTML = '<span class="angka-besar">🧾 Hutang ' + sel + ' / ' + total + (total && sel >= total ? ' ✅' : '') + '</span>' +
      '<p>Sisa hutang total ' + h.total + (h.bandel ? ' · 🔩 ' + h.bandel + ' bandel' : '') + '</p>' +
      '<div class="jalur-target"><i style="width:' + (total ? Math.min(100, sel / total * 100) : 0) + '%"></i></div>' +
      '<p style="margin-top:8px">Hari ini ' + menit(log.d || 0) + ' · kartu lain (baru/SRS) ' + lain + ' · Rekor streak 🔥 ' + streakRekor + '</p>';
    var tb = tombol(sel > 0 && sel < total ? '▶ Lanjutkan hutang' : '🧾 Mulai hutang', dialogRingkasHutang, 'tbl utama');
    tb.style.cssText = 'margin-top:10px;width:100%';
    el('ringkas').appendChild(tb);
  }

  function ringkasDeck(d) {
    var b = muatBaca(kunci('bank', d.id), []);
    var sr = muatBaca(kunci('srs', d.id), {});
    var t = hariKe(), jatuh = 0;
    if (!Array.isArray(b)) b = [];
    b.forEach(function(x) { var r = sr[kunciItem(x)]; if (r && r.due <= t) jatuh++; });
    return b.length + ' kata' + (jatuh ? ' · ' + jatuh + ' jatuh tempo' : '') + (tamatEnamArah(d) ? ' · 🏆 6 arah' : '');
  }

  function dialogPindah(d) {
    var terlarang = [];
    if (d.folder) {
      (function kumpul(id) {
        terlarang.push(id);
        decks.forEach(function(x) { if (x.induk === id) kumpul(x.id); });
      })(d.id);
    }
    var lapis = document.createElement('div');
    lapis.className = 'dlg-pindah';
    var kotak = document.createElement('div');
    var judul = document.createElement('h4');
    judul.textContent = 'Pindahkan "' + d.nama + '" ke…';
    kotak.appendChild(judul);
    function tutup() { lepaskan(lapis); }
    function pilihan(teks, idTujuan) {
      var b = document.createElement('button');
      b.type = 'button';
      var saatIni = (d.induk || null) === idTujuan;
      b.textContent = teks + (saatIni ? '  ✓' : '');
      if (saatIni) b.className = 'saat-ini';
      b.addEventListener('click', function() {
        tutup();
        if (!saatIni) { d.induk = idTujuan; simpanDecks(); }
      });
      kotak.appendChild(b);
    }
    pilihan('🏠 Beranda (paling atas)', null);
    var adaFolder = false;
    decks.forEach(function(f) {
      if (f.folder && terlarang.indexOf(f.id) === -1) { adaFolder = true; pilihan('📁 ' + jalur(f), f.id); }
    });
    if (!adaFolder) {
      var info = document.createElement('p');
      info.textContent = 'Belum ada folder lain. Buat dulu lewat ⚙ → Buat folder.';
      kotak.appendChild(info);
    }
    var batal = document.createElement('button');
    batal.type = 'button'; batal.textContent = 'Batal';
    batal.addEventListener('click', tutup);
    kotak.appendChild(batal);
    lapis.addEventListener('click', function(e) { if (e.target === lapis) tutup(); });
    lapis.appendChild(kotak);
    document.body.appendChild(lapis);
  }

  // === HAPUS: kumpulkan isi folder & bersihkan data satu deck ===

  function bersihkanDataDeck(d) {
    ['bank', 'salah', 'stat', 'srs', 'jawab', 'cat', 'sesi', 'tamat6'].forEach(function(j) { localStorage.removeItem(kunci(j, d.id)); });
    daftarBandel = daftarBandel.filter(function(x) { return x.d !== d.id; });
    simpanJson(localStorage, 'kotoba_bandel', daftarBandel);
    simpanJson(localStorage, 'kotoba_lewati', deckLibur().filter(function(x) { return x !== d.id; }));
    try {
      var gab = muatJson(localStorage, 'kotoba_gabungan', []);
      if (Array.isArray(gab) && gab.indexOf(d.id) !== -1) simpanJson(localStorage, 'kotoba_gabungan', gab.filter(function(x) { return x !== d.id; }));
    } catch (e) {}
    var qq = muatQ();
    if (qq && Array.isArray(qq.ids)) {
      var sebelum = qq.ids.slice(0, qq.i || 0).filter(function(x) { return x[0] === d.id; }).length;
      qq.ids = qq.ids.filter(function(x) { return x[0] !== d.id; });
      qq.i = Math.max(0, (qq.i || 0) - sebelum);
      simpanJson(localStorage, 'kotoba_antrean', qq);
    }
  }

  // === BAGI DECK: pecah satu deck jadi beberapa deck kecil (mis. per 25 kata) dalam satu folder ===
  function lakukanBagi(d, n) {
    var bankAsal = muatJson(localStorage, kunci('bank', d.id), []);
    var sr = muatJson(localStorage, kunci('srs', d.id), {});
    var ct = muatJson(localStorage, kunci('cat', d.id), {});
    if (!Array.isArray(bankAsal) || !bankAsal.length) return;
    if (!sr || typeof sr !== 'object' || Array.isArray(sr)) sr = {};
    if (!ct || typeof ct !== 'object' || Array.isArray(ct)) ct = {};
    var hitungan = muatJson(localStorage, kunci('jawab', d.id), {});
    var cap = Date.now();
    var folder = { id: 'f' + cap, nama: d.nama + ' · per ' + n, folder: true, induk: d.induk || null };
    var baru = [folder];
    for (var i = 0, k = 0; i < bankAsal.length; i += n, k++) {
      var potong = JSON.parse(JSON.stringify(bankAsal.slice(i, i + n)));
      var id = 'd' + (cap + k + 1);
      var s2 = {}, c2 = {}, j2 = {};
      potong.forEach(function(x) {
        var kk = kunciItem(x);
        if (sr[kk]) s2[kk] = JSON.parse(JSON.stringify(sr[kk]));
        if (ct[kk]) c2[kk] = ct[kk];
        if (hitungan[kk]) j2[kk] = hitungan[kk];
      });
      simpanJson(localStorage, kunci('bank', id), potong);
      simpanJson(localStorage, kunci('srs', id), s2);
      simpanJson(localStorage, kunci('cat', id), c2);
      if (Object.keys(j2).length) simpanJson(localStorage, kunci('jawab', id), j2);
      baru.push({ id: id, nama: d.nama + ' · ' + (i + 1) + '–' + Math.min(i + n, bankAsal.length), induk: folder.id });
    }
    decks.splice.apply(decks, [decks.indexOf(d) + 1, 0].concat(baru));
    simpanDecks();
  }
  function tanyaUkuranBagi(d) {
    var total = (muatJson(localStorage, kunci('bank', d.id), []) || []).length;
    dialogIsi('Bagi "' + d.nama + '"', 'Berapa kata per deck? (deck ini ' + total + ' kata)', '25', function(v) {
      var n = parseInt(v, 10);
      if (!(n >= 1)) return;
      if (n >= total) { dialogTanya('Jumlah per deck harus lebih kecil dari ' + total + ' kata.', 'OK', function() {}); return; }
      var jml = Math.ceil(total / n);
      dialogTanya('Bagi "' + d.nama + '" jadi ' + jml + ' deck (@' + n + ' kata)? Hasilnya masuk ke folder baru "' + d.nama + ' · per ' + n + '". Deck asli tetap ada, progres tiap kata ikut disalin.', 'Bagi', function() { lakukanBagi(d, n); });
    });
  }
  function dialogBagi() {
    var lapis = document.createElement('div');
    lapis.className = 'dlg-pindah';
    var kotak = document.createElement('div');
    var judul = document.createElement('h4');
    judul.textContent = '✂️ Bagi deck…';
    kotak.appendChild(judul);
    function tutup() { lepaskan(lapis); }
    var ada = false;
    decks.forEach(function(d) {
      if (d.folder) return;
      var b = muatJson(localStorage, kunci('bank', d.id), []);
      if (!Array.isArray(b) || b.length < 2) return;
      ada = true;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = jalur(d) + ' · ' + b.length + ' kata';
      btn.addEventListener('click', function() { tutup(); tanyaUkuranBagi(d); });
      kotak.appendChild(btn);
    });
    if (!ada) {
      var info = document.createElement('p');
      info.textContent = 'Belum ada deck yang bisa dibagi.';
      kotak.appendChild(info);
    }
    var batal = document.createElement('button');
    batal.type = 'button'; batal.textContent = 'Batal';
    batal.addEventListener('click', tutup);
    kotak.appendChild(batal);
    lapis.addEventListener('click', function(e) { if (e.target === lapis) tutup(); });
    lapis.appendChild(kotak);
    document.body.appendChild(lapis);
  }
  window.bukaBagiDeck = dialogBagi;

  // === DUPLIKAT DECK / FOLDER (folder ikut menyalin seluruh isinya) ===
  function lakukanDuplikat(x) {
    var dasar = Date.now(), cacah = 0;
    function idBaru(awal) { cacah++; return awal + (dasar + cacah); }
    function salin(asal, indukBaru, nama) {
      var cp = Object.assign({}, asal, { id: idBaru(asal.folder ? 'f' : 'd'), nama: nama, induk: indukBaru });
      delete cp.selesai;
      var daftar = [cp];
      if (asal.folder) {
        decks.filter(function(c) { return c.induk === asal.id; }).forEach(function(c) {
          daftar = daftar.concat(salin(c, cp.id, c.nama));
        });
      } else {
        ['bank', 'salah', 'stat', 'srs', 'jawab', 'cat'].forEach(function(j) {
          var mentah = localStorage.getItem(kunci(j, asal.id));
          if (mentah !== null && mentah !== undefined) simpanStr(localStorage, kunci(j, cp.id), mentah);
        });
      }
      return daftar;
    }
    var hasil = salin(x, x.induk || null, x.nama + ' (salinan)');
    decks.splice.apply(decks, [decks.indexOf(x) + 1, 0].concat(hasil));
    simpanDecks();
  }
  function dialogDuplikat() {
    var lapis = document.createElement('div');
    lapis.className = 'dlg-pindah';
    var kotak = document.createElement('div');
    var judul = document.createElement('h4');
    judul.textContent = '⎘ Duplikat…';
    kotak.appendChild(judul);
    function tutup() { lepaskan(lapis); }
    function hitung(f) {
      var n = 0;
      decks.forEach(function(c) { if (c.induk === f.id) n += c.folder ? hitung(c) : 1; });
      return n;
    }
    function tulis(induk, depth) {
      decks.filter(function(d) { return (d.induk || null) === induk; }).forEach(function(d) {
        var b = document.createElement('button');
        b.type = 'button';
        b.style.marginLeft = (depth * 14) + 'px';
        b.style.width = 'calc(100% - ' + (depth * 14) + 'px)';
        b.textContent = d.folder ? '📁 ' + d.nama + ' (' + hitung(d) + ' deck)' : d.nama;
        b.addEventListener('click', function() {
          tutup();
          dialogTanya('Duplikat ' + (d.folder ? 'folder "' + d.nama + '" beserta seluruh isinya' : 'deck "' + d.nama + '"') + '? Salinannya diberi nama "' + d.nama + ' (salinan)".', 'Duplikat', function() { lakukanDuplikat(d); });
        });
        kotak.appendChild(b);
        if (d.folder) tulis(d.id, depth + 1);
      });
    }
    tulis(null, 0);
    if (!decks.length) {
      var info = document.createElement('p');
      info.textContent = 'Belum ada deck atau folder.';
      kotak.appendChild(info);
    }
    var batal = document.createElement('button');
    batal.type = 'button'; batal.textContent = 'Batal';
    batal.addEventListener('click', tutup);
    kotak.appendChild(batal);
    lapis.addEventListener('click', function(e) { if (e.target === lapis) tutup(); });
    lapis.appendChild(kotak);
    document.body.appendChild(lapis);
  }
  window.bukaDuplikatDeck = dialogDuplikat;

  function simpanDecks() { simpanJson(localStorage, 'kotoba_decks', decks); tampilkanBeranda(); }

  var folderAktif = null;

  var bulanLihat = new Date(); bulanLihat.setDate(1);
  var tglPilih = null, sebulan = false;
  function kunciTgl(t) { return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function menit(detik) { var m = Math.round(detik / 60); return m < 60 ? m + 'm' : Math.floor(m / 60) + 'j ' + (m % 60) + 'm'; }

  function catatBelajar(detik) {
    var log = muatJson(localStorage, 'kotoba_log', {}), k = kunciTgl(new Date());
    var h = log[k] || { d: 0, n: 0, deck: {} };
    if (typeof h.d !== 'number') h.d = 0;
    if (typeof h.n !== 'number') h.n = 0;
    if (!h.deck || typeof h.deck !== 'object') h.deck = {};
    var d = cari(deckAktif), nama = d ? d.nama : ((itemIni && itemIni._deckNama) || 'Deck');
    h.d += Math.min(detik, 60);
    h.n += 1;
    h.deck[nama] = (h.deck[nama] || 0) + 1;
    log[k] = h;
    simpanJson(localStorage, 'kotoba_log', log);
  }

  // Latihan di luar kuis kartu (Konjugasi, Susun Kanji, Tulis Kanji): waktu ikut dihitung,
  // jumlah soalnya disimpan terpisah di h.m supaya hitungan kartu hutang tidak ikut naik.
  var segarkanLogTunda = 0;
  function catatModul(nama, detik, maks) {
    var dt = Number(detik);
    if (!isFinite(dt) || dt < 0) dt = 0;
    var log = muatJson(localStorage, 'kotoba_log', {}), k = kunciTgl(new Date());
    var h = log[k] || { d: 0, n: 0, deck: {} };
    if (typeof h.d !== 'number') h.d = 0;
    if (typeof h.n !== 'number') h.n = 0;
    if (!h.deck || typeof h.deck !== 'object') h.deck = {};
    if (!h.m || typeof h.m !== 'object' || Array.isArray(h.m)) h.m = {};
    h.d += Math.min(dt, maks || 60);
    h.m[nama] = (h.m[nama] || 0) + 1;
    log[k] = h;
    simpanJson(localStorage, 'kotoba_log', log);
    clearTimeout(segarkanLogTunda);
    segarkanLogTunda = setTimeout(function() {
      try { renderKalender(); renderPanelHutang(); } catch (e) {}
    }, 400);
  }
  window.catatModul = catatModul;

  function renderKalender() {
    var wadah = el('kalender');
    var log = muatJson(localStorage, 'kotoba_log', {});
    var semua = Object.keys(log);
    var t = new Date(), beruntun = 0;
    if (!log[kunciTgl(t)]) t.setDate(t.getDate() - 1);
    while (log[kunciTgl(t)]) { beruntun++; t.setDate(t.getDate() - 1); }
    var total = semua.reduce(function(a, k) { return a + log[k].d; }, 0);

    var ujian = localStorage.getItem('kotoba_tgl_jlpt'), namaTarget = (localStorage.getItem('kotoba_nama_target') || '').slice(0, 30), teksUjian = 'Atur tanggal target';
    var namaAman = namaTarget.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    if (ujian) {
      var sisa = Math.round((new Date(ujian + 'T00:00') - new Date(kunciTgl(new Date()) + 'T00:00')) / 86400000);
      if (sisa >= 0) teksUjian = 'H-' + sisa + (namaAman ? ' ' + namaAman : ' target');
    }

    if (!sebulan) { bulanLihat = new Date(); bulanLihat.setDate(1); }
    var th = bulanLihat.getFullYear(), bl = bulanLihat.getMonth();
    var html = '<div class="chip chip4"><span>🔥 ' + beruntun + ' hari konsisten</span><span>🗓 ' + semua.length +
      ' hari belajar</span><span>⏱ total ' + menit(total) + '</span><button id="btn-jlpt" class="garis">📅 ' + teksUjian + '</button></div>' +
      '<div class="bulan"><button data-geser="-1">‹</button><span>' +
      bulanLihat.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) +
      '</span><button data-geser="1">›</button></div><div class="kisi">';
    ['Min','Sen','Sel','Rab','Kam','Jum','Sab'].forEach(function(n) { html += '<span>' + n + '</span>'; });
    for (var i = 0; i < new Date(th, bl, 1).getDay(); i++) html += '<span></span>';
    var akhir = new Date(th, bl + 1, 0).getDate();
    for (var tgl = 1; tgl <= akhir; tgl++) {
      var k = kunciTgl(new Date(th, bl, tgl)), h = log[k];
      var level = !h ? 0 : h.d < 1200 ? 1 : h.d < 2400 ? 2 : h.d < 3600 ? 3 : 4;
      html += '<button class="hari l' + level + (k === kunciTgl(new Date()) ? ' kini' : '') + '" data-tgl="' + k + '">' +
        tgl + (h ? '<small>✓' + menit(h.d) + '</small>' : '') + '</button>';
    }
    wadah.innerHTML = html + '</div><div class="legenda"><span>Kurang</span><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>Rajin</span></div><p id="detail-hari"></p><button id="btn-sebulan" class="garis">' +
      (sebulan ? 'Tampilkan minggu ini' : 'Lihat sebulan') + '</button>';
    if (!sebulan) {
      var baris = Math.floor((new Date(th, bl, 1).getDay() + new Date().getDate() - 1) / 7);
      Array.from(wadah.querySelector('.kisi').children).slice(7).forEach(function(c, i) {
        if (Math.floor(i / 7) !== baris) c.style.display = 'none';
      });
      wadah.querySelectorAll('[data-geser]').forEach(function(x) { x.style.visibility = 'hidden'; });
    }
    el('btn-sebulan').onclick = function() { sebulan = !sebulan; renderKalender(); };

    if (tglPilih) {
      var p = log[tglPilih];
      var dn = p && p.deck ? Object.keys(p.deck).map(function(n) { return n + ' ' + p.deck[n]; }) : [];
      var mm = p && p.m ? Object.keys(p.m).map(function(n) { return n + ' ' + p.m[n]; }) : [];
      el('detail-hari').textContent = tglPilih.split('-').reverse().join('/') + ': ' + (p
        ? p.n + ' kartu, ' + menit(p.d) + (dn.length ? ' (' + dn.join(', ') + ')' : '') + (mm.length ? ' · Latihan: ' + mm.join(', ') : '')
        : 'belum ada latihan.');
    }
    wadah.querySelectorAll('[data-geser]').forEach(function(b) {
      b.onclick = function() { bulanLihat.setMonth(bulanLihat.getMonth() + Number(b.dataset.geser)); renderKalender(); };
    });
    wadah.querySelectorAll('[data-tgl]').forEach(function(b) {
      b.onclick = function() { tglPilih = b.dataset.tgl; renderKalender(); };
    });
    el('btn-jlpt').onclick = function() {
      dialogIsi('Tanggal target', 'Format TAHUN-BULAN-TANGGAL, mis. 2027-07-04. Kosongkan untuk menghapus.', ujian || '', function(v) {
        var vv = v.trim(), dtv = new Date(vv + 'T00:00');
        if (vv === '') { localStorage.removeItem('kotoba_tgl_jlpt'); localStorage.removeItem('kotoba_nama_target'); renderKalender(); }
        else if (/^\d{4}-\d{2}-\d{2}$/.test(vv) && !isNaN(dtv) && kunciTgl(dtv) === vv) {
          simpanStr(localStorage, 'kotoba_tgl_jlpt', vv);
          renderKalender();
          dialogIsi('Nama target', 'Mis. JLPT N5, Ujian, Tes kerja. Boleh dikosongkan.', namaTarget, function(nm) {
            if (nm.trim()) simpanStr(localStorage, 'kotoba_nama_target', nm.trim().slice(0, 30)); else localStorage.removeItem('kotoba_nama_target');
            renderKalender();
          });
        }
        else { dialogAlert('Tanggalnya belum sesuai. Contoh: 2027-07-04'); renderKalender(); }
      });
    };
  }

  var daftarWarna = [
    ['Amber', '#f59e0b', '#fde68a', '245,158,11'],
    ['Biru', '#60a5fa', '#bfdbfe', '96,165,250'],
    ['Hijau', '#34d399', '#a7f3d0', '52,211,153'],
    ['Pink', '#f472b6', '#fbcfe8', '244,114,182'],
    ['Ungu', '#a78bfa', '#ddd6fe', '167,139,250']
  ];
  var warnaTerang = {
    Amber: ['#b45309', '#78350f', '180,83,9'],
    Biru: ['#2d5aa0', '#1e3a6e', '45,90,160'],
    Hijau: ['#1e7a5a', '#13533d', '30,122,90'],
    Pink: ['#b03a68', '#7d2448', '176,58,104'],
    Ungu: ['#5e43a3', '#422c7a', '94,67,163']
  };
  var daftarTema = [['gelap', 'Gelap', '#141210'], ['amoled', 'AMOLED', '#000000'], ['navy', 'Navy', '#0b0a2a'], ['terang', 'Terang', '#e8e2d9']];
  function pakaiTema() {
    var id = localStorage.getItem('kotoba_tema');
    var t = daftarTema.find(function(x) { return x[0] === id; }) || daftarTema[0];
    document.documentElement.setAttribute('data-tema', t[0]);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = t[2];
    if (window.perbaruiManifes) window.perbaruiManifes(t[2]);
    el('pilih-tema').textContent = '';
    daftarTema.forEach(function(x) {
      var b = tombol(x[1], function() { simpanStr(localStorage, 'kotoba_tema', x[0]); pakaiWarna(); }, x === t ? 'aktif' : '');
      b.style.background = x[2];
      b.style.color = x[0] === 'terang' ? '#2b2623' : '#f5f5f4';
      b.setAttribute('aria-pressed', x === t);
      el('pilih-tema').appendChild(b);
    });
  }
  function pakaiWarna() {
    pakaiTema();
    var terang = document.documentElement.getAttribute('data-tema') === 'terang';
    var pilihan = localStorage.getItem('kotoba_warna') || 'Amber';
    var w = daftarWarna.find(function(x) { return x[0] === pilihan; }) || daftarWarna[0];
    var aktif = terang && warnaTerang[w[0]] ? warnaTerang[w[0]] : [w[1], w[2], w[3]];
    var akar = document.documentElement.style;
    akar.setProperty('--a', aktif[0]); akar.setProperty('--a2', aktif[1]); akar.setProperty('--rgb', aktif[2]);
    el('pilih-warna').innerHTML = '';
    daftarWarna.forEach(function(x) {
      var b = tombol('', function() { simpanStr(localStorage, 'kotoba_warna', x[0]); pakaiWarna(); }, x === w ? 'aktif' : '');
      b.style.background = terang && warnaTerang[x[0]] ? warnaTerang[x[0]][0] : x[1];
      b.setAttribute('aria-label', x[0]);
      el('pilih-warna').appendChild(b);
    });
    el('pilih-tingkat').value = localStorage.getItem('kotoba_tingkat') || 'sulit';
  }

  function mulaiGeser(e, baris) {
    e.preventDefault();
    var daftar = el('daftar-deck');
    baris.classList.add('diseret');
    function gerak(ev) {
      var lain = Array.from(daftar.children).filter(function(x) { return x !== baris; });
      var sesudah = lain.find(function(x) {
        var k = x.getBoundingClientRect();
        return ev.clientY < k.top + k.height / 2;
      });
      if (sesudah) { if (baris.nextElementSibling !== sesudah) daftar.insertBefore(baris, sesudah); }
      else if (daftar.lastElementChild !== baris) daftar.appendChild(baris);
      if (ev.clientY < 80) window.scrollBy(0, -12);
      else if (ev.clientY > window.innerHeight - 80) window.scrollBy(0, 12);
    }
    function selesai() {
      document.removeEventListener('pointermove', gerak);
      document.removeEventListener('pointerup', selesai);
      document.removeEventListener('pointercancel', selesai);
      var urut = Array.from(daftar.children).map(function(x) { return cari(x.dataset.id); });
      var i = 0;
      decks = decks.map(function(d) { return urut.indexOf(d) === -1 ? d : urut[i++]; });
      simpanDecks();
    }
    document.addEventListener('pointermove', gerak);
    document.addEventListener('pointerup', selesai);
    document.addEventListener('pointercancel', selesai);
  }

  const kalimat = Kihongo.kalimat({ el, cari, muatJson, kunciItem, tampilToast, ucap, simpanStr, henti, muatBaca, kunci, simpanJson, kocokArray, wadahLanjut, acakDari, localStorage, daftarDeck:()=>decks });
  Kihongo.latihan({ catatJawabanKartu, adalahBandel, toggleBandel, renderWadahBandelBeranda, simpanJson, muatJson, el, kocokArray, kalimat, muatBaca, kunci, cari, kunciItem, acakDari, semuaArah, arahBerlaku, kunciTgl, localStorage, daftarDeck:()=>decks });
  var pratinjauAktif = null; // { tipe: 'deck', deck: d } atau { tipe: 'bandel' }
  var filterPratinjauAktif = 'semua';

  function renderWadahBandelBeranda() {
    var w = el('wadah-bandel-beranda');
    if (!w) return;
    var list = kumpulkanKartuBandel();
    w.innerHTML =
      '<div><b>🔩 Kartu Bandel</b><small>' +
      (list.length ? list.length + ' kata ditandai' : 'Belum ada kata') +
      '</small></div>' +
      '<span class="badge-bank">' + list.length + ' kata</span>';
    w.onclick = function() {
      bukaPratinjauBandel();
    };
  }

  function renderDaftarPratinjau() {
    var wadah = el('daftar-baca-kartu');
    wadah.innerHTML = '';
    var kataCari = normalisasiTeks(el('input-cari-pratinjau').value || '');
    var kanaCari = romajiKeKana(kataCari);
    var items = [];

    if (pratinjauAktif.tipe === 'bandel') {
      kumpulkanKartuKumpulan().forEach(function(ent) {
        var srDeck = muatBaca(kunci('srs', ent.deckId), {});
        var r = srDeck[kunciItem(ent.item)];
        items.push({
          deckId: ent.deckId,
          deckNama: ent.deckNama,
          item: ent.item,
          srsInfo: r
        });
      });
    } else {
      var d = pratinjauAktif.deck;
      var b = muatBaca(kunci('bank', d.id), []);
      var sr = muatBaca(kunci('srs', d.id), {});
      if (!Array.isArray(b)) b = [];
      b.forEach(function(it) {
        items.push({
          deckId: d.id,
          deckNama: d.nama,
          item: it,
          srsInfo: sr[kunciItem(it)]
        });
      });
    }

    var sBandelP = {};
    daftarBandel.forEach(function(x) { sBandelP[idBandel(x.d, x.k)] = 1; });
    var tersaring = items.filter(function(ent) {
      var kk = kunciItem(ent.item);
      var r = ent.srsInfo;
      if (filterPratinjauAktif === 'bandel' && !sBandelP[idBandel(ent.deckId, kk)]) return false;
      if (filterPratinjauAktif === 'jatuh' && !(r && r.due <= hariKe())) return false;
      if (filterPratinjauAktif === 'hutang' && !(r && r.h)) return false;
      if (filterPratinjauAktif === 'baru' && r) return false;
      if (kataCari) {
        var gab = normalisasiTeks(ent.item.kanji + ' ' + ent.item.reading + ' ' + ent.item.meaning + ' ' + ent.deckNama);
        if (gab.indexOf(kataCari) === -1 && !(kanaCari && kanaHay(ent.item).indexOf(kanaCari) > -1)) return false;
      }
      return true;
    });

    el('badge-jumlah-pratinjau').textContent = tersaring.length + (tersaring.length !== items.length ? ' / ' + items.length : '') + ' kata' + (pratinjauAktif && pratinjauAktif.tipe === 'deck' && tamatEnamArah(pratinjauAktif.deck) ? ' · 🏆 6 arah' : '');
    el('btn-mulai-kuis-deck').disabled = items.length === 0;
    el('btn-mulai-kuis-deck').style.opacity = items.length === 0 ? '0.45' : '1';

    if (pratinjauAktif && pratinjauAktif.tipe === 'deck') {
      var namaF = { jatuh: 'Jatuh tempo', hutang: 'Hutang', baru: 'Baru' }[filterPratinjauAktif];
      var tbK = el('btn-mulai-kuis-deck'), svK = sesiTersimpan(pratinjauAktif.deck);
      kartuTersaring = namaF ? tersaring : [];
      tbK.textContent = namaF ? '▶ Kuis ' + namaF + ' · ' + tersaring.length
        : (svK ? '▶ Lanjutkan Kuis · ' + svK.s + '/' + (svK.s + svK.q.length) : '▶ Mulai Kuis');
      var kosong = namaF ? !tersaring.length : !items.length;
      tbK.disabled = kosong;
      tbK.style.opacity = kosong ? '0.45' : '1';
    }

    if (!tersaring.length) {
      var p = document.createElement('div');
      p.className = 'ringkas';
      p.style.color = 'var(--redup)';
      p.textContent = items.length === 0
        ? (pratinjauAktif.tipe === 'bandel'
          ? 'Belum ada kartu bandel. Tandai kartu dengan tombol 🔩 di halaman rekap 10 kartu atau di daftar deck.'
          : 'Deck ini masih kosong. Ketuk "+ Kelola" di kanan atas untuk menambah kosakata.')
        : 'Tidak ada kosakata yang cocok dengan pencarian/filter.';
      wadah.appendChild(p);
      return;
    }

    var hitunganDeck = new Map();
    renderBertahap(wadah, tersaring, function(ent) {
      var it = ent.item;
      var kk = kunciItem(it);
      var aktifBandel = !!sBandelP[idBandel(ent.deckId, kk)];
      var kartu = document.createElement('div');
      kartu.className = 'kartu-baca';

      var kolKanji = document.createElement('div');
      var teksK = it.kanji || it.reading || '';
      var lenK = Array.from(teksK).length;
      kolKanji.className = 'kolom-kanji' + (lenK >= 7 ? ' sangat-panjang' : (lenK >= 5 ? ' panjang' : ''));
      kolKanji.lang = 'ja';
      kolKanji.textContent = teksK;
      if (!hitunganDeck.has(ent.deckId)) {
        hitunganDeck.set(ent.deckId, muatBaca(kunci('jawab', ent.deckId), {}));
      }
      var jumlah = hitunganDeck.get(ent.deckId)[kk];
      if (jumlah > 0) {
        var angka = document.createElement('small');
        angka.className = 'jumlah-jawaban';
        angka.lang = 'id';
        angka.textContent = jumlah + '×';
        angka.title = 'Dijawab ' + jumlah + ' kali';
        angka.setAttribute('aria-label', angka.title);
        kolKanji.appendChild(angka);
      }

      var kolKanan = document.createElement('div');
      kolKanan.className = 'kolom-kanan-baca';

      var elHira = document.createElement('div');
      elHira.className = 'teks-hiragana-baca';
      elHira.lang = 'ja';
      elHira.textContent = it.reading || '-';

      var elArti = document.createElement('div');
      elArti.className = 'teks-arti-baca';
      elArti.textContent = it.meaning || '-';

      kolKanan.appendChild(elHira);
      kolKanan.appendChild(elArti);

      var meta = document.createElement('div');
      meta.className = 'meta-baca';
      if (pratinjauAktif.tipe === 'bandel') {
        var tagDeck = document.createElement('span');
        tagDeck.className = 'tag-mini-baca';
        tagDeck.textContent = '📚 ' + ent.deckNama;
        meta.appendChild(tagDeck);
      }
      if (ent.srsInfo && ent.srsInfo.h) {
        var tagHutang = document.createElement('span');
        tagHutang.className = 'tag-mini-baca hutang';
        tagHutang.textContent = '🧾 Hutang · ' + (ent.srsInfo.hs || 0) + '/' + (ent.srsInfo.tg || 2) + ' hari';
        meta.appendChild(tagHutang);
      }
      var srsTag = document.createElement('span');
      var srInfo = ent.srsInfo;
      var hariIni = hariKe();
      if (!srInfo) {
        srsTag.className = 'tag-mini-baca';
        srsTag.textContent = 'Baru';
        meta.appendChild(srsTag);
      } else if (srInfo.due <= hariIni) {
        srsTag.className = 'tag-mini-baca srs-jatuh';
        srsTag.textContent = 'Jatuh tempo';
        meta.appendChild(srsTag);
      } else if (srInfo.i > 0) {
        srsTag.className = 'tag-mini-baca srs-ok';
        srsTag.textContent = 'Jadwal ' + labelIntervalSrs(srInfo.due - hariIni) + ' lagi';
        meta.appendChild(srsTag);
      }
      if (srInfo && (srInfo.lap || 0) >= 2) {
        var tagLap = document.createElement('span');
        tagLap.className = 'tag-mini-baca srs-relearn';
        tagLap.textContent = srInfo.lap + '× lupa';
        meta.appendChild(tagLap);
      }
      if (meta.children.length) kolKanan.appendChild(meta);

      var btnBaut = document.createElement('button');
      btnBaut.type = 'button';
      btnBaut.className = 'btn-baut-kartu' + (aktifBandel ? ' aktif' : '');
      btnBaut.textContent = '🔩';
      btnBaut.title = aktifBandel ? 'Keluarkan dari Kartu Bandel' : 'Masukkan ke Kartu Bandel';
      btnBaut.addEventListener('click', function() {
        var statusBaru = toggleBandel(ent.deckId, it);
        btnBaut.classList.toggle('aktif', statusBaru);
        tampilToast(statusBaru ? '🔩 Masuk ke Kartu Bandel' : 'Dihapus dari Kartu Bandel', 1600);
        if (pratinjauAktif.tipe === 'bandel') renderDaftarPratinjau();
      });

      kartu.appendChild(kolKanji);
      kartu.appendChild(kolKanan);
      kartu.appendChild(btnBaut);
      return kartu;
    });
  }

  function bukaPratinjauDeck(d, dariPop) {
    kalimat.deck(d);
    pulihkanModeFilter();
    var kj=document.getElementById('btn-konj-deck'); if(kj){kj.dataset.deck=d.id;kj.hidden=/bunpou|bunpo|文法/i.test(d.nama);}
    var kd=document.getElementById('btn-kanji-deck'); if(kd){kd.dataset.deck=d.id;kd.hidden=/bunpou|bunpo|文法/i.test(d.nama);}
    sesiId++;
    deckAktif = d.id;
    modeHutang = null;
    modeBandel = false;
    pratinjauAktif = { tipe: 'deck', deck: d };
    filterPratinjauAktif = 'semua';
    el('input-cari-pratinjau').value = '';
    el('filter-pratinjau').querySelectorAll('.chip-filter').forEach(function(c) {
      c.classList.toggle('aktif', c.dataset.filter === 'semua');
    });
    el('beranda').style.display = 'none';
    bar.style.display = wadahKuis.style.display = kotakRekap.style.display = 'none';
    el('pratinjau-deck').style.display = 'flex';
    el('judul-pratinjau-deck').textContent = d.nama;
    el('btn-kelola-dari-pratinjau').style.display = '';
    el('btn-pindah-deck').style.display = '';
    var svP = sesiTersimpan(d);
    el('btn-mulai-kuis-deck').textContent = svP ? '▶ Lanjutkan Kuis · ' + svP.s + '/' + (svP.s + svP.q.length) : '▶ Mulai Kuis';
    if (!dariPop) dorongRiwayat('pratinjau_deck', { id: d.id });
    renderDaftarPratinjau();
  }

  function bukaPratinjauBandel(dariPop) {
    kalimat.deck(null);
    if (deckFilter) { var asalF = deckFilter; deckFilter = null; bukaPratinjauDeck(asalF, dariPop); return; }
    var kj=document.getElementById('btn-konj-deck'); if(kj){kj.dataset.deck='_gabung';kj.hidden=!gabunganAktif;}
    var kd=document.getElementById('btn-kanji-deck'); if(kd){kd.dataset.deck='_gabung';kd.hidden=!gabunganAktif;}
    sesiId++;
    deckAktif = '_bandel';
    modeHutang = null;
    modeBandel = true;
    pratinjauAktif = { tipe: 'bandel' };
    filterPratinjauAktif = 'semua';
    el('input-cari-pratinjau').value = '';
    el('filter-pratinjau').querySelectorAll('.chip-filter').forEach(function(c) {
      c.classList.toggle('aktif', c.dataset.filter === 'semua');
    });
    el('beranda').style.display = 'none';
    bar.style.display = wadahKuis.style.display = kotakRekap.style.display = 'none';
    el('pratinjau-deck').style.display = 'flex';
    el('judul-pratinjau-deck').textContent = judulKumpulan();
    el('btn-kelola-dari-pratinjau').style.display = 'none';
    el('btn-pindah-deck').style.display = 'none';
    el('btn-mulai-kuis-deck').textContent = gabunganAktif ? '▶ Mulai Kuis' : '▶ Latihan Kartu Bandel';
    if (!dariPop) dorongRiwayat('pratinjau_bandel');
    renderDaftarPratinjau();
  }

  var kartuTersaring = [];
  function mulaiLatihanBandel(daftar) {
    deckFilter = null;
    var list = Array.isArray(daftar) ? daftar : kumpulkanKartuKumpulan();
    if (!list.length) { tampilToast(gabunganAktif ? 'Deck gabungan masih kosong.' : 'Belum ada kartu bandel.'); return; }
    modeHutang = null;
    modeBandel = true;
    konteks = {};
    sesiId++;
    totalTerjawab = streakJalan = streakTerbaikBlok = 0;
    riwayat10 = []; itemIni = null; kunciKartuTerakhir = '';
    sessionStorage.clear();
    deckAktif = '_bandel';
    bank = list.map(function(ent) {
      var salin = Object.assign({}, ent.item);
      salin._deckId = ent.deckId;
      salin._deckNama = ent.deckNama;
      return salin;
    });
    srs = {};
    daftarSeringSalah = [];
    statistikArah = {};
    catatan = {};
    el('pratinjau-deck').style.display = 'none';
    el('beranda').style.display = 'none';
    bar.style.display = 'flex';
    el('nama-deck').textContent = judulKumpulan();
    el('btn-buka-kelola').style.display = 'none';
    btnModeArah.style.display = '';
    perbaruiBadgeBank();
    dorongRiwayat('kuis_bandel');
    muatKartuBaru();
  }

  function tampilkanBeranda(dariPop) {
    pulihkanModeFilter();
    deckFilter = null;
    gabunganAktif = null;
    deckAktif = null;
    modeHutang = null;
    modeBandel = false;
    pratinjauAktif = null;
    sesiId++;
    if (folderAnim !== undefined && folderAnim !== folderAktif) {
      gerakkan(el('daftar-deck'), kedalamanFolder(folderAktif) >= kedalamanFolder(folderAnim) ? 1 : -1);
    }
    folderAnim = folderAktif;
    bar.style.display = wadahKuis.style.display = kotakRekap.style.display = el('pratinjau-deck').style.display = 'none';
    el('beranda').style.display = 'flex';
    pakaiWarna();
    renderPanelHutang();
    renderWadahBandelBeranda();
    el('daftar-deck').innerHTML = '';
    renderKalender();
    var tb = parseInt(localStorage.getItem('kotoba_backup_terakhir') || '0', 10) || 0;
    var pernahBelajar = Object.keys(muatJson(localStorage, 'kotoba_log', {})).length > 0;
    var hariBackup = tb ? Math.floor((Date.now() - tb) / 86400000) : 0;
    if (pernahBelajar && (!tb || hariBackup >= 7)) {
      el('btn-ingat').hidden = false;
      el('btn-ingat').textContent = tb
        ? '💾 Terakhir backup ' + hariBackup + ' hari lalu. Ketuk untuk backup sekarang.'
        : '💾 Belum pernah backup. Ketuk untuk backup sekarang.';
    } else {
      el('btn-ingat').hidden = true;
    }
    var sini = cari(folderAktif);
    if (!sini) folderAktif = null;
    el('btn-naik').hidden = !sini;
    if (sini) el('btn-naik').textContent = '‹ ' + jalur(sini);
    decks.filter(function(d) { return (d.induk || null) === folderAktif; })
      .forEach(function(d) {
        var baris = document.createElement('div');
        baris.className = 'kartu-deck';
        if (d.selesai && !d.folder) baris.classList.add('selesai');
        var buka = tombol((d.folder ? '📁 ' : '') + d.nama, function() {
          if (d.folder) { folderAktif = d.id; dorongRiwayat('folder', { id: d.id }); tampilkanBeranda(true); } else bukaPratinjauDeck(d);
        }, 'buka');
        var info = document.createElement('small');
        info.textContent = d.folder
          ? decks.filter(function(x) { return x.induk === d.id; }).length + ' item'
          : ringkasDeck(d);
        buka.appendChild(info);
        baris.dataset.id = d.id;
        var geser = tombol('≡', function() {}, 'geser');
        geser.setAttribute('aria-label', 'Geser untuk mengubah urutan');
        geser.addEventListener('pointerdown', function(e) { mulaiGeser(e, baris); });
        baris.appendChild(geser);
        baris.appendChild(buka);
        var ubah = tombol('✎', function() {
          dialogIsi('Nama baru', '', d.nama, function(v) {
            var nama = v.trim();
            if (nama) { d.nama = nama; simpanDecks(); }
          });
        }, 'opsi');
        var hapus = tombol('🗑', function() {
          var tanya;
          if (d.folder) {
            var isi = turunanDeck(d);
            var nDeck = isi.filter(function(x) { return !x.folder; }).length;
            var nFolder = isi.length - nDeck;
            var nKata = 0;
            isi.forEach(function(x) { if (!x.folder) { var bk = muatJson(localStorage, kunci('bank', x.id), []); if (Array.isArray(bk)) nKata += bk.length; } });
            tanya = isi.length
              ? 'Hapus folder "' + d.nama + '" beserta isinya (' + nDeck + ' deck' + (nFolder ? ', ' + nFolder + ' folder' : '') + ', ' + nKata + ' kata)? Tidak bisa dikembalikan.'
              : 'Hapus folder kosong "' + d.nama + '"?';
          } else {
            tanya = 'Hapus deck "' + d.nama + '" beserta semua kosakatanya?';
          }
          dialogTanya(tanya, 'Hapus', function() {
            var target = [d].concat(d.folder ? turunanDeck(d) : []);
            target.forEach(function(x) { if (!x.folder) bersihkanDataDeck(x); });
            decks = decks.filter(function(x) { return target.indexOf(x) === -1; });
            simpanDecks();
          });
        }, 'opsi');
        var pindah = tombol('📂', function() { dialogPindah(d); }, 'opsi');
        pindah.setAttribute('aria-label', 'Pindahkan ke folder');
        if (!d.folder) {
          var tandai = tombol(d.selesai ? 'Batal' : 'Selesai', function() {
            if (d.selesai) delete d.selesai; else d.selesai = true;
            simpanDecks();
          }, 'opsi');
          tandai.setAttribute('aria-label', d.selesai ? 'Batalkan tanda sudah dipelajari' : 'Tandai sudah dipelajari');
          baris.appendChild(tandai);
        }
        baris.appendChild(ubah);
        baris.appendChild(pindah);
        baris.appendChild(hapus);
        baris.appendChild(tombol('⋮', function() { baris.classList.toggle('buka-opsi'); }));
        el('daftar-deck').appendChild(baris);
      });
  }

  function bukaDeck(d) {
    deckAktif = d.id;
    bank = muatJson(localStorage, kunci('bank'), []);
    daftarSeringSalah = muatJson(localStorage, kunci('salah'), []);
    statistikArah = muatJson(localStorage, kunci('stat'), {});
    srs = muatJson(localStorage, kunci('srs'), {});
    if (!srs || typeof srs !== 'object' || Array.isArray(srs)) srs = {};
    sesiId++;
    catatan = muatJson(localStorage, kunci('cat'), {});
    modeHutang = null;
    modeBandel = false;
    pratinjauAktif = null;
    el('btn-buka-kelola').style.display = '';
    btnModeArah.style.display = '';
    keluarModeEdit();
    totalTerjawab = streakJalan = streakTerbaikBlok = 0;
    riwayat10 = []; itemIni = null; kunciKartuTerakhir = '';
    sessionStorage.clear();
    el('beranda').style.display = 'none';
    el('pratinjau-deck').style.display = 'none';
    bar.style.display = 'flex';
    el('nama-deck').textContent = d.nama;
    perbaruiBadgeBank();
    dorongRiwayat('kuis_deck', { id: d.id });
    antreanTarget = []; targetTotal = 0; targetSelesai = 0; masukHutangSesi = 0; salahTargetSesi = 0;
    var sv = bank.length ? sesiTersimpan(d) : null;
    if (sv) {
      var sidS = sesiId, totS = sv.s + sv.q.length;
      dialogInfo('Lanjutkan kuis?', [
        'Target ' + (sv.a ? sv.a.length : 6) + ' arah: ' + sv.s + ' / ' + totS + ' soal sudah benar (' + Math.round(sv.s / totS * 100) + '%).',
        sv.t ? 'Terakhir dikerjakan: ' + new Date(sv.t).toLocaleDateString('id-ID') : 'Progres sebelumnya masih tersimpan.'
      ], [
        ['Lanjutkan', function() { if (sidS !== sesiId) return; pulihkanSesiTarget(sv); muatKartuBaru(); }],
        ['Mulai baru', function() { if (sidS !== sesiId) return; hapusSesiTarget(d.id); muatKartuBaru(); }]
      ]);
      return;
    }
    if (bank.length) muatKartuBaru();
    else { renderDaftarBankModal(); tampilModalKelola(); }
  }

  el('btn-hapus-semua').addEventListener('click', function() {
    if (!bank.length) return;
    dialogTanya('Hapus semua ' + bank.length + ' kosakata di deck ini?', 'Hapus semua', function() {
    bank = []; daftarSeringSalah = []; riwayat10 = []; itemIni = null;
    simpanJson(localStorage, kunci('bank'), bank);
    simpanJson(localStorage, kunci('salah'), daftarSeringSalah);
    srs = {};
    simpanJson(localStorage, kunci('srs'), srs);
    sessionStorage.clear();
    perbaruiBadgeBank();
    renderDaftarBankModal();
    });
  });

  el('btn-beranda').addEventListener('click', function() {
    var stK = history.state && history.state.k;
    if (stK === 'kuis_deck' || stK === 'kuis_bandel' || stK === 'kuis_hutang') {
      history.back();
      return;
    }
    if (modeBandel) { bukaPratinjauBandel(); return; }
    if (!modeHutang && deckAktif && cari(deckAktif)) { bukaPratinjauDeck(cari(deckAktif)); return; }
    tampilkanBeranda();
  });
  el('btn-deck-baru').addEventListener('click', function() {
    dialogIsi('Deck baru', 'Mis. N5 Bab 1', '', function(v) {
      var nama = v.trim();
      if (nama) { decks.push({ id: 'd' + Date.now(), nama: nama, induk: folderAktif }); simpanDecks(); }
    });
  });
  el('btn-folder-baru').addEventListener('click', function() {
    dialogIsi('Folder baru', 'Mis. N3', '', function(v) {
      var nama = v.trim();
      if (nama) { decks.push({ id: 'f' + Date.now(), nama: nama, folder: true, induk: folderAktif }); simpanDecks(); }
    });
  });
  el('btn-naik').addEventListener('click', function() {
    if (history.state && history.state.k === 'folder') {
      history.back();
      return;
    }
    var f = cari(folderAktif);
    folderAktif = f ? f.induk || null : null;
    tampilkanBeranda();
  });
  el('btn-atur').addEventListener('click', function() { el('panel-atur').hidden = !el('panel-atur').hidden; perbaruiInfoSimpan(); });

  // === PENYIMPANAN PERMANEN: minta browser agar tidak menghapus data saat memori penuh ===
  function perbaruiInfoSimpan() {
    var p = el('info-simpan');
    try {
      if (!p || !navigator.storage || !navigator.storage.persisted) return;
      var perm = false;
      navigator.storage.persisted().then(function(v) {
        perm = !!v;
        return navigator.storage.estimate ? navigator.storage.estimate() : null;
      }).then(function(e) {
        var pakai = e && e.usage ? ' · terpakai ' + (e.usage >= 1048576 ? (e.usage / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(e.usage / 1024)) + ' KB') : '';
        p.textContent = perm
          ? '💾 Penyimpanan permanen aktif' + pakai
          : '💾 Penyimpanan belum dijamin permanen: browser bisa menghapusnya saat memori penuh. Pasang aplikasi ke layar utama dan rutin backup' + pakai + '.';
        p.hidden = false;
      }).catch(function() {});
    } catch (e) {}
  }
  function mintaPenyimpananTetap() {
    try {
      if (!navigator.storage || !navigator.storage.persist) return;
      navigator.storage.persisted().then(function(sudah) {
        return sudah ? true : navigator.storage.persist();
      }).then(perbaruiInfoSimpan).catch(function() {});
    } catch (e) {}
  }
  mintaPenyimpananTetap();
  document.addEventListener('pointerdown', function ulangi() {
    document.removeEventListener('pointerdown', ulangi);
    mintaPenyimpananTetap(); // dicoba lagi setelah ada interaksi (sebagian browser mensyaratkannya)
  }, { once: true });
  el('pilih-tingkat').addEventListener('change', function() { simpanStr(localStorage, 'kotoba_tingkat', this.value); });

  el('pilih-batas').value = String(batasHutang());
  function bangunUlang() {
    var q = muatQ();
    if (q && q.tgl === hariKe()) susunUlang(q);
    tampilkanBeranda();
  }
  el('pilih-batas').addEventListener('change', function() {
    var v = parseInt(this.value, 10);
    if (isNaN(v) || v < 0) v = 0;
    this.value = String(v);
    simpanStr(localStorage, 'kotoba_batas', String(v));
    bangunUlang();
  });
  el('pilih-baru').value = String(jumlahBaru());
  el('adaptif').checked = localStorage.getItem('kotoba_adaptif') !== '0';
  el('adaptif').addEventListener('change', function() {
    simpanStr(localStorage, 'kotoba_adaptif', this.checked ? '1' : '0');
    bangunUlang();
  });
  el('pilih-baru').addEventListener('change', function() {
    var v = parseInt(this.value, 10);
    if (isNaN(v) || v < 0) v = 0;
    this.value = String(v);
    simpanStr(localStorage, 'kotoba_baru', String(v));
    bangunUlang();
  });
  el('pilih-sisip').value = String(persenSisipan());
  el('pilih-sisip').addEventListener('change', function() {
    var v = parseInt(this.value, 10);
    if (isNaN(v) || v < 0) v = 0;
    if (v > 60) v = 60;
    this.value = String(v);
    simpanStr(localStorage, 'kotoba_sisipan', String(v));
  });
  el('pilih-maks').value = String(maksInterval());
  el('pilih-maks').addEventListener('change', function() {
    var v = parseInt(this.value, 10);
    if (isNaN(v) || v < 0) v = 0;
    this.value = String(v);
    simpanStr(localStorage, 'kotoba_maks_interval', String(v));
  });
  el('cek-asal').checked = localStorage.getItem('kotoba_asal') !== '0';
  el('cek-asal').addEventListener('change', function() { simpanStr(localStorage, 'kotoba_asal', this.checked ? '1' : '0'); });
  Kihongo.backup({ penyimpanan, localStorage, sessionStorage, bilasSemua, _storageAsli, kunciTgl, el, dialogTanya, simpanStr, tampilkanBeranda, dialogAlert, penyimpananDiblokir, dialogInfo, peringatSimpan, setelahRestore });
  function setelahRestore(baru){
      decks = baru; folderAktif = null;
      daftarBandel = muatJson(localStorage, 'kotoba_bandel', []);
      if (!Array.isArray(daftarBandel)) daftarBandel = [];
      streakRekor = parseInt(localStorage.getItem('kotoba_streak_rekor') || '0', 10) || 0;
      modeAktif = localStorage.getItem('kotoba_mode_arah') || 'acak';
      if (!daftarMode.some(function(m) { return m.id === modeAktif; })) modeAktif = 'acak';
      sinkronTeksTombolMode();
      try { if (window.segarkanJlpt) window.segarkanJlpt(); } catch (e) {}
      konteks = {};
      el('pilih-batas').value = String(batasHutang());
      latihan = muatJson(localStorage, 'kotoba_salah_harian', null);
      el('pilih-baru').value = String(jumlahBaru());
      el('adaptif').checked = localStorage.getItem('kotoba_adaptif') !== '0';
      el('pilih-sisip').value = String(persenSisipan());
      el('pilih-maks').value = String(maksInterval());
      el('cek-asal').checked = localStorage.getItem('kotoba_asal') !== '0';
      tampilkanBeranda();
      dialogAlert('Restore berhasil.');

  }

  function rekamBaru(kk) { return srs[kk] || (srs[kk] = { i: 0, e: 2.5, n: 0, due: hariKe(), st: 'new', lap: 0 }); }
  el('alat-catatan').addEventListener('click', function() {
    if (!itemIni) return;
    if (itemIni._sisip) { tampilToast('Kartu sisipan dari "' + itemIni._deckNama + '". Buka deck itu untuk mengubahnya.', 2200); return; }
    var kk = kunciItem(itemIni);
    dialogIsi('Catatan: ' + itemIni.kanji, 'Kosongkan untuk menghapus catatan.', catatan[kk] || '', function(v) {
      v = v.trim();
      if (v) catatan[kk] = v; else delete catatan[kk];
      simpanJson(localStorage, kunci('cat'), catatan);
      if (terkunci) tampilCatatan();
    });
  });
  el('alat-tunda').addEventListener('click', function() {
    if (!itemIni) return;
    if (itemIni._sisip) { tampilToast('Kartu sisipan dari "' + itemIni._deckNama + '". Buka deck itu untuk mengubahnya.', 2200); return; }
    dialogTanya('Tunda kartu ini? Ia tidak muncul lagi sampai dilanjutkan lewat Kelola Kosakata di deck asalnya.', 'Tunda', function() {
    rekamBaru(kunciItem(itemIni)).tun = 1;
    simpanJson(localStorage, kunci('srs'), srs);
    if (terkunci) { tampilToast('⏸ Kartu ditunda'); return; }
    sesiId++;
    if (modeHutang) { modeHutang.ids.splice(modeHutang.i, 1); simpanQ(); }
    muatKartuBaru();
    });
  });
  el('alat-hutang').addEventListener('click', function() {
    if (!itemIni) return;
    if (itemIni._sisip) { tampilToast('Kartu sisipan dari "' + itemIni._deckNama + '". Buka deck itu untuk mengubahnya.', 2200); return; }
    var r = rekamBaru(kunciItem(itemIni));
    if (r.h) { tampilToast('Sudah ada di hutang'); return; }
    r.nx = hariKe(); r.dep = 1; r.h = 1; r.hs = 0; r.ok = []; r.b = (r.b || 0) + 1; r.a = r.a || [];
    if (arahDipilih && r.a.indexOf(arahDipilih.nama) === -1) r.a.push(arahDipilih.nama);
    simpanJson(localStorage, kunci('srs'), srs);
    tampilToast('🚩 Masuk hutang besok');
  });

  // Hentikan timer jawaban saat aplikasi di latar belakang
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) tersembunyiSejak = Date.now();
    else if (tersembunyiSejak) { waktuMulai += Date.now() - tersembunyiSejak; tersembunyiSejak = 0; }
  });
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}


  el('btn-kembali-pratinjau').addEventListener('click', function() {
    var stK = history.state && history.state.k;
    if (stK === 'pratinjau_deck' || stK === 'pratinjau_bandel') {
      history.back();
      return;
    }
    tampilkanBeranda();
  });
  el('btn-mulai-kuis-deck').addEventListener('click', function() {
    if (!pratinjauAktif) return;
    if (pratinjauAktif.tipe === 'bandel') mulaiLatihanBandel();
    else if (/^(jatuh|hutang|baru)$/.test(filterPratinjauAktif)) {
      var d = pratinjauAktif.deck;
      if (!kartuTersaring.length) return;
      pulihkanModeFilter();
      satuArah = { mode: modeAktif, arah: arahTarget };
      modeAktif = 'target';
      arahTarget = semuaArah.map(function(a) { return a.id; });
      targetTotal = 0; antreanTarget = [];
      mulaiLatihanBandel(kartuTersaring.slice());
      btnModeArah.style.display = 'none';
      deckFilter = d;
      el('nama-deck').textContent = d.nama;
    }
    else bukaDeck(pratinjauAktif.deck);
  });
  el('btn-kelola-dari-pratinjau').addEventListener('click', function() {
    if (!pratinjauAktif || pratinjauAktif.tipe !== 'deck') return;
    var d = pratinjauAktif.deck;
    deckAktif = d.id;
    bank = muatJson(localStorage, kunci('bank'), []);
    daftarSeringSalah = muatJson(localStorage, kunci('salah'), []);
    statistikArah = muatJson(localStorage, kunci('stat'), {});
    srs = muatJson(localStorage, kunci('srs'), {});
    catatan = muatJson(localStorage, kunci('cat'), {});
    renderDaftarBankModal();
    tampilModalKelola();
    dorongRiwayat('modal_kelola');
  });
  // Pintasan pindah deck: daftar deck lain di folder yang sama
  el('btn-pindah-deck').addEventListener('click', function() {
    if (!pratinjauAktif || pratinjauAktif.tipe !== 'deck') return;
    var sekarang = pratinjauAktif.deck, induk = sekarang.induk || null;
    var lapis = document.createElement('div');
    lapis.className = 'dlg-pindah';
    var kotak = document.createElement('div');
    var judul = document.createElement('h4');
    judul.textContent = 'Pindah deck di ' + (induk && cari(induk) ? jalur(cari(induk)) : 'Beranda');
    kotak.appendChild(judul);
    function tutup() { lepaskan(lapis); }
    decks.filter(function(x) { return !x.folder && (x.induk || null) === induk; }).forEach(function(x) {
      var ini = x.id === sekarang.id;
      var b = document.createElement('button');
      b.type = 'button';
      if (ini) b.className = 'saat-ini';
      b.appendChild(document.createTextNode(x.nama + (ini ? '  ✓' : '')));
      if (x.selesai) b.style.boxShadow = 'inset 4px 0 0 #4ade80';
      var sm = document.createElement('span');
      sm.style.cssText = 'display:block;font-weight:400;font-size:12px;color:var(--redup);margin-top:2px';
      sm.textContent = ringkasDeck(x);
      b.appendChild(sm);
      b.addEventListener('click', function() {
        tutup();
        if (ini) return;
        bukaPratinjauDeck(x, true);
        try { history.replaceState({ k: 'pratinjau_deck', id: x.id }, ''); } catch (e) {}
      });
      kotak.appendChild(b);
    });
    var batal = document.createElement('button');
    batal.type = 'button'; batal.textContent = 'Tutup';
    batal.addEventListener('click', tutup);
    kotak.appendChild(batal);
    lapis.addEventListener('click', function(e) { if (e.target === lapis) tutup(); });
    lapis.appendChild(kotak);
    document.body.appendChild(lapis);
    var cur = kotak.querySelector('.saat-ini');
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
  });
  el('input-cari-pratinjau').addEventListener('input', tunda(renderDaftarPratinjau, 150));
  el('filter-pratinjau').querySelectorAll('.chip-filter').forEach(function(btn) {
    btn.addEventListener('click', function() {
      filterPratinjauAktif = btn.dataset.filter;
      el('filter-pratinjau').querySelectorAll('.chip-filter').forEach(function(c) {
        c.classList.toggle('aktif', c === btn);
      });
      renderDaftarPratinjau();
    });
  });
  el('input-cari-modal').addEventListener('input', tunda(renderDaftarBankModal, 150));
  el('filter-modal').querySelectorAll('.chip-filter').forEach(function(btn) {
    btn.addEventListener('click', function() {
      filterModalAktif = btn.dataset.filter;
      el('filter-modal').querySelectorAll('.chip-filter').forEach(function(c) {
        c.classList.toggle('aktif', c === btn);
      });
      renderDaftarBankModal();
    });
  });

  // Web Speech API untuk bacaan Jepang.
  var elBunyi = null;
  function henti() {
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (elBunyi) elBunyi.classList.remove('gelombang');
    elBunyi = null;
  }
  function ucap(item, sasaran) {
    henti();
    var teks = item.reading && item.reading !== '-' ? item.reading : item.kanji;
    if (sasaran) { elBunyi = sasaran; sasaran.classList.add('gelombang'); }
    function usai() { if (sasaran) sasaran.classList.remove('gelombang'); }
    function tts() {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { usai(); tampilToast('Suara tidak didukung di browser ini', 1600); return; }
      var u = new SpeechSynthesisUtterance(teks);
      u.lang = 'ja-JP'; u.rate = 0.9; u.onend = u.onerror = usai;
      speechSynthesis.speak(u);
    }
    tts();
  }
  function semuaKata() {
    var h = [];
    decks.forEach(function(d) {
      if (d.folder) return;
      var b = muatBaca(kunci('bank', d.id), []);
      if (Array.isArray(b)) b.forEach(function(it) { h.push({ d: d, item: it }); });
    });
    return h;
  }
  function cariKataTeks(teks) {
    for (var i = 0; i < decks.length; i++) {
      var d = decks[i];
      if (d.folder) continue;
      var b = muatBaca(kunci('bank', d.id), []);
      if (!Array.isArray(b)) continue;
      for (var j = 0; j < b.length; j++) {
        if (b[j].kanji === teks || b[j].reading === teks) return { d: d, item: b[j] };
      }
    }
    return null;
  }
  // Ketuk teks Jepang di mana pun (kecuali tombol/isian) untuk memutar suara
  document.addEventListener('click', function(e) {
    var t = e.target;
    if (t.closest('button,input,textarea,select,label,.panggung,.hasil,#kotak-rekap')) return;
    var teks = (t.textContent || '').trim();
    if (t.children.length || !/[\u3040-\u30ff\u4e00-\u9fff]/.test(teks) || teks.length > 30 || teks.indexOf('🇯🇵') > -1) return;
    // jangan bocorkan jawaban saat soal meminta hiragana
    if (t.id === 'teks-soal' && !terkunci && arahDipilih && arahDipilih.jawab === 'reading') return;
    var x = cariKataTeks(teks);
    ucap(x ? x.item : { reading: teks }, t);
  });

  // === LAPISAN LAYAR PENUH (tombol Kembali HP menutupnya) ===
  var lapisAktif = null;
  function bukaLapis(kelas) {
    var l = document.createElement('div'); l.className = 'lapis ' + kelas;
    var isi = document.createElement('div'); l.appendChild(isi);
    document.body.appendChild(l); lapisAktif = l;
    history.pushState(Object.assign({}, history.state, { lapis: 1 }), '');
    return isi;
  }
  window.addEventListener('popstate', function(e) {
    if (!lapisAktif) return;
    e.stopImmediatePropagation();
    var l = lapisAktif; lapisAktif = null; henti();
    if (gerakMati()) { l.remove(); return; }
    l.classList.add('keluar');
    setTimeout(function() { l.remove(); }, 330);
  }, true);
  function buat(tag, kelas, teks, induk) {
    var n = document.createElement(tag);
    if (kelas) n.className = kelas;
    if (teks) n.textContent = teks;
    if (induk) induk.appendChild(n);
    return n;
  }
  function kepalaLapis(isi, judul) {
    var k = buat('div', 'baris', '', isi);
    k.style.cssText = 'display:flex;gap:8px;align-items:center;justify-content:space-between';
    k.appendChild(tombol('‹ Tutup', function() { history.back(); }, 'btn-kelola'));
    buat('b', '', judul, k);
    return k;
  }

  // === PENCARIAN LINTAS DECK ===
  var warnaDeck = { 'DAY 1': '#f59e0b', 'RS': '#f87171', 'PM': '#34d399', 'TBH': '#a78bfa', 'N5': '#60a5fa', 'N4': '#f472b6', 'N3': '#fbbf24' };
  function bukaCari() {
    var isi = bukaLapis('');
    kepalaLapis(isi, 'Cari semua deck');
    var input = buat('input', 'input-teks', '', isi);
    input.type = 'search'; input.placeholder = 'Kanji, kana, romaji, arti, atau nama deck';
    var chips = buat('div', 'chips', '', isi), daftar = buat('div', '', '', isi), semua = semuaKata(), pilih = 'semua';
    daftar.style.cssText = 'display:flex;flex-direction:column;gap:8px';
    var opsi = [['semua', 'Semua'], ['bandel', '🔩 Bandel']];
    decks.forEach(function(d) { if (!d.folder) opsi.push([d.id, d.nama]); });
    opsi.forEach(function(o) {
      var c = tombol(o[1], function() {
        pilih = o[0];
        Array.from(chips.children).forEach(function(x) { x.classList.toggle('aktif', x === c); });
        tampil();
      }, 'chip-filter' + (o[0] === pilih ? ' aktif' : ''));
      chips.appendChild(c);
    });
    function tampil() {
      var q = normalisasiTeks(input.value), qk = romajiKeKana(q), sbC = {};
      if (pilih === 'bandel') daftarBandel.forEach(function(x) { sbC[idBandel(x.d, x.k)] = 1; });
      var h = semua.filter(function(x) {
        if (pilih === 'bandel' ? !sbC[idBandel(x.d.id, kunciItem(x.item))] : pilih !== 'semua' && x.d.id !== pilih) return false;
        if (!q) return true;
        if (x._h === undefined) x._h = normalisasiTeks([x.item.kanji, x.item.reading, x.item.meaning, x.d.nama].join(' '));
        return x._h.indexOf(q) > -1 || (qk && kanaHay(x.item).indexOf(qk) > -1);
      });
      daftar.textContent = '';
      buat('small', '', h.length ? h.length + ' kata' + (h.length > 100 ? ', tampil 100 pertama' : '') : 'Tidak ada yang cocok. Coba kata lain.', daftar);
      h.slice(0, 100).forEach(function(x) {
        var r = buat('div', 'hasil', '', daftar);
        var b = buat('span', 'badge-asal', x.d.nama, r);
        b.style.background = warnaDeck[x.d.nama.toUpperCase()] || '#d6d3d1';
        var k = buat('b', '', x.item.kanji, r);
        buat('div', '', x.item.reading + ' · ' + x.item.meaning, r);
        r.onclick = function() { ucap(x.item, k); };
      });
    }
    input.oninput = tunda(tampil, 120); tampil();
  }

  // === MODE PELAJARI (flashcard) ===
  function bukaPelajari(kata, idSimpan) {
    if (!kata.length) { tampilToast('Belum ada kata untuk dipelajari', 1600); return; }
    var isi = bukaLapis('fc'), urut, i, belum, sudah, jejak, suara = localStorage.getItem('kotoba_autosuara') !== '0', depan_sisi = localStorage.getItem('kotoba_depan_fc') || 'kanji';
    if (['kanji', 'hira', 'arti', 'dengar'].indexOf(depan_sisi) < 0) depan_sisi = 'kanji';
    function mulai(list) { urut = list.slice(); i = 0; belum = []; sudah = 0; jejak = []; gambar(); }
    // Posisi Pelajari disimpan per deck supaya bisa dilanjutkan
    var kunciFc = idSimpan ? 'kotoba_fc_' + idSimpan : null;
    function simpanPosisi() {
      if (!kunciFc) return;
      if (i >= urut.length) { try { localStorage.removeItem(kunciFc); } catch (e) {} return; }
      simpanJson(localStorage, kunciFc, { u: urut.map(kunciItem), i: i, b: belum.map(kunciItem), s: sudah, j: jejak });
    }
    function lanjutkan() {
      var v = kunciFc && muatJson(localStorage, kunciFc, null);
      if (!v || !v.i || !Array.isArray(v.u) || v.i >= v.u.length) return false;
      var peta = {}; kata.forEach(function(x) { peta[kunciItem(x)] = x; });
      var cariSemua = function(a) { return (a || []).map(function(k) { return peta[k]; }); };
      var u = cariSemua(v.u), b = cariSemua(v.b);
      if (u.concat(b).some(function(x) { return !x; })) return false;
      urut = u; belum = b; i = v.i; sudah = v.s || 0; jejak = v.j || [];
      gambar();
      tampilToast('Dilanjutkan dari kartu ' + (i + 1), 1800);
      return true;
    }
    function urung() { if (!jejak.length) return; henti(); if (jejak.pop()) sudah--; else belum.pop(); i--; gambar(); }
    function nilai(hafal) { henti(); jejak.push(hafal); if (hafal) sudah++; else belum.push(urut[i]); i++; gambar(); }
    // === Golongan kata kerja (tebakan dari bentuk ます atau kamus) ===
    function tebakGolongan(x) {
      var bersih = function(t) { return String(t || '').replace(/[（(\[［【].*?[）)\]］】]/g, '').replace(/[\s～〜~]/g, ''); };
      var k = bersih(x.kanji || x.reading), r = bersih(x.reading || x.kanji);
      if (/ございます$|[をへ。、？?！!]/.test(k)) return 0;
      var adaKanji = /[\u4e00-\u9fff々]/.test(k);
      if (!/ます$/.test(k)) {
        // Bentuk kamus: する, くる, atau kanji + akhiran kana
        if (/する$/.test(k) || /^(くる|来る)$|て(くる|来る)$/.test(k)) return 3;
        if (!adaKanji || !/[うくぐすつぬぶむる]$/.test(k) || /^(全く|暫く|直ぐ|真っ直ぐ|恐らく|多く|近く|遠く)$/.test(k)) return 0;
        if (/(帰る|入る|走る|知る|切る|要る|限る|参る|減る|焦る|喋る|滑る|蹴る|握る|照る|散る|練る|湿る)$/.test(k)) return 1;
        return /[いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれ]る$/.test(r) || /^(見る|着る|似る|煮る|寝る|出る|居る|得る)$/.test(k) ? 2 : 1;
      }
      if (/来ます$/.test(k) || (!adaKanji && /^(きます$|.*てきます$)/.test(k) && /来|datang/i.test(x.meaning || ''))) return 3;
      if (/します$/.test(k)) {
        var depan = k.slice(0, -3);
        if (!depan || /([\u4e00-\u9fff々]{2}|[ァ-ヶー]|そうじ|べんきょう|せんたく|りょうり|さんぽ|けっこん|かいもの)$/.test(depan)) return 3;
        return 1;
      }
      // Golongan 2 yang bunyinya mirip golongan 1
      if (/(見|着|似|煮|診)ます$|(起き|借り|浴び|足り|過ぎ|信じ|感じ|閉じ|落ち|生き|出来|でき|すぎ|あび)ます$|^居ます$/.test(k)) return 2;
      if (/(降|下)ります$/.test(k) && /おります$/.test(r)) return 2;
      if (!adaKanji && /^(います|みます|おきます|かります|おります|たります|おちます|しんじます)$/.test(k)) return 2;
      return /[えけげせぜてでねへべぺめれ]ます$/.test(r) || /[寝出]ます$/.test(k) ? 2 : 1;
    }
    function pasangGolongan(x, wadah) {
      var tebakan = tebakGolongan(x);
      if (!tebakan) return;
      var kunci = (x.kanji || '') + '|' + (x.reading || '');
      var g = (muatJson(localStorage, 'kotoba_gol', {}) || {})[kunci] || tebakan;
      var b = buat('button', '', 'Golongan ' + g, wadah);
      b.type = 'button';
      b.style.cssText = 'flex:none;padding:2px 10px;font-size:12px;font-weight:500;color:var(--redup);background:transparent;border:0;opacity:.75';
      b.onpointerdown = b.onpointerup = function(e) { e.stopPropagation(); };
      b.onclick = function(e) {
        e.stopPropagation();
        var semua = muatJson(localStorage, 'kotoba_gol', {}) || {};
        g = g % 3 + 1; semua[kunci] = g;
        simpanJson(localStorage, 'kotoba_gol', semua);
        b.textContent = 'Golongan ' + g;
      };
    }
    function gambar() {
      isi.textContent = '';
      var k = kepalaLapis(isi, Math.min(i + 1, urut.length) + ' / ' + urut.length);
      var s = tombol(suara ? '🔊 ON' : '🔇 OFF', function() {
        suara = !suara; simpanStr(localStorage, 'kotoba_autosuara', suara ? '1' : '0');
        s.textContent = suara ? '🔊 ON' : '🔇 OFF'; if (!suara) henti();
      }, 'kecil'); k.appendChild(s);
      if (kunciFc && i > 0) k.appendChild(tombol('↺ Awal', function() { henti(); mulai(kata); }, 'kecil'));
      simpanPosisi();
      buat('i', '', '', buat('div', 'progres', '', isi)).style.width = (i / urut.length * 100) + '%';
      var angka = buat('div', 'angka', '', isi);
      buat('span', '', 'Belum ' + belum.length, angka).style.color = '#fb923c';
      buat('span', '', 'Hapal ' + sudah, angka).style.color = '#4ade80';
      var pil = buat('div', 'baris', '', isi); pil.style.cssText = 'display:flex;gap:6px;margin:6px 0';
      [['kanji', 'Kanji'], ['hira', 'Hiragana'], ['arti', 'Arti'], ['dengar', 'Dengar']].forEach(function(o) {
        var c = tombol(o[1], function() {
          depan_sisi = o[0]; simpanStr(localStorage, 'kotoba_depan_fc', o[0]); henti(); gambar();
        }, 'kecil');
        c.style.cssText = 'flex:1;height:36px;padding:0 8px;font-size:14px;border-radius:999px;' + (depan_sisi === o[0] ? 'background:rgba(var(--rgb),.2);border-color:var(--a);color:var(--a2)' : '');
        pil.appendChild(c);
      });
      if (i >= urut.length) {
        buat('h2', '', 'Sudah hapal ' + sudah + ', belum hapal ' + belum.length, isi);
        belum.forEach(function(x) { buat('div', 'hasil', x.kanji + ' · ' + x.reading + ' · ' + x.meaning, isi).onclick = function() { ucap(x, this); }; });
        if (belum.length) isi.appendChild(tombol('Ulangi ' + belum.length + ' yang belum hapal', function() { mulai(belum); }, 'utama'));
        isi.appendChild(tombol('Ulangi semua', function() { mulai(kata); }));
        isi.appendChild(tombol('↩ Batalkan kartu terakhir', urung));
        return;
      }
      var x = urut[i],
        tumpukEl = buat('div', 'tumpuk' + (i >= urut.length - 1 ? ' terakhir' : ''), '', isi),
        panggung = buat('div', 'panggung masuk', '', tumpukEl),
        kartu = buat('div', 'balik', '', panggung);
      panggung.addEventListener('animationend', function(e) { if (e.target === panggung) panggung.classList.remove('masuk'); });
      kartu.addEventListener('animationend', function() { kartu.classList.remove('angkat'); });
      var depan = buat('div', 'sisi', '', kartu), blk = buat('div', 'sisi belakang', '', kartu);
      var tombolDengar = null;
      if (depan_sisi === 'dengar') {
        tombolDengar = buat('button', '', '🔊', depan);
        tombolDengar.type = 'button';
        tombolDengar.setAttribute('aria-label', 'Putar suara');
        tombolDengar.style.cssText = 'font-size:72px;line-height:1;background:transparent;border:2px solid var(--a);border-radius:50%;width:140px;height:140px;cursor:pointer;color:var(--a2);padding:0;flex:none';
        tombolDengar.onpointerdown = tombolDengar.onpointerup = function(e) { e.stopPropagation(); };
        tombolDengar.onclick = function(e) { e.stopPropagation(); ucap(x, tombolDengar); };
        buat('span', '', 'Ketuk 🔊 untuk mengulang', depan).style.color = 'var(--redup)';
      }
      var fd = depan_sisi === 'hira' ? (x.reading || x.kanji) : depan_sisi === 'arti' ? (x.meaning || x.kanji || x.reading) : (x.kanji || x.reading);
      var fe = tombolDengar ? document.createElement('b') : buat('b', '', fd, depan);
      if (depan_sisi === 'arti') { fe.style.fontSize = fd.length > 40 ? '22px' : fd.length > 18 ? '28px' : '36px'; fe.style.lineHeight = '1.3'; fe.style.wordBreak = 'break-word'; }
      else fe.lang = 'ja';
      buat('small', '', 'Ketuk untuk membalik', depan);
      var utamaEl = buat('b', '', x.kanji || x.reading, blk); utamaEl.lang = 'ja';
      buat('hr', '', '', blk);
      var hira = utamaEl;
      if (x.reading && x.reading !== x.kanji) { hira = buat('em', '', x.reading, blk); hira.lang = 'ja'; }
      buat('span', '', x.meaning, blk);
      pasangGolongan(x, blk);
      buat('small', '', 'Geser kanan: Hapal • kiri: Belum', blk);
      var cap = buat('div', 'cap', '', panggung);
      var x0 = null, y0 = 0, dx = 0, dy = 0, geser = false, lempar = false, vx = 0, xl = 0, tl = 0, lewat = false;
      function balik() {
        if (lempar) return;
        getar(8);
        kartu.classList.remove('angkat'); void kartu.offsetWidth; kartu.classList.add('angkat');
        if (kartu.classList.toggle('dibalik') && suara) ucap(x, hira); else henti();
      }
      function posisi(px, py) {
        panggung.style.transform = 'translate(' + px + 'px,' + py + 'px) rotate(' + px / 18 + 'deg)';
        var warna = px > 0 ? '#4ade80' : '#fb923c';
        cap.textContent = px > 0 ? 'Hapal' : 'Belum';
        cap.style.color = cap.style.borderColor = warna;
        cap.style.opacity = Math.min(1, Math.abs(px) / 110);
      }
      function terbang(hafal) {
        if (lempar) return;
        lempar = true;
        if (!geser) getar(12);
        panggung.style.transition = 'transform .25s ease-in, opacity .25s';
        posisi((hafal ? 1 : -1) * window.innerWidth * 1.2, dy * 1.5);
        panggung.style.opacity = '0';
        setTimeout(function() { nilai(hafal); }, 250);
      }
      function pulang() {
        panggung.style.transition = 'transform .35s cubic-bezier(.2,1.5,.4,1)';
        cap.style.transition = 'opacity .3s';
        posisi(0, 0);
      }
      panggung.tabIndex = 0;
      panggung.onkeydown = function(e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); balik(); }
        else if (e.key === 'ArrowRight') terbang(true);
        else if (e.key === 'ArrowLeft') terbang(false);
      };
      panggung.onpointerdown = function(e) {
        if (lempar || !e.isPrimary) return;
        x0 = xl = e.clientX; y0 = e.clientY; tl = e.timeStamp; dx = dy = vx = 0; geser = false; lewat = false; panggung.classList.remove('masuk');
        panggung.style.transition = 'none';
        cap.style.transition = 'none';
        panggung.setPointerCapture(e.pointerId);
      };
      panggung.onpointermove = function(e) {
        if (x0 === null || !e.isPrimary) return;
        dx = e.clientX - x0; dy = e.clientY - y0;
        if (Math.abs(dx) + Math.abs(dy) > 8) geser = true;
        if (e.timeStamp > tl) { vx = (e.clientX - xl) / (e.timeStamp - tl); xl = e.clientX; tl = e.timeStamp; }
        posisi(dx, dy);
        var jauh = Math.abs(dx) > 90;
        if (jauh && !lewat) getar(8);
        lewat = jauh;
      };
      panggung.onpointercancel = function() { x0 = null; pulang(); };
      panggung.onpointerup = function(e) {
        if (x0 === null || !e.isPrimary) return;
        x0 = null;
        if (!geser) return balik();
        // cukup jauh, atau disentil cepat ke arah yang sama
        var sentil = Math.abs(vx) > 0.5 && Math.abs(dx) > 30 && vx * dx > 0 && e.timeStamp - tl < 100;
        if (Math.abs(dx) > 90 || sentil) terbang(dx > 0); else pulang();
      };
      if (tombolDengar) setTimeout(function() { if (lapisAktif && tombolDengar.isConnected && !kartu.classList.contains('dibalik')) ucap(x, tombolDengar); }, 60);
      var bar2 = buat('div', 'baris', '', isi);
      bar2.appendChild(tombol('← Belum', function() { terbang(false); }, 'belum'));
      bar2.appendChild(tombol('🔀', function() {
        if (lempar) return;
        urut = urut.slice(0, i).concat(kocokArray(urut.slice(i))); gambar();
      }, 'ikon')).setAttribute('aria-label', 'Acak');
      bar2.appendChild(tombol('↩', function() { if (!lempar) urung(); }, 'ikon')).setAttribute('aria-label', 'Batalkan');
      bar2.appendChild(tombol('Hapal →', function() { terbang(true); }, 'hapal'));
    }
    if (!lanjutkan()) mulai(kata);
  }
  el('btn-global').addEventListener('click', bukaCari);
  el('btn-pelajari').addEventListener('click', function() {
    if (!pratinjauAktif) return;
    bukaPelajari(pratinjauAktif.tipe === 'bandel'
      ? kumpulkanKartuKumpulan().map(function(x) { return x.item; })
      : (muatJson(localStorage, kunci('bank', pratinjauAktif.deck.id), []) || []),
      pratinjauAktif.tipe === 'deck' ? pratinjauAktif.deck.id : null);
  });

  window.bukaGabungan = function(ids) {
    gabunganAktif = (ids || []).filter(function(id) { var d = cari(id); return d && !d.folder; });
    if (!gabunganAktif.length) { gabunganAktif = null; tampilToast('Pilih minimal satu deck.'); return; }
    try { localStorage.setItem('kotoba_gabungan_aktif', JSON.stringify(gabunganAktif)); } catch (e) {}
    bukaPratinjauBandel();
  };

  // === TRANSISI ANTAR LAYAR (gaya iOS) ===
  var folderAnim;
  var kurangiGerak = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  function gerakMati() { return !!(kurangiGerak && kurangiGerak.matches); }
  // Getaran halus (diabaikan bila hemat gerak aktif atau perangkat tak mendukung)
  function getar(pola) { try { if (navigator.vibrate && !gerakMati()) navigator.vibrate(pola); } catch (e) {} }
  // Lepas elemen dengan animasi keluar singkat
  function lepaskan(n) {
    if (!n || !n.parentNode || n.classList.contains('menutup')) return;
    if (gerakMati()) { n.remove(); return; }
    n.classList.add('menutup');
    setTimeout(function() { n.remove(); }, 230);
  }
  function tampilModalKelola() {
    clearTimeout(modalKelola._t);
    modalKelola.classList.remove('menutup');
    modalKelola.style.display = 'flex';
  }
  function sembunyiModalKelola() {
    if (modalKelola.style.display !== 'flex' || modalKelola.classList.contains('menutup')) return;
    if (gerakMati()) { modalKelola.style.display = 'none'; return; }
    modalKelola.classList.add('menutup');
    clearTimeout(modalKelola._t);
    modalKelola._t = setTimeout(function() {
      modalKelola.classList.remove('menutup');
      modalKelola.style.display = 'none';
    }, 230);
  }
  // Daftar deck di beranda masuk berurutan
  function daftarMasuk(n) {
    return; // animasi daftar satu-satu dimatikan
    n.classList.remove('daftar-masuk'); void n.offsetWidth; n.classList.add('daftar-masuk');
    clearTimeout(n._dm);
    n._dm = setTimeout(function() { n.classList.remove('daftar-masuk'); }, 900);
  }
  function gerakkan(node, arah) {
    if (!node || gerakMati()) return;
    node.classList.remove('gm-maju', 'gm-mundur');
    void node.offsetWidth;
    node.classList.add(arah > 0 ? 'gm-maju' : 'gm-mundur');
    if (node.id === 'beranda') daftarMasuk(node);
  }
  function kedalamanFolder(id) {
    var n = 0, f = id && cari(id);
    while (f && n < 30) { n++; f = f.induk && cari(f.induk); }
    return n;
  }
  function layarTampak(n) { return !!n && getComputedStyle(n).display !== 'none'; }
  function layarSaatIni() {
    if (layarTampak(el('beranda'))) return 0;
    if (layarTampak(el('pratinjau-deck'))) return 1;
    if (layarTampak(bar) || layarTampak(wadahKuis) || layarTampak(kotakRekap)) return 2;
    return null;
  }
  var layarTerakhir = null;
  function cekLayar() {
    // Lepas kelas transisi hanya saat layar disembunyikan, supaya animasi 'muncul' tidak terputar ulang
    [el('beranda'), el('pratinjau-deck'), bar, wadahKuis, kotakRekap].forEach(function(n) {
      if (n && !layarTampak(n)) n.classList.remove('gm-maju', 'gm-mundur');
    });
    var s = layarSaatIni();
    if (s === null) return;
    if (layarTerakhir !== null && s !== layarTerakhir) {
      var arah = s > layarTerakhir ? 1 : -1;
      var tampil = s === 0 ? [el('beranda')] : s === 1 ? [el('pratinjau-deck')] : [bar, wadahKuis, kotakRekap].filter(layarTampak);
      tampil.forEach(function(n) { gerakkan(n, arah); });
    }
    layarTerakhir = s;
  }
  if (window.MutationObserver) {
    var pengamatLayar = new MutationObserver(cekLayar);
    [el('beranda'), el('pratinjau-deck'), bar, wadahKuis, kotakRekap].forEach(function(n) {
      if (n) pengamatLayar.observe(n, { attributes: true, attributeFilter: ['style'] });
    });
  }

  sinkronTeksTombolMode();
  tampilkanBeranda();
  daftarMasuk(el('beranda'));
  if (penyimpananDiblokir) tampilToast('⚠ Penyimpanan diblokir browser. Data hilang saat halaman ditutup.', 5000);
})();
