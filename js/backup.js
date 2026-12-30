Kihongo.backup = function ({ penyimpanan, localStorage, sessionStorage, bilasSemua, _storageAsli, kunciTgl, el, dialogTanya, simpanStr, tampilkanBeranda, dialogAlert, penyimpananDiblokir, dialogInfo, peringatSimpan, setelahRestore }) {
  function salinData(sertakanJlpt) {
    bilasSemua();
    if (penyimpanan.tertunda) throw Error('Data belum dapat dikemas');
    var hasil = Object.create(null);
    for (var i = 0; i < _storageAsli.length; i++) {
      var k = _storageAsli.key(i);
      if (k.startsWith('kotoba_') || (sertakanJlpt && k.startsWith('jlpt_'))) {
        hasil[k] = _storageAsli.getItem(k);
        if (hasil[k] === null) throw Error('Data berubah');
      }
    }
    return hasil;
  }
  function unduhData(data, nama) {
    var a = document.createElement('a');
    var url = URL.createObjectURL(new Blob([JSON.stringify(data)], {type:'application/json'}));
    try {
      a.href = url;
      a.download = nama + kunciTgl(new Date()) + '.json';
      document.body.appendChild(a);
      a.click();
    } finally {
      a.remove();
      setTimeout(function() { URL.revokeObjectURL(url); }, 4000);
    }
  }
  async function dataCadangan() {
    var paper = await window.kihPaperSaya.ekspor();
    var data = Object.assign(salinData(true), penyimpanan.gagalTulis);
    if (typeof paper === 'string') data.jlpt_paper_saya = paper;
    return data;
  }

  // Salinan terpisah dari penyimpanan aktif. Penggantian dilakukan dalam satu transaksi.
  function arsipLokal(aksi, isi) {
    return new Promise(function(resolve, reject) {
      var buka = indexedDB.open('kihongo-cadangan', 1);
      buka.onupgradeneeded = function() { buka.result.createObjectStore('arsip'); };
      buka.onerror = function() { reject(buka.error); };
      buka.onsuccess = function() {
        var db = buka.result;
        try {
          var tx = db.transaction('arsip', isi || aksi === 'hapus' ? 'readwrite' : 'readonly');
          var toko = tx.objectStore('arsip'), hasil;
          if (isi) {
            toko.put(isi, 'data');
            toko.put(Date.now(), 'waktu');
          } else if (aksi === 'hapus') toko.clear();
          else hasil = toko.get(aksi);
          tx.oncomplete = function() { resolve(hasil && hasil.result); };
          tx.onabort = function() { reject(tx.error); };
        } catch (err) { reject(err); }
        finally { db.close(); }
      };
    });
  }
  async function kelolaArsip(aksi) {
    var status = el('status-arsip');
    var tombol = ['simpan','unduh','hapus'].map(function(n) { return el('arsip-' + n); });
    tombol.forEach(function(b) { b.disabled = true; });
    try {
      if (aksi === 'simpan') await arsipLokal('simpan', await dataCadangan());
      if (aksi === 'hapus') await arsipLokal('hapus');
      if (aksi === 'unduh') {
        var data = await arsipLokal('data');
        if (!data) throw Error();
        unduhData(data, 'kihongo-salinan-');
      }
      var waktu = await arsipLokal('waktu');
      status.textContent = waktu ? 'Salinan terakhir ' + new Date(waktu).toLocaleString('id-ID') : 'Belum ada salinan lokal.';
      tombol[1].disabled = tombol[2].disabled = !waktu;
    } catch (e) {
      status.textContent = 'Cadangan lokal tidak bisa diproses. Periksa ruang penyimpanan atau gunakan Backup.';
      if (aksi) tombol[1].disabled = tombol[2].disabled = false;
    } finally { tombol[0].disabled = false; }
  }
  el('arsip-simpan').onclick = function() {
    if (el('arsip-hapus').disabled) kelolaArsip('simpan');
    else dialogTanya('Ganti salinan lokal sebelumnya?', 'Ganti', function() { kelolaArsip('simpan'); });
  };
  el('arsip-unduh').onclick = function() { kelolaArsip('unduh'); };
  el('arsip-hapus').onclick = function() {
    dialogTanya('Hapus salinan lokal? Progres aktif tetap tersimpan.', 'Hapus', function() { kelolaArsip('hapus'); });
  };
  kelolaArsip();

  async function lakukanBackup() {
    try {
      var data = await dataCadangan();
      var waktu = String(Date.now());
      data.kotoba_backup_terakhir = waktu;
      unduhData(data, 'kihongo-backup-');
      dialogTanya('Cek folder Unduhan. Apakah file backup sudah tersimpan?', 'Sudah', function() {
        if (simpanStr(localStorage, 'kotoba_backup_terakhir', waktu)) tampilkanBeranda();
      }, 'Konfirmasi backup');
    } catch (e) {
      dialogAlert('Backup gagal. Periksa penyimpanan dan coba lagi sebelum menutup halaman.');
    }
  }
  el('btn-backup').addEventListener('click', lakukanBackup);
  el('btn-ingat').addEventListener('click', function() { lakukanBackup(); tampilkanBeranda(); });
  el('btn-restore').addEventListener('click', function() { el('file-restore').click(); });
  el('file-restore').addEventListener('change', function(e) {
    var f = e.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onerror = function() { dialogAlert('File backup tidak bisa dibaca.'); };
    r.onload = function() {
      var data, baru;
      try {
        data = JSON.parse(r.result);
        baru = JSON.parse(data.kotoba_decks);
        if (!Array.isArray(baru) || !baru.every(function(d) {
          return d && typeof d.id === 'string' && d.id && typeof d.nama === 'string';
        })) throw Error();
        var tujuan = Object.create(null);
        Object.keys(data).forEach(function(k) {
          if (!/^(kotoba_|jlpt_)/.test(k)) return;
          if (typeof data[k] !== 'string') throw Error();
          if (k === 'jlpt_paper_saya' || /^kotoba_deck_.*_bank$/.test(k)) {
            var isi = JSON.parse(data[k]);
            if (!Array.isArray(isi) || !isi.every(function(x) {
              return x && typeof x === 'object' && !Array.isArray(x) &&
                (k !== 'jlpt_paper_saya' || typeof x.id === 'string');
            })) throw Error();
          }
          if (/^kotoba_deck_.*_(srs|stat|cat)$/.test(k)) {
            var rekaman = JSON.parse(data[k]);
            if (!rekaman || typeof rekaman !== 'object') throw Error();
          }
          tujuan[k] = data[k];
        });
      } catch (err) { dialogAlert('File ini bukan backup Kihongo yang valid.'); return; }
      dialogTanya('Ganti semua deck dan data di perangkat ini dengan isi backup? Data yang sekarang akan terhapus.', 'Ganti', async function() {
      var adaJlpt = Object.keys(tujuan).some(function(k) { return k.startsWith('jlpt_'); });
      var jembatan = window.kihPaperSaya, paperLama, cadangan;
      try {
        if (penyimpananDiblokir) throw Error();
        if (adaJlpt) paperLama = await jembatan.ekspor();
        cadangan = salinData(adaJlpt);
        if (Object.keys(penyimpanan.gagalTulis).length) throw Error();
      } catch (e) {
        dialogAlert('Restore dibatalkan. Data lama belum bisa dibaca atau disimpan dengan aman. Backup dulu dan periksa ruang penyimpanan.');
        return;
      }
      // Tulis hanya perubahan. Batalkan dalam urutan terbalik agar ruang kembali tersedia.
      var perubahan = [], cobaPaper = false;
      if (adaJlpt) delete tujuan.jlpt_paper_saya;
      function tulis(k, nilai) {
        if (nilai === undefined) _storageAsli.removeItem(k);
        else _storageAsli.setItem(k, nilai);
      }
      try {
        Object.keys(tujuan).forEach(function(k) {
          if (tujuan[k] === cadangan[k]) return;
          tulis(k, tujuan[k]);
          perubahan.push(k);
        });
        Object.keys(cadangan).forEach(function(k) {
          if (k in tujuan) return;
          tulis(k, undefined);
          perubahan.push(k);
        });
        if (adaJlpt) {
          cobaPaper = true;
          if (!await jembatan.impor(data.jlpt_paper_saya || null)) throw Error();
        }
      } catch (e) {
        var pulih = true;
        if (cobaPaper) {
          try {
            if (await jembatan.ekspor() !== paperLama && !await jembatan.impor(paperLama)) pulih = false;
          } catch (err) { pulih = false; }
        }
        perubahan.reverse().forEach(function(k) {
          try {
            tulis(k, cadangan[k]);
            if (_storageAsli.getItem(k) !== (cadangan[k] ?? null)) pulih = false;
          } catch (err) { pulih = false; }
        });
        if (pulih) dialogAlert('Restore gagal. Data lama tetap tersedia. Periksa ruang penyimpanan.');
        else {
          if (adaJlpt && paperLama !== null) cadangan.jlpt_paper_saya = paperLama;
          dialogInfo('Pemulihan belum lengkap', ['Jangan tutup halaman. Unduh salinan data lama untuk dipulihkan setelah penyimpanan tersedia.'], [['Unduh data lama', function selamatkan() {
            try { unduhData(cadangan, 'kihongo-pemulihan-'); }
            catch (err) { dialogInfo('Unduhan gagal', ['Coba lagi sebelum menutup halaman.'], [['Coba lagi', selamatkan]]); }
          }]]);
        }
        return;
      }
      try { sessionStorage.clear(); } catch (e) { peringatSimpan(); }
      setelahRestore(baru);
      });
    };
    r.readAsText(f);
    e.target.value = '';
  });
};
