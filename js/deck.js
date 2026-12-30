Kihongo.deck = function ({ daftarDeck }) {
  function deckDalam(x) {
    if (!x.folder) return [x];
    var o = [];
    daftarDeck().filter(function(c) { return c.induk === x.id; }).forEach(function(c) { o = o.concat(deckDalam(c)); });
    return o;
  }
  function deckSebelum(d) {
    var saudara = daftarDeck().filter(function(x) { return (x.induk || null) === (d.induk || null); });
    var idx = saudara.indexOf(d), hasil = [];
    for (var i = 0; i < idx; i++) hasil = hasil.concat(deckDalam(saudara[i]));
    return hasil;
  }
  function turunanDeck(f) {
    var o = [];
    daftarDeck().forEach(function(x) {
      if (x.induk === f.id) { o.push(x); if (x.folder) o = o.concat(turunanDeck(x)); }
    });
    return o;
  }
  function cari(id) { return daftarDeck().find(function(x) { return x.id === id; }); }
  function jalur(f) { return f ? (f.induk ? jalur(cari(f.induk)) + ' / ' : '') + f.nama : 'Beranda'; }
  return { deckDalam, deckSebelum, turunanDeck, cari, jalur };
};
