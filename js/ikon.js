(function(){
var PETA={"📝": "dok", "🔩": "baut", "🧾": "struk", "🎲": "dadu", "📁": "folder", "📂": "folder-buka", "🗂": "folder-buka", "📇": "indeks", "🔥": "api", "✎": "pensil", "✍": "pensil", "✒": "pensil", "🖌": "kuas", "💾": "simpan", "🧩": "puzzle", "🔊": "suara", "🔇": "bisu", "🔀": "acak", "🔍": "cari", "⚙": "gir", "⚠": "awas", "🚩": "bendera", "👍": "jempol", "📚": "buku-tumpuk", "❌": "silang", "✅": "centang", "⬇": "unduh", "⬆": "unggah", "⏸": "jeda", "⏱": "stopwatch", "⚡": "petir", "🐢": "kura", "🏆": "piala", "✂": "gunting", "⎘": "salin", "🗑": "sampah", "🗓": "kalender", "📅": "kalender", "🏠": "rumah", "📖": "buku", "📥": "masuk", "💡": "lampu", "🈁": "kanji", "▶": "main", "▾": "bawah", "▴": "atas", "↩": "balik", "↻": "ulang", "↺": "ulang", "⌫": "hapus", "☐": "kotak", "☑": "kotak-v", "😌": "senyum", "👏": "kilau", "🎩": "topi", "💪": "api", "🤝": "hati", "🎯": "target", "👻": "hantu"};
var POLA='(📝|🔩|🧾|🎲|📁|📂|🗂|📇|🔥|✎|✍|✒|🖌|💾|🧩|🔊|🔇|🔀|🔍|⚙|⚠|🚩|👍|📚|❌|✅|⬇|⬆|⏸|⏱|⚡|🐢|🏆|✂|⎘|🗑|🗓|📅|🏠|📖|📥|💡|🈁|▶|▾|▴|↩|↻|↺|⌫|☐|☑|😌|👏|🎩|💪|🤝|🎯|👻)\uFE0F?';
var CEK=new RegExp(POLA),SEMUA=new RegExp(POLA,'g');
var LEWATI={SCRIPT:1,STYLE:1,TEXTAREA:1,OPTION:1,TITLE:1,NOSCRIPT:1,SELECT:1,INPUT:1,CANVAS:1};
function ganti(n){
  var t=n.nodeValue;
  if(!t||!CEK.test(t))return;
  var p=n.parentNode;
  if(!p||LEWATI[p.nodeName]||p.namespaceURI!=='http://www.w3.org/1999/xhtml')return;
  var frag=document.createDocumentFragment(),akhir=0,m;
  SEMUA.lastIndex=0;
  while((m=SEMUA.exec(t))){
    if(m.index>akhir)frag.appendChild(document.createTextNode(t.slice(akhir,m.index)));
    var ik=document.createElement('i');ik.className='ik ik-'+PETA[m[1]];ik.setAttribute('aria-hidden','true');ik.setAttribute('data-e',m[0]);
    frag.appendChild(ik);akhir=m.index+m[0].length;
  }
  if(akhir<t.length)frag.appendChild(document.createTextNode(t.slice(akhir)));
  p.replaceChild(frag,n);
}
function telusuri(akar){
  if(akar.nodeType===3){ganti(akar);return}
  if(akar.nodeType!==1||LEWATI[akar.nodeName])return;
  var w=document.createTreeWalker(akar,NodeFilter.SHOW_TEXT,null),daftar=[],n;
  while((n=w.nextNode()))daftar.push(n);
  daftar.forEach(ganti);
}
function warnaAktif(){try{return localStorage.getItem('kotoba_ikon_warna')==='1'}catch(e){return false}}
function terapkanIkon(){document.body.classList.toggle('ikon-warna',warnaAktif())}
function mulai(){
  terapkanIkon();
  var cb=document.getElementById('cek-ikon-warna');
  if(cb){
    cb.checked=warnaAktif();
    cb.addEventListener('change',function(){try{localStorage.setItem('kotoba_ikon_warna',cb.checked?'1':'0')}catch(e){}terapkanIkon()});
  }
  var ba=document.getElementById('btn-atur');
  if(ba)ba.addEventListener('click',function(){if(cb)cb.checked=warnaAktif()});
  try{telusuri(document.body)}catch(e){}
  new MutationObserver(function(ms){
    try{ms.forEach(function(m){
      if(m.type==='characterData')ganti(m.target);
      else m.addedNodes.forEach(telusuri);
    })}catch(e){}
  }).observe(document.body,{childList:true,subtree:true,characterData:true});
}
if(document.body)mulai();else document.addEventListener('DOMContentLoaded',mulai);
})();
