(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function acak(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function simpan(k,v){return window.kihSimpanJson(k,v)}
function muat(k,f){try{var v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(e){return f}}
function fm(s){s=Math.max(0,Math.round(s));var m=Math.floor(s/60),d=s%60;return (m<10?'0':'')+m+':'+(d<10?'0':'')+d}

/* ---------- DATA SOAL ---------- */
var MONDAI={
 baca:{nama:'Cara baca kanji',ins:'Kata bergaris bawah dibaca bagaimana?'},
 tulis:{nama:'Cara tulis kanji',ins:'Kata hiragana bergaris bawah ditulis bagaimana dalam kanji?'},
 pilih:{nama:'Pilihan kata',ins:'Pilih kata yang paling tepat untuk mengisi ( ).'},
 sinonim:{nama:'Kalimat semakna',ins:'Pilih kalimat yang artinya hampir sama.'},
 pakai:{nama:'Cara pakai kata',ins:'Pilih kalimat dengan pemakaian kata yang paling tepat.'},
 bunpou:{nama:'Tata bahasa',ins:'Pilih yang paling tepat untuk mengisi ( ).'},
 susun:{nama:'Susun kalimat (★)',ins:'Susun kata menjadi kalimat. Pilih kata yang menempati posisi ★.'},
 dokkai:{nama:'Dokkai (読解)',ins:'Baca teksnya, lalu pilih jawaban yang paling tepat.'}
};
/* Soal bawaan dimuat dari folder soal/ (satu paper = satu file .txt berisi JSON).
   Paper tambahan bisa diimpor lewat menu JLPT > Impor Paper (disimpan di perangkat). */
var PAPER=[],PAPER_BAWAAN=[],gagalBawaan=0,infoImpor='';
var BERKAS=["n4-2012","n4-2013-07","n4-2014-07","n4-2018","n4-2023-07","n4-2024-07","n3-2013-12","n3-2024-07","n3-2010-12","n3-2011-07","n3-2012-07","n3-2013-07","n3-2010-07","n3-2011-12"];
var CACHE_SOAL='kihongo-soal-v1',KUNCI_SAYA='jlpt_paper_saya';
function ambilBerkas(n){
  if(window.kihongoSoal?.[n])return Promise.resolve(window.kihongoSoal[n]);
  if(location.protocol==='file:')return Promise.resolve(null);
  var url='soal/'+n+'.txt';
  function dariJaringan(){
    return fetch(url,{cache:'no-cache'}).then(function(r){
      if(!r.ok)throw new Error('HTTP '+r.status);
      return r.text();
    }).then(function(t){
      var d=JSON.parse(t);
      try{if(window.caches)caches.open(CACHE_SOAL).then(function(c){return c.put(url,new Response(t))}).catch(function(){})}catch(e){}
      return d;
    });
  }
  if(!window.caches)return dariJaringan();
  /* Cache dulu supaya langsung tampil; versi terbaru diambil diam-diam di belakang */
  return caches.open(CACHE_SOAL).then(function(c){return c.match(url)}).then(function(r){
    if(!r)return dariJaringan();
    return r.text().then(function(t){
      var d=JSON.parse(t);
      dariJaringan().catch(function(){});
      return d;
    });
  }).catch(function(){return dariJaringan()});
}
/* Paper impor disimpan di IndexedDB (kuota jauh lebih besar dari localStorage).
   Kalau IndexedDB tidak tersedia, otomatis kembali memakai localStorage seperti dulu.
   Data lama di localStorage dipindahkan sekali saja saat aplikasi dibuka. */
var SAYA=null,idbOk=true,migrasiGagal=false,DB_NAMA='kihongo-jlpt',DB_TOKO='kv',antreanTulis=Promise.resolve();
function urai(t){
  if(typeof t!=='string'||!t)return [];
  try{var a=JSON.parse(t);return Array.isArray(a)?a.filter(function(p){return p&&typeof p==='object'&&typeof p.id==='string'}):[]}catch(e){return []}
}
function idbBuka(){
  return new Promise(function(ok,gagal){
    try{
      if(!window.indexedDB){gagal(new Error('IndexedDB tidak tersedia'));return}
      var r=indexedDB.open(DB_NAMA,1);
      r.onupgradeneeded=function(){if(!r.result.objectStoreNames.contains(DB_TOKO))r.result.createObjectStore(DB_TOKO)};
      r.onsuccess=function(){ok(r.result)};
      r.onerror=function(){gagal(r.error||new Error('gagal membuka IndexedDB'))};
      r.onblocked=function(){gagal(new Error('IndexedDB terblokir'))};
    }catch(e){gagal(e)}
  });
}
function idbBaca(){
  return idbBuka().then(function(db){
    return new Promise(function(ok,gagal){
      var q=db.transaction(DB_TOKO,'readonly').objectStore(DB_TOKO).get(KUNCI_SAYA);
      q.onsuccess=function(){ok(q.result)};
      q.onerror=function(){gagal(q.error)};
    }).then(function(v){db.close();return v},function(e){db.close();throw e});
  });
}
function idbTulis(teks){
  return idbBuka().then(function(db){
    return new Promise(function(ok,gagal){
      var tx=db.transaction(DB_TOKO,'readwrite');
      tx.objectStore(DB_TOKO).put(teks,KUNCI_SAYA);
      tx.oncomplete=function(){ok()};
      tx.onerror=function(){gagal(tx.error)};
      tx.onabort=function(){gagal(tx.error||new Error('penulisan dibatalkan'))};
    }).then(function(){db.close()},function(e){db.close();throw e});
  });
}
var janjiSaya=(function(){
  var ls=null;try{ls=localStorage.getItem(KUNCI_SAYA)}catch(e){}
  var lsArr=urai(ls);
  return idbBaca().then(function(teks){
    var idbArr=urai(teks),ids=Object.create(null),gabung=idbArr.slice();
    idbArr.forEach(function(p){ids[p.id]=1});
    lsArr.forEach(function(p){if(!ids[p.id]){gabung.push(p);ids[p.id]=1}});
    SAYA=gabung;
    if(ls===null)return;
    /* Ada data lama di localStorage: salin ke IndexedDB, hapus dari localStorage hanya kalau salinan sukses */
    return idbTulis(JSON.stringify(gabung)).then(function(){
      try{localStorage.removeItem(KUNCI_SAYA)}catch(e){}
    }).catch(function(){migrasiGagal=true});
  },function(){
    idbOk=false;SAYA=lsArr;
  });
})();
function paperSaya(){return Array.isArray(SAYA)?SAYA:[]}
/* Mengembalikan Promise<boolean>: true kalau tersimpan */
function simpanSaya(a){
  var sebelum=SAYA,teks=JSON.stringify(a);
  SAYA=a;
  if(!idbOk){
    try{localStorage.setItem(KUNCI_SAYA,teks);return Promise.resolve(true)}
    catch(e){SAYA=sebelum;return Promise.resolve(false)}
  }
  antreanTulis=antreanTulis.then(function(){return idbTulis(teks)}).then(function(){return true},function(){SAYA=sebelum;return false});
  return antreanTulis;
}
/* Jembatan untuk backup & restore (kode di luar blok JLPT) */
window.kihPaperSaya={
  ekspor:function(){return janjiSaya.then(function(){return antreanTulis}).then(function(){return paperSaya().length?JSON.stringify(paperSaya()):null})},
  impor:function(teks){
    return janjiSaya.then(function(){
      var arr=[];
      if(typeof teks==='string'){arr=urai(teks)}
      return simpanSaya(arr).then(function(ok){if(ok)susunPaper();return ok});
    });
  }
};
function levelGanti(){var o=muat('jlpt_level_ganti',{});return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}
function namaGanti(){var o=muat('jlpt_nama',{});return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}
function nm(p){return p._nama||p.judul}
function susunPaper(){
  var saya=paperSaya(),ids=Object.create(null),gt=levelGanti(),gn=namaGanti();
  saya.forEach(function(p){ids[p.id]=1});
  PAPER=PAPER_BAWAAN.filter(function(p){return !ids[p.id]}).concat(saya).map(function(p){
    var v=gt[p.id],q=p,nm=gn[p.id];
    if((v==='N3'||v==='N4')&&p.judul.slice(0,2)!==v)q=Object.assign({},p,{judul:v+p.judul.slice(2),_asal:p.judul.slice(0,2)});
    if(typeof nm==='string'&&nm)q=Object.assign({},q,{_nama:nm});
    return q;
  });
}
var janjiPaper=null,paperSiap=false;
function muatPaper(){
  if(janjiPaper)return janjiPaper;
  janjiPaper=Promise.all(BERKAS.map(function(n){return ambilBerkas(n).catch(function(){return null})})).then(function(h){
    return janjiSaya.then(function(){return h});
  }).then(function(h){
    PAPER_BAWAAN=h.filter(Boolean);gagalBawaan=h.length-PAPER_BAWAAN.length;
    susunPaper();
    if(gagalBawaan)janjiPaper=null;else paperSiap=true;
  });
  return janjiPaper;
}
function cekPaper(p){
  if(!p||typeof p!=='object'||Array.isArray(p))return 'isinya bukan objek paper';
  if(typeof p.id!=='string'||!p.id)return 'tidak ada "id"';
  if(typeof p.judul!=='string'||!/^N[34]( |$)/.test(p.judul))return '"judul" harus diawali N3 atau N4';
  if(!Array.isArray(p.bagian)||!p.bagian.length)return 'tidak ada "bagian"';
  for(var i=0;i<p.bagian.length;i++){
    var b=p.bagian[i];
    if(!b||typeof b.id!=='string'||typeof b.nama!=='string'||!Array.isArray(b.soal)||!b.soal.length)return 'bagian ke-'+(i+1)+' tidak lengkap (perlu id, nama, soal)';
    for(var k=0;k<b.soal.length;k++){
      var q=b.soal[k],w=b.nama+' soal ke-'+(k+1);
      if(!q||!MONDAI[q.m])return w+': jenis "m" tidak dikenal';
      if(typeof q.s!=='string'||!q.s)return w+': "s" kosong';
      if(!Array.isArray(q.o)||q.o.length<2||q.o.some(function(x){return typeof x!=='string'}))return w+': "o" harus berisi minimal 2 pilihan teks';
      if(typeof q.j!=='number'||q.j%1!==0||q.j<0||q.j>=q.o.length)return w+': "j" di luar jumlah pilihan';
    }
  }
  return null;
}
function bacaTeks(f){return new Promise(function(ok,gagal){var r=new FileReader();r.onload=function(){ok(String(r.result))};r.onerror=function(){gagal(new Error('file tidak bisa dibaca'))};r.readAsText(f)})}
function imporBerkas(fs){
  if(!fs.length)return;
  var lap=[],baru=[];
  Promise.all(fs.map(function(f){
    return bacaTeks(f).then(function(t){
      var d=JSON.parse(t.replace(/^\uFEFF/,'')),arr=Array.isArray(d)?d:[d];
      arr.forEach(function(p,i){
        var e=cekPaper(p);
        if(e)lap.push('✗ '+f.name+(arr.length>1?' (#'+(i+1)+')':'')+': '+e);else baru.push(p);
      });
    }).catch(function(e){
      lap.push('✗ '+f.name+': '+(e instanceof SyntaxError?'bukan JSON yang valid':e.message));
    });
  })).then(function(){
    var ok=0,janji=Promise.resolve();
    if(baru.length){
      var lama=paperSaya().slice();
      baru.forEach(function(p){
        var j=-1;lama.forEach(function(q,k){if(q.id===p.id)j=k});
        if(j>=0)lama[j]=p;else lama.push(p);
      });
      janji=simpanSaya(lama).then(function(sukses){
        if(sukses)ok=baru.length;
        else lap.push('✗ Penyimpanan browser penuh atau bermasalah, tidak ada yang tersimpan. Hapus paper impor yang tidak dipakai, lalu coba lagi.');
      });
    }
    return janji.then(function(){
      susunPaper();
      infoImpor=(ok?'✓ '+ok+' paper berhasil diimpor.':'')+(ok&&lap.length?'\n':'')+lap.join('\n');
      ke('kelola');
    });
  });
}
function pilihBerkas(){
  var inp=document.createElement('input');inp.type='file';inp.multiple=true;
  inp.accept='.txt,.json,text/*,application/json';
  inp.onchange=function(){imporBerkas([].slice.call(inp.files))};
  inp.click();
}
function hapusSaya(id){
  simpanSaya(paperSaya().filter(function(p){return p.id!==id})).then(function(ok){
    if(!ok)infoImpor='✗ Gagal menghapus: penyimpanan browser bermasalah.';
    susunPaper();ke('kelola');
  });
}

/* ---------- STATE ---------- */
var jl=$('jl'),isi=$('jl-isi');
var tampil='menu',sesi=null,timer=null,thn=null;
var lv=muat('jlpt_lv','N4');if(lv!=='N3'&&lv!=='N4')lv='N4';
/* Dipanggil setelah restore backup supaya paper impor dan level terbaru langsung terbaca */
window.segarkanJlpt=function(){var l=muat('jlpt_lv','N4');lv=(l==='N3'||l==='N4')?l:'N4';susunPaper()};
function kunciUrut(){return 'jlpt_urut_'+lv}
function PP(){
  var u=muat(kunciUrut(),[]);if(!Array.isArray(u))u=[];
  function idx(p){var i=u.indexOf(p.id);return i<0?1e9:i}
  return PAPER.filter(function(p){return p.judul.indexOf(lv)===0}).sort(function(a,b){var d=idx(a)-idx(b);if(d)return d;return a.judul<b.judul?-1:a.judul>b.judul?1:0})
}

function tanya(pesan,labelYa,fn){
  var o=el('div','dlgj'),k=el('div'),bt=el('div','bt');
  k.appendChild(el('div',null,pesan));
  var tdk=el('button',null,'Batal');tdk.type='button';tdk.onclick=function(){o.remove()};
  var ya=el('button','ya',labelYa||'Ya');ya.type='button';ya.onclick=function(){o.remove();fn()};
  bt.appendChild(tdk);bt.appendChild(ya);k.appendChild(bt);o.appendChild(k);jl.appendChild(o);
}
function tanyaNama(awal,fn){
  var o=el('div','dlgj'),k=el('div'),bt=el('div','bt');
  k.appendChild(el('b',null,'✎ Ganti nama'));
  var inp=document.createElement('input');inp.type='text';inp.value=awal;inp.maxLength=60;
  inp.setAttribute('aria-label','Nama baru');
  inp.style.cssText='font:inherit;font-size:18px;font-weight:700;padding:10px;border-radius:12px;border:2px solid var(--a);background:var(--kartu);color:var(--teks);min-width:0;width:100%;box-sizing:border-box';
  k.appendChild(inp);
  k.appendChild(el('div','kecil','Kosongkan lalu simpan untuk mengembalikan ke nama asli.'));
  var tdk=el('button',null,'Batal');tdk.type='button';tdk.onclick=function(){o.remove()};
  var ya=el('button','ya','Simpan');ya.type='button';
  function ok(){var v=inp.value.trim();o.remove();fn(v)}
  ya.onclick=ok;
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();ok()}});
  bt.appendChild(tdk);bt.appendChild(ya);k.appendChild(bt);o.appendChild(k);jl.appendChild(o);
  setTimeout(function(){inp.focus();inp.select()},50);
}
function gantiNama(p,v){
  var g=namaGanti();
  if(v&&v!==p.judul)g[p.id]=v;else delete g[p.id];
  simpan('jlpt_nama',g);
  susunPaper();ke('pilih');
}
function tanyaWaktu(judul,kunciW,def,fn,jml){
  var n=null;
  if(jml){n=muat(jml.kunci,jml.pilihan[0]);if(jml.pilihan.indexOf(n)<0)n=jml.pilihan[0];kunciW=jml.kw(n);def=jml.def(n)}
  function waktuTersimpan(){var sv=muat('jlpt_wkt',{});return (typeof sv[kunciW]==='number')?sv[kunciW]:def}
  var o=el('div','dlgj'),k=el('div'),bt=el('div','bt');
  k.appendChild(el('b',null,jml?'⚙ Atur latihan':'⏱ Atur waktu'));
  k.appendChild(el('div','kecil',judul));
  var cw=null;
  if(jml){
    k.appendChild(el('div','kecil','Jumlah soal'));
    cw=el('div');cw.style.cssText='display:flex;gap:6px';
    jml.pilihan.forEach(function(v){
      var c=el('button','tbk',String(v));c.type='button';c.dataset.n=v;c.style.cssText='flex:1;justify-content:center;text-align:center';
      c.onclick=function(){n=v;kunciW=jml.kw(n);def=jml.def(n);inp.value=waktuTersimpan();segarJml();buatPreset()};
      cw.appendChild(c);
    });
    k.appendChild(cw);
  }
  function segarJml(){if(!cw)return;Array.prototype.forEach.call(cw.children,function(c){var on=parseInt(c.dataset.n,10)===n;c.style.borderColor=on?'var(--a)':'';c.style.color=on?'var(--a2)':'';c.style.fontWeight=on?'800':''})}
  k.appendChild(el('div','kecil','Waktu'));
  var row=el('div');row.style.cssText='display:flex;align-items:center;gap:8px';
  var inp=document.createElement('input');inp.type='number';inp.inputMode='numeric';inp.min=0;inp.max=300;inp.value=waktuTersimpan();
  inp.style.cssText='flex:1;min-width:0;font:inherit;font-size:20px;font-weight:800;text-align:center;padding:10px;border-radius:12px;border:2px solid var(--a);background:var(--kartu);color:var(--teks)';
  row.appendChild(inp);row.appendChild(el('span','kecil','menit'));k.appendChild(row);
  var pw=el('div');pw.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
  function buatPreset(){
    pw.textContent='';
    var pre=[def,5,10,15,20,30].filter(function(v,i,a){return a.indexOf(v)===i}).sort(function(a,b){return a-b});
    pre.forEach(function(v){var c=el('button','tbk',v===def?v+' (standar)':String(v));c.type='button';c.onclick=function(){inp.value=v};pw.appendChild(c)});
    var nol=el('button','tbk','Tanpa batas');nol.type='button';nol.onclick=function(){inp.value=0};pw.appendChild(nol);
  }
  buatPreset();segarJml();
  k.appendChild(pw);
  k.appendChild(el('div','kecil','Isi 0 untuk tanpa batas (waktu tetap dihitung naik). Pilihanmu diingat untuk kuis ini.'));
  var tdk=el('button',null,'Batal');tdk.type='button';tdk.onclick=function(){o.remove()};
  var ya=el('button','ya','Mulai');ya.type='button';
  ya.onclick=function(){
    var v=parseInt(inp.value,10);if(isNaN(v))v=def;v=Math.max(0,Math.min(300,v));
    var m=muat('jlpt_wkt',{});m[kunciW]=v;simpan('jlpt_wkt',m);
    if(jml)simpan(jml.kunci,n);
    o.remove();fn(v,n);
  };
  bt.appendChild(tdk);bt.appendChild(ya);k.appendChild(bt);o.appendChild(k);jl.appendChild(o);
}
function wktTeks(){return sesi.batas?fm(sisaDetik()):fm((Date.now()-sesi.t0)/1000)}
function wktHabis(){return !!sesi.batas&&sisaDetik()<=60}
function stopTimer(){if(timer){clearInterval(timer);timer=null}}
function sisaDetik(){return Math.max(0,Math.ceil(sesi.batas-(Date.now()-sesi.t0)/1000))}

function isiStem(w,s){
  s.split(/(【[^】]*】|★|＿+|[(（]\s*[)）])/g).forEach(function(p){
    if(!p)return;
    if(p.charAt(0)==='【')w.appendChild(el('u',null,p.slice(1,-1)));
    else if(p==='★')w.appendChild(el('span','kosong bintang','★'));
    else if(/^＿+$/.test(p)||/^[(（]\s*[)）]$/.test(p))w.appendChild(el('span','kosong',' '));
    else w.appendChild(document.createTextNode(p));
  });
}
function isiTeks(w,s){if(!s.t)return;var d=el('div','teks');isiStem(d,s.t);w.appendChild(d)}
function isiTeksLipat(w,s,prev){if(!s.t||(prev&&prev.t===s.t))return;var d=el('details','teksl');d.appendChild(el('summary',null,'📖 Lihat teks bacaan'));var b=el('div','teks');isiStem(b,s.t);d.appendChild(b);w.appendChild(d)}
function isiTeksAcak(w,s,prev){if(!s.t)return;if(prev&&prev.t===s.t)isiTeksLipat(w,s,null);else isiTeks(w,s)}
function getar(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}
function catat(i){
  if(!sesi||sesi.dc[i])return;sesi.dc[i]=1;
  var d=(Date.now()-sesi.tS)/1000;
  try{window.catatModul&&window.catatModul('📝 JLPT',d,60)}catch(e){}
}

/* ---------- NAVIGASI ---------- */
var lvPil=null;
function animLevel(arah){
  if(gerakMatiJl())return;
  isi.classList.remove('g-kanan','g-kiri');
  void isi.offsetWidth;
  isi.classList.add('g-'+arah);
  clearTimeout(isi._gt);
  isi._gt=setTimeout(function(){isi.classList.remove('g-kanan','g-kiri')},900);
}
var LV={menu:0,kelola:1,pilih:1,acakpilih:1,tahun:2,soal:3,hasil:3};
function gerakMatiJl(){try{return window.matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}}
function animIsi(arah){
  if(gerakMatiJl())return;
  isi.classList.remove('a-maju','a-mundur');
  void isi.offsetWidth;
  isi.classList.add('a-'+arah);
  clearTimeout(isi._at);
  isi._at=setTimeout(function(){isi.classList.remove('a-maju','a-mundur')},950);
}
function ke(v){
  if(v!=='soal')stopTimer();
  var lama=tampil;
  tampil=v;render();jl.scrollTop=0;
  if(lama!==v)animIsi((LV[v]||0)>=(LV[lama]||0)?'maju':'mundur');
}
function render(){
  isi.textContent='';
  if(tampil==='menu')vMenu();
  else if(tampil==='pilih')vPilih();
  else if(tampil==='acakpilih')vAcakPilih();
  else if(tampil==='tahun')vTahun();
  else if(tampil==='soal')vSoal();
  else if(tampil==='hasil')vHasil();
  else if(tampil==='kelola')vKelola();
}
function mintaPaper(){
  tampil='menu';isi.textContent='';
  isi.appendChild(el('div','kecil','Memuat soal…'));
  janjiPaper=null;
  muatPaper().then(function(){if(!jl.hidden)ke('menu')});
}
function bukaJl(){
  sesi=null;clearTimeout(jl._tk);jl.classList.remove('menutup');jl.hidden=false;
  try{history.pushState({jl:1},'')}catch(e){}
  if(paperSiap){ke('menu');return}
  if(janjiPaper){
    tampil='menu';isi.textContent='';
    isi.appendChild(el('div','kecil','Memuat soal…'));
    janjiPaper.then(function(){if(!jl.hidden)ke('menu')});
    return;
  }
  mintaPaper();
}
function tutupJl(){
  stopTimer();sesi=null;
  if(jl.hidden||jl.classList.contains('menutup'))return;
  if(gerakMatiJl()){jl.hidden=true;return}
  jl.classList.add('menutup');
  jl._tk=setTimeout(function(){jl.classList.remove('menutup');jl.hidden=true},260);
}
window.addEventListener('popstate',function(e){
  if(jl.hidden)return;
  e.stopImmediatePropagation();
  if(tampil==='menu'){tutupJl();return}
  try{history.pushState({jl:1},'')}catch(x){}
  if(tampil==='soal'){tanya('Keluar dari sesi ini? Hasilnya tidak disimpan.','Keluar',function(){ke('menu')});return}
  if(tampil==='tahun'){ke('pilih');return}
  ke('menu');
},true);

/* ---------- MENU ---------- */
function vMenu(){
  var a=el('div','atas'),b=el('button','tbk','‹ Beranda');b.type='button';
  b.onclick=function(){try{history.back()}catch(e){tutupJl()}};
  var kl=el('button','tbk','+ Kelola');kl.type='button';kl.onclick=function(){ke('kelola')};
  a.appendChild(b);a.appendChild(el('b',null,'📝 JLPT'));a.appendChild(kl);
  isi.appendChild(a);
  var lr=el('div','segj'),dari=lvPil||lv,pil=el('i','segj-pil'),tbs=[];
  pil.style.transform=dari==='N4'?'translateX(100%)':'none';
  lr.appendChild(pil);
  ['N3','N4'].forEach(function(x){
    var q=el('button','segj-b'+(dari===x?' on':''));q.type='button';q.textContent=x;tbs.push([x,q]);
    q.onclick=function(){
      if(lv===x)return;
      var arah=x==='N4'?'kanan':'kiri';
      lv=x;simpan('jlpt_lv',x);getar(10);
      ke('menu');animLevel(arah);
    };
    lr.appendChild(q);
  });
  if(dari!==lv){
    requestAnimationFrame(function(){requestAnimationFrame(function(){
      pil.style.transform=lv==='N4'?'translateX(100%)':'none';
      tbs.forEach(function(t){t[1].classList.toggle('on',t[0]===lv)});
    })});
  }
  lvPil=lv;
  isi.appendChild(lr);
  var m=el('div','menu');
  function kartu(j,s,fn){var k=el('button','kj');k.type='button';k.appendChild(el('b',null,j));k.appendChild(el('span',null,s));k.onclick=fn;m.appendChild(k)}
  kartu('📝 Simulasi JLPT','Soal asli per tahun · ada timer seperti ujian · skor per jenis soal',function(){ke('pilih')});
  kartu('🎲 Latihan Acak','Pilih 10, 15, atau 20 soal acak dari semua paper · waktu bisa diatur · bunpou atau mojigoi',function(){ke('acakpilih')});
  isi.appendChild(m);
  var saya=paperSaya();
  if(gagalBawaan&&(gagalBawaan<BERKAS.length||!saya.length)){
    isi.appendChild(el('div','kecil',gagalBawaan+' dari '+BERKAS.length+' paper bawaan tidak ditemukan di hosting. Kamu bisa memasukkannya lewat + Kelola.'));
    var mu=el('button','kj');mu.type='button';mu.appendChild(el('b',null,'↻ Muat ulang soal bawaan'));mu.onclick=mintaPaper;isi.appendChild(mu);
  }
  var r=muat('jlpt_riwayat',[]);
  if(r.length){var l=r[r.length-1];isi.appendChild(el('div','kecil','Terakhir: '+l.jud+' · '+l.skor+' / '+l.total))}
  isi.appendChild(el('div','kecil','Soal diambil dari paper JLPT '+lv+' lama. Teks hasil scan sudah dikoreksi manual, dan beberapa soal yang terlalu rusak tidak disertakan. Paper N4 2023-07 dan 2024-07 serta paper N3 tidak punya kunci resmi: jawabannya dikerjakan AI, jadi kalau ada yang terasa janggal, bisa saja keliru.'));
}
/* ---------- KELOLA (impor + daftar paper impor) ---------- */
function vKelola(){
  var a=el('div','atas'),b=el('button','tbk','‹');b.type='button';b.onclick=function(){ke('menu')};
  a.appendChild(b);a.appendChild(el('b',null,'+ Kelola'));a.appendChild(el('span','kecil',' '));
  isi.appendChild(a);
  var m=el('div','menu'),k=el('button','kj');k.type='button';
  k.appendChild(el('b',null,'📥 Impor Paper'));k.appendChild(el('span',null,'Pilih file soal .txt dari HP · boleh banyak sekaligus'));
  k.onclick=pilihBerkas;m.appendChild(k);isi.appendChild(m);
  if(infoImpor){var ii=el('div','kecil',infoImpor);ii.style.whiteSpace='pre-line';isi.appendChild(ii);infoImpor=''}
  var saya=paperSaya();
  isi.appendChild(el('div','kecil',saya.length?'Paper impor kamu ('+saya.length+'):':'Belum ada paper impor.'));
  var stt=!idbOk?'💾 Penyimpanan paper: localStorage (IndexedDB tidak tersedia, kuota terbatas ±5 MB)'
    :(migrasiGagal?'⚠ IndexedDB aktif, tapi pemindahan data lama belum berhasil. Data tetap aman di localStorage dan akan dicoba lagi saat aplikasi dibuka.'
    :'💾 Penyimpanan paper: IndexedDB ✓ (kuota besar)');
  var stEl=el('div','kecil',stt);stEl.style.marginTop='6px';isi.appendChild(stEl);
  saya.forEach(function(p){
    var n=0;p.bagian.forEach(function(bg){n+=bg.soal.length});
    var pe=PAPER.filter(function(x){return x.id===p.id})[0]||p;
    var r=el('div');r.style.cssText='display:flex;align-items:center;gap:8px;margin:4px 0;background:var(--kartu);border:1px solid var(--garis);border-radius:14px;padding:6px 6px 6px 14px';
    var t=el('span',null,pe.judul+' · '+n+' soal');t.style.cssText='flex:1;font-size:15px';
    var h=el('button','tbk','✕');h.type='button';h.setAttribute('aria-label','Hapus '+p.judul);
    h.onclick=function(){tanya('Hapus paper impor '+p.judul+'?','Hapus',function(){hapusSaya(p.id)})};
    r.appendChild(t);r.appendChild(h);isi.appendChild(r);
  });
}
function simpanUrut(wadah){
  simpan(kunciUrut(),[].slice.call(wadah.children).map(function(x){return x.dataset.id}));
}
function mulaiGeserPaper(e,baris,wadah){
  e.preventDefault();
  baris.classList.add('diseret');
  function gerak(ev){
    var lain=[].slice.call(wadah.children).filter(function(x){return x!==baris});
    var sesudah=lain.find(function(x){var k=x.getBoundingClientRect();return ev.clientY<k.top+k.height/2});
    if(sesudah){if(baris.nextElementSibling!==sesudah)wadah.insertBefore(baris,sesudah)}
    else if(wadah.lastElementChild!==baris)wadah.appendChild(baris);
    if(ev.clientY<80)jl.scrollTop-=12;
    else if(ev.clientY>window.innerHeight-80)jl.scrollTop+=12;
  }
  function selesai(){
    document.removeEventListener('pointermove',gerak);
    document.removeEventListener('pointerup',selesai);
    document.removeEventListener('pointercancel',selesai);
    baris.classList.remove('diseret');
    simpanUrut(wadah);
  }
  document.addEventListener('pointermove',gerak);
  document.addEventListener('pointerup',selesai);
  document.addEventListener('pointercancel',selesai);
}
var infoPilih=null;
function pindahLevel(p){
  var asal=p._asal||p.judul.slice(0,2),tj=p.judul.slice(0,2)==='N4'?'N3':'N4',gt=levelGanti();
  if(tj===asal)delete gt[p.id];else gt[p.id]=tj;
  simpan('jlpt_level_ganti',gt);
  susunPaper();
  infoPilih={t:'✓ '+nm(p)+' dipindahkan ke '+tj+'.',lv:tj};
  ke('pilih');
}
function vPilih(){
  var a=el('div','atas'),b=el('button','tbk','‹');b.type='button';b.onclick=function(){ke('menu')};
  a.appendChild(b);a.appendChild(el('b',null,'Simulasi JLPT'));a.appendChild(el('span','kecil',' '));
  isi.appendChild(a);
  if(infoPilih){
    isi.appendChild(el('div','kecil',infoPilih.t));
    var lh=el('button','tbk','Lihat daftar '+infoPilih.lv);lh.type='button';
    lh.onclick=(function(x){return function(){lv=x;simpan('jlpt_lv',x);ke('pilih')}})(infoPilih.lv);
    isi.appendChild(lh);infoPilih=null;
  }
  var m=el('div','menu');
  PP().forEach(function(p){
    var r=el('div','bp');r.dataset.id=p.id;
    var h=el('button','gsr','≡');h.type='button';
    h.setAttribute('aria-label','Geser untuk mengubah urutan '+nm(p));
    h.addEventListener('pointerdown',function(e){mulaiGeserPaper(e,r,m)});
    h.addEventListener('keydown',function(e){
      var d=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0;if(!d)return;
      e.preventDefault();
      var t=d<0?r.previousElementSibling:r.nextElementSibling;if(!t)return;
      if(d<0)m.insertBefore(r,t);else m.insertBefore(t,r);
      simpanUrut(m);h.focus();
    });
    var k=el('button','kj');k.type='button';
    var tot=0;p.bagian.forEach(function(bg){tot+=bg.soal.length});
    k.appendChild(el('b',null,nm(p)));
    k.appendChild(el('span',null,tot+' soal · '+p.bagian.map(function(bg){return bg.nama.split(' (')[0]}).join(' + ')+(p._asal?' · asalnya '+p._asal:'')));
    k.onclick=function(){thn=p;ke('tahun')};
    var tj=p.judul.slice(0,2)==='N4'?'N3':'N4';
    var pb=el('button','pdh','📂');pb.type='button';
    pb.setAttribute('aria-label','Pindahkan '+nm(p)+' ke '+tj);
    pb.onclick=function(){tanya('Pindahkan "'+nm(p)+'" ke '+tj+'? Soalnya tidak berubah, hanya masuk ke daftar '+tj+'.','Pindahkan',function(){pindahLevel(p)})};
    var tt=el('button','tt','⋮');tt.type='button';tt.setAttribute('aria-label','Opsi '+nm(p));
    tt.onclick=function(){r.classList.toggle('buka-opsi')};
    var eb=el('button','pdh','✎');eb.type='button';eb.setAttribute('aria-label','Ganti nama '+nm(p));
    eb.onclick=function(){tanyaNama(nm(p),function(v){gantiNama(p,v)})};
    r.appendChild(h);r.appendChild(k);r.appendChild(eb);r.appendChild(pb);r.appendChild(tt);m.appendChild(r);
  });
  isi.appendChild(m);
  isi.appendChild(el('div','kecil','Pilih tahun dulu, lalu pilih Mojigoi atau Bunpou. Semua soal tampil sekaligus (scroll) dengan timer seperti ujian. Tahan ≡ lalu geser untuk mengubah urutan. Ketuk ⋮ untuk mengganti nama (✎) atau memindahkan paper ke level lain (📂) kalau salah kelompok.'));
  var u=muat(kunciUrut(),[]);
  if(Array.isArray(u)&&u.length){
    var rs=el('button','tbk','↺ Kembalikan urutan awal');rs.type='button';
    rs.onclick=function(){simpan(kunciUrut(),[]);ke('pilih')};
    isi.appendChild(rs);
  }
}
function vTahun(){
  var a=el('div','atas'),b=el('button','tbk','‹');b.type='button';b.onclick=function(){ke('pilih')};
  a.appendChild(b);a.appendChild(el('b',null,nm(thn)));a.appendChild(el('span','kecil',' '));
  isi.appendChild(a);
  var m=el('div','menu');
  thn.bagian.forEach(function(bg){
    var k=el('button','kj');k.type='button';
    k.appendChild(el('b',null,bg.nama));
    k.appendChild(el('span',null,bg.soal.length+' soal · standar '+bg.menit+' menit (bisa diatur)'));
    k.onclick=function(){var jd=nm(thn)+' · '+bg.nama.split(' (')[0];tanyaWaktu(jd+' · '+bg.soal.length+' soal','sim|'+thn.judul+'|'+bg.id,bg.menit,function(mnt){mulai('sim',jd,bg.soal,mnt)})};
    m.appendChild(k);
  });
  isi.appendChild(m);
  isi.appendChild(el('div','kecil','Waktu bisa diatur sebelum mulai. Timer jalan terus sampai kamu menekan Selesai atau waktu habis. Hasil dan penjelasan muncul di akhir.'));
}

/* ---------- SESI SOAL ---------- */
function mulai(mode,judul,soal,menit){
  if(!soal.length)return;
  sesi={mode:mode,judul:judul,soal:soal,i:0,
    jaw:soal.map(function(){return -1}),
    urut:soal.map(function(){var a=[0,1,2,3];return mode==='sim'?a:acak(a)}),
    kunci:soal.map(function(){return false}),
    dc:{},t0:Date.now(),tS:Date.now(),batas:(menit||0)*60};
  ke('soal');
  timer=setInterval(function(){
    var w=$('jl-wkt');
    if(w){w.textContent=wktTeks();w.classList.toggle('habis',wktHabis())}
    if(sesi.batas&&sisaDetik()<=0){stopTimer();selesai(true)}
  },1000);
}
function benar(i){var s=sesi.soal[i],p=sesi.jaw[i];return p>=0&&sesi.urut[i][p]===s.j}
function vSoal(){
  if(sesi.mode==='acak'||sesi.mode==='sim')return vAcak();
  var st=jl.scrollTop;
  var i=sesi.i,s=sesi.soal[i],n=sesi.soal.length,sim=sesi.mode==='sim',u=sesi.urut[i];
  var a=el('div','atas'),x=el('button','tbk','✕');x.type='button';
  x.onclick=function(){tanya('Keluar dari sesi ini? Hasilnya tidak disimpan.','Keluar',function(){ke('menu')})};
  a.appendChild(x);a.appendChild(el('b',null,(i+1)+' / '+n));
  if(sim){var w=el('span','wkt'+(wktHabis()?' habis':''),wktTeks());w.id='jl-wkt';a.appendChild(w)}
  else a.appendChild(el('span','kecil',' '));
  isi.appendChild(a);
  var bar=el('div','bar'),bi=el('i');bi.style.width=((i+1)/n*100)+'%';bar.appendChild(bi);isi.appendChild(bar);
  isi.appendChild(el('div','kecil',MONDAI[s.m].nama+' · '+MONDAI[s.m].ins));
  isiTeks(isi,s);var sw=el('div','stem');isiStem(sw,s.s);isi.appendChild(sw);
  var ow=el('div','opsi'),kunci=sesi.kunci[i];
  u.forEach(function(orig,pos){
    var b=el('button','op',(pos+1)+'. '+s.o[orig]);b.type='button';
    if(sim){if(sesi.jaw[i]===pos)b.classList.add('pilih')}
    else if(kunci){
      b.disabled=true;
      if(orig===s.j)b.classList.add('benar');
      else if(sesi.jaw[i]===pos)b.classList.add('salah');
    }
    b.onclick=function(){
      if(sim){sesi.jaw[i]=pos;vSoal()}
      else if(!sesi.kunci[i]){sesi.jaw[i]=pos;sesi.kunci[i]=true;catat(i);getar(orig===s.j?15:[25,50,25]);vSoal()}
    };
    ow.appendChild(b);
  });
  isi.appendChild(ow);
  if(!sim&&kunci){
    var pg=el('div','peng');
    pg.appendChild(el('b',null,benar(i)?'✓ Benar':'✗ Belum tepat'));
    pg.appendChild(document.createTextNode(s.p||''));
    isi.appendChild(pg);
  }
  var nv=el('div','nav'),last=i===n-1;
  if(sim){
    var pv=el('button','tbk','‹');pv.type='button';pv.disabled=i===0;
    pv.onclick=function(){catat(i);sesi.i--;sesi.tS=Date.now();vRe()};nv.appendChild(pv);
  }
  var nx=el('button','utama',last?'Selesai':'Lanjut ›');nx.type='button';
  if(!sim&&!kunci)nx.disabled=true;
  nx.onclick=function(){
    catat(i);
    if(last){
      var kosong=sim?sesi.jaw.filter(function(v){return v<0}).length:0;
      if(kosong){tanya('Masih ada '+kosong+' soal belum dijawab. Selesai sekarang?','Selesai',function(){selesai(false)});return}
      selesai(false);
    }else{sesi.i++;sesi.tS=Date.now();vRe(true)}
  };
  nv.appendChild(nx);isi.appendChild(nv);
  if(!sesi._baru)jl.scrollTop=st;sesi._baru=false;
}
function vRe(atas){sesi._baru=true;render();jl.scrollTop=0;animIsi(atas?'maju':'mundur')}

/* ---------- HASIL ---------- */
function selesai(habis){
  if(!sesi||sesi.hasil)return;
  stopTimer();
  jl.querySelectorAll('.dlgj').forEach(function(d){d.remove()});
  var n=sesi.soal.length,ok=0,per={},salah=[];
  sesi.soal.forEach(function(s,i){
    var t=per[s.m]||(per[s.m]={b:0,n:0});t.n++;
    if(benar(i)){ok++;t.b++}else salah.push(i);
  });
  var durasi=Math.round((Date.now()-sesi.t0)/1000);
  if(sesi.mode!=='lat'){try{window.catatModul&&window.catatModul('📝 JLPT',durasi,60*sesi.soal.length)}catch(e){}}
  var stat=muat('jlpt_stat',{});
  Object.keys(per).forEach(function(k){var t=stat[k]||(stat[k]={b:0,n:0});t.b+=per[k].b;t.n+=per[k].n});
  simpan('jlpt_stat',stat);
  if(sesi.mode!=='lat'){
    var r=muat('jlpt_riwayat',[]);
    r.push({t:new Date().toISOString(),jud:sesi.judul,skor:ok,total:n});
    simpan('jlpt_riwayat',r.slice(-20));
  }
  sesi.hasil={ok:ok,n:n,per:per,salah:salah,durasi:durasi,habis:!!habis};
  ke('hasil');
}
function vHasil(){
  if(sesi.mode==='acak'||sesi.mode==='sim')return vHasilAcak();
  var h=sesi.hasil;
  var a=el('div','atas'),b=el('button','tbk','‹ Menu');b.type='button';b.onclick=function(){ke('menu')};
  a.appendChild(b);a.appendChild(el('b',null,sesi.judul));a.appendChild(el('span','kecil',' '));
  isi.appendChild(a);
  var t=el('div','tengah');
  t.appendChild(el('div','kecil',h.habis?'Waktu habis':'Selesai'));
  t.appendChild(el('div','skor',h.ok+' / '+h.n));
  t.appendChild(el('div','kecil',Math.round(h.ok/h.n*100)+'% benar · waktu '+fm(h.durasi)));
  isi.appendChild(t);
  isi.appendChild(el('h3',null,'Per jenis soal'));
  var br=el('div','brs');
  Object.keys(h.per).forEach(function(k){
    var p=h.per[k],row=el('div','r');
    row.appendChild(el('span',null,MONDAI[k].nama));row.appendChild(el('span',null,p.b+' / '+p.n));
    br.appendChild(row);
    var bar=el('div','bar'),bi=el('i');bi.style.width=(p.b/p.n*100)+'%';bar.appendChild(bi);br.appendChild(bar);
  });
  isi.appendChild(br);
  if(h.salah.length){
    isi.appendChild(el('h3',null,'Soal yang salah ('+h.salah.length+')'));
    h.salah.forEach(function(i){
      var s=sesi.soal[i],k=el('div','salahkartu');
      isiTeksLipat(k,s,null);var q=el('div','q');isiStem(q,(i+1)+'. '+s.s);k.appendChild(q);
      var j=el('div','j'),p=sesi.jaw[i];
      var x=el('span','x',p<0?'Tidak dijawab':'Jawabanmu: '+s.o[sesi.urut[i][p]]);
      j.appendChild(x);j.appendChild(document.createElement('br'));
      j.appendChild(el('span','v','Benar: '+s.o[s.j]));
      k.appendChild(j);
      if(s.p)k.appendChild(el('div','kecil',s.p));
      isi.appendChild(k);
    });
  }
  var nv=el('div','nav');
  if(h.salah.length){
    var u=el('button','utama','Ulangi yang salah');u.type='button';
    u.onclick=function(){mulai('lat','Ulangi soal salah',h.salah.map(function(i){return sesi.soal[i]}),0)};
    nv.appendChild(u);
  }
  var sl=el('button',h.salah.length?'tbk':'utama','Selesai');sl.type='button';
  if(h.salah.length)sl.style.flex='0 0 110px';
  sl.onclick=function(){ke('menu')};nv.appendChild(sl);
  isi.appendChild(nv);
}

/* ---------- LATIHAN ACAK ---------- */
function semuaBagian(id){var o=[];PP().forEach(function(p){p.bagian.forEach(function(b){if(b.id===id)o=o.concat(b.soal)})});return o}
function mulaiAcak(kind){
  var pool=semuaBagian(kind==='bunpou'?'bunpou':'kosakata');
  var jd=kind==='bunpou'?'Latihan Acak Bunpou':'Latihan Acak Mojigoi';
  tanyaWaktu(jd,'acak|'+kind,10,function(mnt,jum){
    mulai('acak',jd+' · '+jum+' soal',acak(pool).slice(0,jum),mnt);
    sesi.kind=kind;
  },{pilihan:[10,15,20],kunci:'jlpt_acak_jml',kw:function(n){return n===10?'acak|'+kind:'acak|'+kind+'|'+n},def:function(n){return n}});
}
function vAcakPilih(){
  var a=el('div','atas'),b=el('button','tbk','‹');b.type='button';b.onclick=function(){ke('menu')};
  a.appendChild(b);a.appendChild(el('b',null,'🎲 Latihan Acak'));a.appendChild(el('span','kecil',' '));
  isi.appendChild(a);
  var m=el('div','menu');
  function kartu(j,sb,fn){var k=el('button','kj');k.type='button';k.appendChild(el('b',null,j));k.appendChild(el('span',null,sb));k.onclick=fn;m.appendChild(k)}
  kartu('文法 Latihan Acak Bunpou','10 / 15 / 20 soal dari '+semuaBagian('bunpou').length+' soal tata bahasa',function(){mulaiAcak('bunpou')});
  kartu('文字・語彙 Latihan Acak Mojigoi','10 / 15 / 20 soal dari '+semuaBagian('kosakata').length+' soal kanji & kosakata',function(){mulaiAcak('kosakata')});
  isi.appendChild(m);
  isi.appendChild(el('div','kecil','Soal diambil acak dari semua paper. Semua soal tampil sekaligus (scroll), jumlah soal dan waktu bisa diatur sebelum mulai (standar 1 menit per soal). Penjelasan muncul setelah kamu menekan Selesai.'));
}
function vAcak(){
  var n=sesi.soal.length;
  var a=el('div','atas lengket'),x=el('button','tbk','✕');x.type='button';
  x.onclick=function(){tanya('Keluar dari sesi ini? Hasilnya tidak disimpan.','Keluar',function(){ke('menu')})};
  var done=sesi.jaw.filter(function(v){return v>=0}).length;
  var cnt=el('b',null,done+' / '+n+' terjawab');a.appendChild(x);a.appendChild(cnt);
  var w=el('span','wkt'+(wktHabis()?' habis':''),wktTeks());w.id='jl-wkt';a.appendChild(w);
  isi.appendChild(a);
  isi.appendChild(el('div','kecil',sesi.judul));
  sesi.soal.forEach(function(s,i){
    var k=el('div','kartuacak');
    k.appendChild(el('div','kecil',MONDAI[s.m].nama+' · '+MONDAI[s.m].ins));
    isiTeksAcak(k,s,i>0?sesi.soal[i-1]:null);var sw=el('div','stem');isiStem(sw,(i+1)+'. '+s.s);k.appendChild(sw);
    var ow=el('div','opsi');
    sesi.urut[i].forEach(function(orig,pos){
      var b=el('button','op',(pos+1)+'. '+s.o[orig]);b.type='button';
      if(sesi.jaw[i]===pos)b.classList.add('pilih');
      b.onclick=function(){
        sesi.jaw[i]=pos;
        Array.prototype.forEach.call(ow.children,function(c,ix){c.classList.toggle('pilih',ix===pos)});
        b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');
        cnt.textContent=sesi.jaw.filter(function(v){return v>=0}).length+' / '+n+' terjawab';
        getar(12);
      };
      ow.appendChild(b);
    });
    k.appendChild(ow);isi.appendChild(k);
  });
  var nv=el('div','nav'),sl=el('button','utama','Selesai');sl.type='button';
  sl.onclick=function(){
    var kosong=sesi.jaw.filter(function(v){return v<0}).length;
    if(kosong)tanya('Masih ada '+kosong+' soal belum dijawab. Selesai sekarang?','Selesai',function(){selesai(false)});
    else selesai(false);
  };
  nv.appendChild(sl);isi.appendChild(nv);
}
function vHasilAcak(){
  var h=sesi.hasil;
  var a=el('div','atas'),b=el('button','tbk','‹ Menu');b.type='button';b.onclick=function(){ke('menu')};
  a.appendChild(b);a.appendChild(el('b',null,sesi.judul));a.appendChild(el('span','kecil',' '));
  isi.appendChild(a);
  var t=el('div','tengah');
  t.appendChild(el('div','kecil',h.habis?'Waktu habis':'Selesai'));
  t.appendChild(el('div','skor',h.ok+' / '+h.n));
  t.appendChild(el('div','kecil',Math.round(h.ok/h.n*100)+'% benar · waktu '+fm(h.durasi)));
  isi.appendChild(t);
  sesi.soal.forEach(function(s,i){
    var ok=benar(i),k=el('div','kartuacak '+(ok?'ok':'no')),hd=el('div','qh');
    hd.appendChild(el('span',null,ok?'✅':'❌'));
    isiTeksLipat(k,s,i>0?sesi.soal[i-1]:null);var q=el('div','q');isiStem(q,(i+1)+'. '+s.s);hd.appendChild(q);k.appendChild(hd);
    var pil=sesi.jaw[i]>=0?sesi.urut[i][sesi.jaw[i]]:-1;
    s.o.forEach(function(tx,orig){
      var cls='ro',pre='· ',suf='';
      if(orig===s.j){cls+=' v';pre='✓ '}
      else if(orig===pil){cls+=' x';pre='✗ ';suf='  (jawabanmu)'}
      k.appendChild(el('div',cls,pre+tx+suf));
    });
    if(pil<0)k.appendChild(el('div','kecil','Tidak dijawab'));
    if(s.p){var pg=el('div','peng');pg.appendChild(el('b',null,'💡 Penjelasan'));pg.appendChild(document.createTextNode(s.p));k.appendChild(pg)}
    isi.appendChild(k);
  });
  var nv=el('div','nav');
  var sim=sesi.mode==='sim',u=el('button','utama',sim?'Ulangi':'Acak lagi');u.type='button';u.onclick=function(){if(sim)mulai('sim',sesi.judul,sesi.soal,sesi.batas/60);else mulaiAcak(sesi.kind)};nv.appendChild(u);
  var sl=el('button','tbk','Menu');sl.type='button';sl.style.flex='0 0 90px';sl.onclick=function(){ke('menu')};nv.appendChild(sl);
  isi.appendChild(nv);
}

/* ---------- KARTU DI BERANDA ---------- */
var kt=document.createElement('button');kt.type='button';kt.id='btn-jlpt-n4';kt.className='kartu-wadah-bandel';
var d=document.createElement('div'),bb=document.createElement('b'),sm=document.createElement('small');
bb.textContent='📝 JLPT';sm.textContent='Latihan N3 & N4';
d.appendChild(bb);d.appendChild(sm);kt.appendChild(d);kt.onclick=bukaJl;
$('baris-jlpt').prepend(kt);
})();
