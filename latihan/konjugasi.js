(function(){
var $=function(i){return document.getElementById(i)};
function muat(k,f){try{var v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(e){return f}}
function simpan(k,v){return window.kihSimpanJson(k,v)}
var I='いきぎしちにびみり',U='うくぐすつぬぶむる';
var BENTUK=[['JISHO','Kamus 辞書形'],['TE','て-form'],['NAI','ない (negatif)'],['TA','た (lampau)'],['KANOU','Potensial'],['UKEMI','Pasif 受身'],['SHIEKI','Kausatif 使役'],['SHIEKI_UKEMI','Pasif-kausatif'],['IKOU','Kemauan 意向'],['KATEI','Pengandaian ば'],['MEIREI','Perintah 命令'],['KINSHI','Larangan な']];
function bersih(s){return String(s||'').replace(/[（(［\[【].*?[）)］\]】]/g,'').replace(/[～〜\s。]/g,'')}
function kataKerja(x){var k=bersih(x.kanji),r=bersih(x.reading)||k;
 if(!/.ます$|^します$/.test(k)||!/ます$/.test(r)||/ございます$/.test(k))return null;
 return {k:k,r:r,arti:x.meaning||''}}
function tebak(k,r){var s=k.slice(0,-2),rs=r.slice(0,-2),t=rs.slice(-1);
 if(/来ます$/.test(k)||k==='きます')return '3';
 if(/します$/.test(k)){var p=k.slice(0,-3);
  if(/(見直|取消|取出|呼出|引出|思出|貸出)$/.test(p))return '1';
  if(/[一-龠々]{2}$/.test(p))return '3';
  if(/[一-龠々]$/.test(p))return '1';
  return /^(はな|か|だ|け|な|おと|わた|かえ|なお|さが|おこ|まわ|よご)$/.test(p)?'1':'3'}
 if(I.indexOf(t)<0)return '2';
 if(/(見|居|起き|借り|浴び|着|煮|似|過ぎ|落ち|閉じ|信じ|感じ|生き|伸び|出来|足り|下り)$/.test(s))return '2';
 if(/^(い|み|おき|かり|あび|でき|たり)$/.test(s)||/(すぎ|しんじ|かんじ)$/.test(s)||(/降り$/.test(s)&&/おり$/.test(rs)))return '2';
 return '1'}
function kamus(m,g){var s=m.slice(0,-2);
 if(g==='3')return /し$/.test(s)?s.slice(0,-1)+'する':s.slice(0,-1)+(/来$/.test(s)?'来る':'くる');
 if(g==='2')return s+'る';
 var i=I.indexOf(s.slice(-1));return i<0?s+'る':s.slice(0,-1)+U[i]}
var GODAN={'う':['わ','え','おう','って','った'],'つ':['た','て','とう','って','った'],'る':['ら','れ','ろう','って','った'],'む':['ま','め','もう','んで','んだ'],'ぶ':['ば','べ','ぼう','んで','んだ'],'ぬ':['な','ね','のう','んで','んだ'],'く':['か','け','こう','いて','いた'],'ぐ':['が','げ','ごう','いで','いだ'],'す':['さ','せ','そう','して','した']};
function ubah(d,g,b,iku){
 if(b==='JISHO')return [d];if(b==='KINSHI')return [d+'な'];
 var n=BENTUK.map(function(x){return x[0]}).indexOf(b)-1,p,t;
 if(g==='3'&&/する$/.test(d)){p=d.slice(0,-2);return ['して','しない','した','できる','される','させる','させられる','しよう','すれば','しろ'][n].split().map(function(a){return p+a}).concat(b==='MEIREI'?[p+'せよ']:[])}
 if(g==='3'){p=d.slice(0,-2);var kj=/来る$/.test(d);t=[['来て','きて'],['来ない','こない'],['来た','きた'],['来られる','こられる'],['来られる','こられる'],['来させる','こさせる'],['来させられる','こさせられる'],['来よう','こよう'],['来れば','くれば'],['来い','こい']][n];return [p+t[kj?0:1]]}
 if(g==='2'){p=d.slice(0,-1);t=[['て'],['ない'],['た'],['られる','れる'],['られる'],['させる'],['させられる'],['よう'],['れば'],['ろ','よ']][n];return t.map(function(a){return p+a})}
 var x=GODAN[d.slice(-1)];p=d.slice(0,-1);if(!x)return [d];
 var a=x[0],e=x[1];
 if(iku&&b==='TE')return [p+'って'];if(iku&&b==='TA')return [p+'った'];
 if(d==='ある'&&b==='NAI')return ['ない'];
 return [[x[3]],[a+'ない'],[x[4]],[e+'る'],[a+'れる'],[a+'せる',a+'す'],[a+'せられる',a+'される'],[x[2]],[e+'ば'],[e]][n].map(function(y){return p+y})}

function bunpou(d){var semua=muat('kotoba_decks',[])||[],lihat={};
 while(d&&!lihat[d.id]){lihat[d.id]=1;if(/bunpou|bunpo|文法|tata ?bahasa/i.test(d.nama))return true;var p=d.induk;d=semua.filter(function(x){return x.id===p})[0]}return false}
function cocokId(id,did){if(id==='_gabung'){var g=muat('kotoba_gabungan_aktif',[]);return Array.isArray(g)&&g.indexOf(did)>=0}return id===did}
function kumpul(id){var out=[],ada={};
 (muat('kotoba_decks',[])||[]).forEach(function(d){if((id&&!cocokId(id,d.id))||d.folder||bunpou(d))return;
  (muat('kotoba_deck_'+d.id+'_bank',[])||[]).forEach(function(x){var v=kataKerja(x);if(v&&!ada[v.k]){ada[v.k]=1;out.push(v)}})});
 return out}
var daftar=[],antre=[],jawaban=[],soal=null,kunciJ=[],dijawab=false,lapis=0;
var SEMUA_BENTUK=BENTUK.map(function(x){return x[0]});
var bentukPilih=muat('kotoba_konj_bentuk_pilih',null);
if(!Array.isArray(bentukPilih)||!bentukPilih.length){bentukPilih=SEMUA_BENTUK.slice()}
else{bentukPilih=bentukPilih.filter(function(k){return SEMUA_BENTUK.indexOf(k)>=0});if(!bentukPilih.length)bentukPilih=SEMUA_BENTUK.slice()}
var draftBentuk=bentukPilih.slice();
function labelTombolBentuk(){
 if(bentukPilih.length===BENTUK.length)return '🎲 Acak ('+bentukPilih.length+')';
 if(bentukPilih.length===1){var f=BENTUK.filter(function(x){return x[0]===bentukPilih[0]})[0];return f?f[1]:'1 bentuk'}
 return '🎲 '+bentukPilih.length+' bentuk';
}
function updateTombolBentuk(){$('kj-bentuk-btn').textContent=labelTombolBentuk()}
function renderModalBentuk(){
 var list=$('kj-list-bentuk');list.textContent='';
 BENTUK.forEach(function(b){
  var aktif=draftBentuk.indexOf(b[0])>=0;
  var btn=document.createElement('button');btn.type='button';
  btn.className='kj-item-bentuk'+(aktif?' aktif':'');
  btn.setAttribute('aria-pressed',aktif?'true':'false');
  var lbl=document.createElement('span');lbl.textContent=b[1];
  var ring=document.createElement('span');ring.className='kj-ring';
  btn.appendChild(lbl);btn.appendChild(ring);
  btn.onclick=function(){
   var i=draftBentuk.indexOf(b[0]);
   if(i>=0)draftBentuk.splice(i,1);else draftBentuk.push(b[0]);
   btn.classList.toggle('aktif',i<0);
   btn.setAttribute('aria-pressed',i<0?'true':'false');
   updateFooterModal();
  };
  list.appendChild(btn);
 });
 updateFooterModal();
}
function updateFooterModal(){
 $('kj-modal-count').textContent=draftBentuk.length+' dipilih';
 $('kj-simpan-bentuk').disabled=draftBentuk.length===0;
}
function bukaModalBentuk(){
 draftBentuk=bentukPilih.slice();
 renderModalBentuk();
 $('kj-modal-bentuk').hidden=false;
}
function tutupModalBentuk(){$('kj-modal-bentuk').hidden=true}
$('kj-bentuk-btn').onclick=bukaModalBentuk;
$('kj-modal-tutup').onclick=tutupModalBentuk;
$('kj-modal-bentuk').onclick=function(e){if(e.target===$('kj-modal-bentuk'))tutupModalBentuk()};
$('kj-pilih-semua').onclick=function(){draftBentuk=SEMUA_BENTUK.slice();renderModalBentuk()};
$('kj-kosongkan').onclick=function(){draftBentuk=[];renderModalBentuk()};
$('kj-simpan-bentuk').onclick=function(){
 if(!draftBentuk.length)return;
 bentukPilih=draftBentuk.slice();
 simpan('kotoba_konj_bentuk_pilih',bentukPilih);
 updateTombolBentuk();
 tutupModalBentuk();
 if(antre.length)tampil();
};
updateTombolBentuk();
function grupDari(v){return muat('kotoba_konj_grup',{})[v.k]||tebak(v.k,v.r)}
var t0Kj=Date.now();
function catatKj(d){try{window.catatModul&&window.catatModul('🔀 Konjugasi',d,60)}catch(e){}}
function tampil(){
 if(!antre.length){history.back();return}
 var pool=bentukPilih.length?bentukPilih:SEMUA_BENTUK;
 var b=pool[Math.random()*pool.length|0];
 soal={v:antre[0],b:b};render()}
function render(){var v=soal.v,g=grupDari(v),b=soal.b;t0Kj=Date.now();
 var dk=kamus(v.k,g),dr=kamus(v.r,g),iku=/(行く|^いく)$/.test(dk);
 kunciJ=ubah(dk,g,b,iku).concat(ubah(dr,g,b,iku));
 dijawab=false;
 $('kj-label').textContent='ます → '+BENTUK.filter(function(x){return x[0]===b})[0][1];
 $('kj-soal').textContent=v.k;$('kj-sub').textContent=(v.r!==v.k?v.r+' · ':'')+v.arti;
 $('kj-grup').textContent='Kelompok '+g;
 $('kj-jawab').value='';$('kj-hasil').textContent='';$('kj-cek').textContent='Cek Jawaban →';
 $('kj-info').textContent=jawaban.length+' / '+daftar.length;$('kj-progress').max=daftar.length;$('kj-progress').value=jawaban.length}
$('kj-cek').onclick=function(){
 if(dijawab){tampil();$('kj-jawab').focus();return}
 var j=bersih($('kj-jawab').value),ok=kunciJ.indexOf(j)>=0;if(!j)return;dijawab=true;catatKj((Date.now()-t0Kj)/1000);antre.shift();
 jawaban.push({v:soal.v,ok:ok,b:$('kj-label').textContent,k:kunciJ[0],j:j});
 var st=muat('kotoba_konj_stat',{}),o=st[soal.v.k]||{b:0,s:0};
 if(ok){o.b++;o.s=Math.max(0,o.s-1)}else o.s++;st[soal.v.k]=o;simpan('kotoba_konj_stat',st);
 $('kj-hasil').textContent=(ok?'✅ Benar: ':'❌ Jawaban: ')+kunciJ.filter(function(a,i){return kunciJ.indexOf(a)===i}).join(' / ');
 $('kj-hasil').className=ok?'ok':'err';
 $('kj-cek').textContent='Lanjut →';
 $('kj-info').textContent=jawaban.length+' / '+daftar.length;$('kj-progress').max=daftar.length;$('kj-progress').value=jawaban.length};
$('kj-jawab').addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('kj-cek').click()}});
$('kj-grup').onclick=function(){if(dijawab)return;var m=muat('kotoba_konj_grup',{});m[soal.v.k]=String(grupDari(soal.v)%3+1);simpan('kotoba_konj_grup',m);render()};
function buka(id){daftar=kumpul(id);if(!daftar.length){(window.kihToast||alert)('Belum ada kata kerja berakhiran ます di sini.',2500);return}
 var st=muat('kotoba_konj_stat',{});
 antre=daftar.map(function(v){return [v,Math.random()-Math.min(4,(st[v.k]||{}).s||0)]}).sort(function(a,b){return a[1]-b[1]}).map(function(a){return a[0]});
 jawaban=[];soal=null;lapis=2;$('konj').hidden=false;$('kj-main').hidden=false;$('kj-rekap').hidden=true;$('kj-bentuk-btn').hidden=false;
 history.pushState({konj:1},'');history.pushState({konj:2},'');tampil()}
function rekap(){
 var r=$('kj-rekap'),ok=jawaban.filter(function(a){return a.ok}).length;
 $('kj-main').hidden=true;$('kj-bentuk-btn').hidden=true;r.hidden=false;r.textContent='';
 r.appendChild(document.createElement('h3')).textContent='Benar '+ok+' · Salah '+(jawaban.length-ok);
 var d1=document.createElement('details');d1.open=true;
 d1.appendChild(document.createElement('summary')).textContent='Terjawab ('+jawaban.length+')';
 jawaban.forEach(function(a){
  var e=document.createElement('div');e.className='brs';
  var namaBentuk=a.b.replace(/^ます\s*→\s*/,'');
  var atas=document.createElement('div');atas.className='brs-atas';
  var kata=document.createElement('span');kata.className='brs-kata';kata.textContent=(a.ok?'✅ ':'❌ ')+a.v.k;
  var tag=document.createElement('span');tag.className='brs-tag';tag.textContent=namaBentuk;
  atas.appendChild(kata);atas.appendChild(tag);
  var bawah=document.createElement('div');bawah.className='brs-bawah';
  bawah.appendChild(document.createTextNode('Jawaban: '));
  var jb=document.createElement('b');jb.textContent=a.k;bawah.appendChild(jb);
  if(!a.ok){
   bawah.appendChild(document.createTextNode(' · Kamu: '));
   var sl=document.createElement('span');sl.className='salah';sl.textContent=a.j;bawah.appendChild(sl);
  }
  e.appendChild(atas);e.appendChild(bawah);
  d1.appendChild(e);
 });
 r.appendChild(d1);
 var d2=document.createElement('details');d2.open=false;
 d2.appendChild(document.createElement('summary')).textContent='Belum terjawab ('+antre.length+')';
 antre.forEach(function(v){
  var e=document.createElement('div');e.className='brs-belum';
  var kb=document.createElement('b');kb.textContent=v.k;
  var ab=document.createElement('span');ab.textContent=v.arti||'-';
  e.appendChild(kb);e.appendChild(ab);
  d2.appendChild(e);
 });
 r.appendChild(d2);
 $('konj').scrollTop=0}
$('kj-tutup').onclick=function(){history.back()};
window.addEventListener('popstate',function(e){if($('konj').hidden)return;e.stopImmediatePropagation();
 lapis--;
 if(lapis===1){if(jawaban.length)rekap();else history.back()}
 else $('konj').hidden=true},true);
function tombol(teks,kelas){var t=document.createElement('button');t.type='button';t.className=kelas;t.textContent=teks;return t}
document.addEventListener('latihan-konjugasi',function(){buka(null)});
var satu=tombol('🔀 Konjugasi','btn-pelajari');satu.id='btn-konj-deck';satu.onclick=function(){buka(satu.dataset.deck)};
$('btn-mulai-kuis-deck').after(satu);
})();
