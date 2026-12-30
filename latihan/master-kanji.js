(function(){
var $=function(i){return document.getElementById(i)};
function muat(k,f){try{var v=JSON.parse(localStorage.getItem(k));return v==null?f:v}catch(e){return f}}
function el(t,k,x){var e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e}
var KAN=/[\u3400-\u4dbf\u4e00-\u9fff]/;
var CADANGAN=Array.from('日月火水木金土山川田人大小中上下口目手足本学生先見行食飲来出入休天気雨花白百千万年何前後右左母父子女男名円語読書聞話立力車電');
function bersih(s){return String(s||'').replace(/[（(［\[【].*?[）)］\]】]/g,'').replace(/[～〜\s。]/g,'')}
function acak(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function bunpou(d){var semua=muat('kotoba_decks',[])||[],lihat={};
 while(d&&!lihat[d.id]){lihat[d.id]=1;if(/bunpou|bunpo|文法|tata ?bahasa/i.test(d.nama))return true;var p=d.induk;d=semua.filter(function(x){return x.id===p})[0]}return false}
function jadi(x,id){var k=bersih(x.kanji),r=bersih(x.reading);if(!k)return null;
 if(!/^[\u3040-\u30ff\u3005\u3400-\u4dbf\u4e00-\u9fff]+$/.test(k))return null;
 var c=Array.from(k),n=c.filter(function(h){return KAN.test(h)}).length;
 if(!n||n>8)return null;
 return {k:k,r:r,a:x.meaning||'',c:c,n:n,d:id,ulang:false}}
function cocokId(id,did){if(id==='_gabung'){var g=muat('kotoba_gabungan_aktif',[]);return Array.isArray(g)&&g.indexOf(did)>=0}return id===did}
function kumpul(id){var out=[],ada={},dk={},semua={};
 (muat('kotoba_decks',[])||[]).forEach(function(d){if(d.folder||bunpou(d))return;
  dk[d.id]=dk[d.id]||{};
  (muat('kotoba_deck_'+d.id+'_bank',[])||[]).forEach(function(x){var v=jadi(x,d.id);if(!v)return;
   v.c.forEach(function(h){if(KAN.test(h)){dk[d.id][h]=1;semua[h]=1}});
   if((!id||cocokId(id,d.id))&&!ada[v.k]){ada[v.k]=1;out.push(v)}})});
 return {list:out,dk:dk,semua:Object.keys(semua)}}
var data=null,antre=[],i=0,soal=null,ub=[],pilih=[],jawaban=[],kunci=false,token=0,lapis=0,rekapTampil=false;
function ubin(v){var isi=v.c.filter(function(h){return KAN.test(h)}),pakai={};
 isi.forEach(function(h){pakai[h]=1});
 var butuh=12-isi.length;
 function tambah(sumber,maks){acak(sumber).forEach(function(h){if(maks<=0||isi.length>=12||pakai[h])return;pakai[h]=1;isi.push(h);maks--})}
 tambah(Object.keys(data.dk[v.d]||{}),Math.ceil(butuh*0.6));
 tambah(data.semua,12);
 tambah(CADANGAN,12);
 return acak(isi)}
function gambar(){
 var kata=$('kt-kata');kata.textContent='';var p=0;
 soal.c.forEach(function(h){
  if(KAN.test(h)){var s=el('span','kt-slot'+(p<pilih.length?' isi':''),p<pilih.length?ub[pilih[p]]:'');kata.appendChild(s);p++}
  else kata.appendChild(el('span','kt-lit',h))});
 $('kt-baca').textContent=soal.r;$('kt-arti').textContent=soal.a;
 var g=$('kt-grid');g.textContent='';
 ub.forEach(function(h,n){var b=el('button','kt-ubin'+(pilih.indexOf(n)>=0?' pakai':''),h);b.type='button';
  b.onclick=function(){if(kunci||pilih.length>=soal.n||pilih.indexOf(n)>=0)return;pilih.push(n);gambar()};g.appendChild(b)});
 $('kt-ok').disabled=kunci||pilih.length!==soal.n;$('kt-hapus').disabled=kunci||!pilih.length;
 $('kt-info').textContent=(i+1)+' / '+antre.length}
var t0Kt=Date.now();
function catatKt(d){try{window.catatModul&&window.catatModul('🈁 Susun Kanji',d,60)}catch(e){}}
function tampil(){t0Kt=Date.now();soal=antre[i];ub=ubin(soal);pilih=[];kunci=false;
 $('kt-hasil').hidden=true;$('kt-rekap').hidden=true;$('kt-main').hidden=false;$('kt-kata').className='';gambar();$('kt').scrollTop=0}
function maju(){if($('kt').hidden)return;i++;if(i>=antre.length)rekap();else tampil()}
function panelSalah(j){
 var h=$('kt-hasil');h.textContent='';
 h.appendChild(el('div','kt-judul','Belum tepat'));
 h.appendChild(el('div','kt-judul2',soal.k+(soal.r?' · '+soal.r:'')));
 var box=el('div','kt-kartu');
 if(soal.r)box.appendChild(el('div','kt-r',soal.r));
 box.appendChild(el('div','kt-k',soal.k));
 if(soal.a)box.appendChild(el('div','kt-a',soal.a));
 h.appendChild(box);
 var s=el('div','kecil','Pilihanmu: ');s.appendChild(el('span','salah',j));h.appendChild(s);
 var b=el('button','utama','Lanjut');b.type='button';b.onclick=maju;h.appendChild(b);
 $('kt-main').hidden=true;h.hidden=false;$('kt').scrollTop=0}
$('kt-hapus').onclick=function(){if(kunci||!pilih.length)return;pilih.pop();gambar()};
$('kt-ok').onclick=function(){
 if(kunci||pilih.length!==soal.n)return;
 var j=pilih.map(function(x){return ub[x]}).join(''),b=soal.c.filter(function(h){return KAN.test(h)}).join(''),ok=j===b;
 jawaban.push({v:soal,j:j,ok:ok});catatKt((Date.now()-t0Kt)/1000);kunci=true;var tk=++token;
 $('kt-ok').disabled=true;$('kt-hapus').disabled=true;
 if(ok){$('kt-kata').className='benar';setTimeout(function(){if(tk===token)maju()},750)}
 else{if(!soal.ulang){soal.ulang=true;antre.splice(Math.min(i+6,antre.length),0,soal)}panelSalah(j)}};
function rekap(){
 rekapTampil=true;var r=$('kt-rekap'),ok=jawaban.filter(function(a){return a.ok}).length;
 $('kt-main').hidden=true;$('kt-hasil').hidden=true;r.hidden=false;r.textContent='';
 r.appendChild(el('h3',null,'Benar '+ok+' · Salah '+(jawaban.length-ok)));
 var salah=jawaban.filter(function(a){return !a.ok});
 if(salah.length){
  r.appendChild(el('div','kecil','Yang salah'));
  salah.forEach(function(a){var e=el('div','brs'),b=el('b',null,a.v.k);e.appendChild(b);
   e.appendChild(el('span',null,(a.v.r?a.v.r+' · ':'')+(a.v.a||'')));
   var t=el('span',null,'Pilihanmu: ');t.appendChild(el('span','salah',a.j));e.appendChild(t);r.appendChild(e)})}
 var u=el('button','utama','Main lagi');u.type='button';u.style.marginTop='14px';u.onclick=function(){sesi()};r.appendChild(u);
 $('kt').scrollTop=0}
function sesi(){antre=acak(data.list);antre.forEach(function(v){v.ulang=false});i=0;jawaban=[];rekapTampil=false;token++;tampil()}
function buka(id){data=kumpul(id);if(!data.list.length){(window.kihToast||alert)('Belum ada kata ber-kanji di sini.',2500);return}
 lapis=2;$('kt').hidden=false;history.pushState({kt:1},'');history.pushState({kt:2},'');sesi()}
function tutup(){token++;$('kt').hidden=true}
var menutup=false;
function keluar(){menutup=true;try{history.go(-lapis)}catch(e){}setTimeout(function(){if(menutup){menutup=false;lapis=0;tutup()}},250)}
$('kt-tutup').onclick=function(){token++;if(!rekapTampil&&jawaban.length){rekap();return}keluar()};
window.addEventListener('popstate',function(e){if($('kt').hidden)return;e.stopImmediatePropagation();if(menutup){menutup=false;lapis=0;tutup();return}lapis--;
 if(lapis===1){token++;if(!rekapTampil&&jawaban.length)rekap();else history.back()}
 else tutup()},true);
function tombol(teks,kelas){var t=document.createElement('button');t.type='button';t.className=kelas;t.textContent=teks;return t}

var tAntre=[],tList=[],tI=0,tSoal=null,tJawaban=[],tLapis=0,tRekap=false,tMenutup=false,tGores=[],tSedang=null,tDibuka=false,tCell=80;
var cv=$('tl-kanvas'),cx=cv.getContext?cv.getContext('2d'):null;
var FONT_KAL='"Yuji Syuku","Klee One","Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP","Noto Serif JP",serif';
var fontDimuat=false;
function muatFontKal(){
 if(fontDimuat)return;fontDimuat=true;
 try{var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Yuji+Syuku&display=swap';document.head.appendChild(l)}catch(e){}}
function siapFontKal(teks){
 try{if(document.fonts&&document.fonts.load)document.fonts.load('40px "Yuji Syuku"',teks).then(function(){if(!$('tl').hidden)tGaris()},function(){})}catch(e){}}
var GARIS=[['silang','＋ Silang'],['samar','👻 Samar · Kaku'],['kaligrafi','🖌 Samar · Kaligrafi']];
var tGarisMode=muat('kotoba_tulis_garis','silang');
if(!GARIS.some(function(g){return g[0]===tGarisMode}))tGarisMode='silang';
function tLabelGaris(){var g=GARIS.filter(function(x){return x[0]===tGarisMode})[0];$('tl-garis').textContent='Garis bantu: '+g[1]}
tLabelGaris();
var tPena=muat('kotoba_tulis_pena','biasa');if(tPena!=='kuas')tPena='biasa';
function tLabelPena(){$('tl-pena').textContent='Pena: '+(tPena==='kuas'?'🖌 Kuas':'✒️ Biasa')}
tLabelPena();
$('tl-pena').onclick=function(){tPena=tPena==='kuas'?'biasa':'kuas';
 try{localStorage.setItem('kotoba_tulis_pena',JSON.stringify(tPena))}catch(e){}tLabelPena();tGaris()};
var tTebal=parseFloat(muat('kotoba_tulis_tebal',4.5));
if(!(tTebal>=1.5&&tTebal<=10))tTebal=4.5;
$('tl-tebal').value=tTebal;
$('tl-tebal').oninput=function(){tTebal=parseFloat(this.value)||4.5;
 try{localStorage.setItem('kotoba_tulis_tebal',JSON.stringify(tTebal))}catch(e){}tGaris()};
$('tl-garis').onclick=function(){
 var i=0;GARIS.forEach(function(g,n){if(g[0]===tGarisMode)i=n});
 tGarisMode=GARIS[(i+1)%GARIS.length][0];
 try{localStorage.setItem('kotoba_tulis_garis',JSON.stringify(tGarisMode))}catch(e){}
 if(tGarisMode==='kaligrafi'){muatFontKal();if(tSoal)siapFontKal(tSoal.k)}
 tLabelGaris();tGaris()};
function tWarna(v,f){var x='';try{x=getComputedStyle(document.documentElement).getPropertyValue(v).trim()}catch(e){}return x||f}
function tUkuran(){
 var n=tSoal?tSoal.n:1,lebar=Math.min($('tl-kanvas-wadah').clientWidth||320,480);
 tCell=Math.max(60,Math.min(320,Math.floor(lebar/n)));
 var W=tCell*n,H=tCell,r=window.devicePixelRatio||1;
 cv.style.width=W+'px';cv.style.height=H+'px';cv.width=Math.round(W*r);cv.height=Math.round(H*r);
 if(cx)cx.setTransform(r,0,0,r,0,0)}
function tGaris(){
 if(!cx)return;var n=tSoal?tSoal.n:1,W=tCell*n,H=tCell;
 cx.clearRect(0,0,W,H);
 cx.save();cx.strokeStyle=tWarna('--garis','#555');cx.lineWidth=1;cx.setLineDash([4,4]);
 for(var k=0;k<n;k++){var x=k*tCell;
  cx.strokeRect(x+1.5,1.5,tCell-3,tCell-3);
  cx.beginPath();cx.moveTo(x+tCell/2,4);cx.lineTo(x+tCell/2,H-4);cx.moveTo(x+4,H/2);cx.lineTo(x+tCell-4,H/2);cx.stroke()}
 cx.restore();
 if((tGarisMode==='samar'||tGarisMode==='kaligrafi')&&tSoal){
  var kal=tGarisMode==='kaligrafi';
  cx.save();cx.globalAlpha=kal?0.32:0.2;cx.fillStyle=tWarna('--teks','#fff');
  cx.font='400 '+Math.round(tCell*0.78)+'px '+(kal?FONT_KAL:'sans-serif');cx.textAlign='center';cx.textBaseline='middle';
  var kk=0;tSoal.c.forEach(function(h){if(KAN.test(h)){cx.fillText(h,kk*tCell+tCell/2,H/2+tCell*0.04);kk++}});
  cx.restore()}
 cx.strokeStyle=tWarna('--teks','#fff');cx.lineWidth=Math.max(2,tCell*tTebal/100);cx.lineCap='round';cx.lineJoin='round';
 var dasar=Math.max(2,tCell*tTebal/100);
 tGores.forEach(function(g){if(!g.length)return;
  if(tPena==='kuas')return tKuas(g,dasar*1.25,g!==tSedang);
  cx.lineWidth=dasar;cx.beginPath();cx.moveTo(g[0][0],g[0][1]);
  if(g.length===1)cx.lineTo(g[0][0]+0.01,g[0][1]);
  for(var q=1;q<g.length;q++)cx.lineTo(g[q][0],g[q][1]);cx.stroke()})}
function tKuas(g,maks,selesai){
 var n=g.length,w=[],cur=maks*0.45,q,warna=tWarna('--teks','#fff');
 cx.fillStyle=warna;cx.strokeStyle=warna;
 if(n<3){cx.lineWidth=maks*0.7;cx.beginPath();cx.moveTo(g[0][0],g[0][1]);cx.lineTo(g[n-1][0]+0.01,g[n-1][1]);cx.stroke();return}
 for(q=0;q<n;q++){
  var target;
  if(q===0)target=maks*0.45;
  else if(g[q][4]&&g[q][3]>0)target=maks*(0.3+0.7*g[q][3]);
  else{var dx=g[q][0]-g[q-1][0],dy=g[q][1]-g[q-1][1],dt=Math.max(1,(g[q][2]||0)-(g[q-1][2]||0)),v=Math.sqrt(dx*dx+dy*dy)/dt;
   target=maks*Math.max(0.3,1-v*0.8)}
  cur+=(target-cur)*0.3;w.push(cur)}
 if(selesai){var ujung=[0.35,0.55,0.75,0.9];for(q=0;q<ujung.length&&q<n;q++)w[n-1-q]*=ujung[q]}
 var a=g[0];
 for(q=1;q<n-1;q++){var m=[(g[q][0]+g[q+1][0])/2,(g[q][1]+g[q+1][1])/2];
  cx.lineWidth=w[q];cx.beginPath();cx.moveTo(a[0],a[1]);cx.quadraticCurveTo(g[q][0],g[q][1],m[0],m[1]);cx.stroke();a=m}
 cx.lineWidth=w[n-1];cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(g[n-1][0],g[n-1][1]);cx.stroke()}
function tPos(e){var r=cv.getBoundingClientRect();return [(e.clientX||0)-r.left,(e.clientY||0)-r.top,e.timeStamp||Date.now(),e.pressure,e.pointerType==='pen']}
cv.addEventListener('pointerdown',function(e){if(tDibuka)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}
 tSedang=[tPos(e)];tGores.push(tSedang);tGaris()});
cv.addEventListener('pointermove',function(e){if(!tSedang)return;e.preventDefault();tSedang.push(tPos(e));tGaris()});
function tAkhir(){tSedang=null}
cv.addEventListener('pointerup',tAkhir);cv.addEventListener('pointercancel',tAkhir);
$('tl-undo').onclick=function(){if(tDibuka)return;tGores.pop();tGaris()};
$('tl-hapus').onclick=function(){if(tDibuka)return;tGores=[];tGaris()};
var t0Tl=Date.now();
function catatTl(d){try{window.catatModul&&window.catatModul('✍️ Tulis Kanji',d,120)}catch(e){}}
function tTampil(){
 t0Tl=Date.now();tSoal=tAntre[tI];tGores=[];tSedang=null;tDibuka=false;
 $('tl-rekap').hidden=true;$('tl-main').hidden=false;$('tl-jawab').hidden=true;
 $('tl-bawah1').hidden=false;$('tl-bawah2').hidden=true;
 var k=$('tl-kata');k.textContent='';
 tSoal.c.forEach(function(h){k.appendChild(KAN.test(h)?el('span','kt-slot',''):el('span','kt-lit',h))});
 $('tl-baca').textContent=tSoal.r;$('tl-arti').textContent=tSoal.a;
 $('tl-info').textContent=(tI+1)+' / '+tAntre.length;
 tUkuran();tGaris();if(tGarisMode==='kaligrafi')siapFontKal(tSoal.k);$('tl').scrollTop=0}
$('tl-lihat').onclick=function(){
 if(tDibuka||!tSoal)return;tDibuka=true;tSedang=null;
 var j=$('tl-jawab');j.textContent='';var box=el('div','kt-kartu');
 box.appendChild(el('div','kt-k',tSoal.k));
 if(tSoal.r)box.appendChild(el('div','kt-r',tSoal.r));
 if(tSoal.a)box.appendChild(el('div','kt-a',tSoal.a));
 j.appendChild(box);j.hidden=false;$('tl-bawah1').hidden=true;$('tl-bawah2').hidden=false;
 try{$('tl-bawah2').scrollIntoView({block:'end'})}catch(e){}};
function tNilai(ok){
 if(!tDibuka||!tSoal)return;
 catatTl((Date.now()-t0Tl)/1000);
 tJawaban.push({v:tSoal,ok:ok});
 if(!ok&&!tSoal.ulang){tSoal.ulang=true;tAntre.splice(Math.min(tI+6,tAntre.length),0,tSoal)}
 tI++;if(tI>=tAntre.length)tRekapFn();else tTampil()}
$('tl-benar').onclick=function(){tNilai(true)};
$('tl-salah').onclick=function(){tNilai(false)};
function tRekapFn(){
 tRekap=true;var r=$('tl-rekap'),ok=tJawaban.filter(function(a){return a.ok}).length;
 $('tl-main').hidden=true;r.hidden=false;r.textContent='';
 r.appendChild(el('h3',null,'Benar '+ok+' · Salah '+(tJawaban.length-ok)));
 var salah=tJawaban.filter(function(a){return !a.ok});
 if(salah.length){r.appendChild(el('div','kecil','Yang salah'));
  salah.forEach(function(a){var e=el('div','brs');e.appendChild(el('b',null,a.v.k));e.appendChild(el('span',null,(a.v.r?a.v.r+' · ':'')+(a.v.a||'')));r.appendChild(e)})}
 var u=el('button','utama','Main lagi');u.type='button';u.style.marginTop='14px';u.onclick=function(){tSesi()};r.appendChild(u);
 $('tl').scrollTop=0}
function tSesi(){tAntre=acak(tList);tAntre.forEach(function(v){v.ulang=false});tI=0;tJawaban=[];tRekap=false;tTampil()}
function tBuka(id){
 var d=kumpul(id),l=d.list.filter(function(v){return v.n<=4});if(!l.length)l=d.list;
 if(!l.length){(window.kihToast||alert)('Belum ada kata ber-kanji di sini.',2500);return}
 if(tGarisMode==='kaligrafi')muatFontKal();tList=l;tLapis=2;$('tl').hidden=false;history.pushState({tl:1},'');history.pushState({tl:2},'');tSesi()}
function tKeluar(){tMenutup=true;try{history.go(-tLapis)}catch(e){}setTimeout(function(){if(tMenutup){tMenutup=false;tLapis=0;$('tl').hidden=true}},250)}
$('tl-tutup').onclick=function(){if(!tRekap&&tJawaban.length){tRekapFn();return}tKeluar()};
window.addEventListener('popstate',function(e){if($('tl').hidden)return;e.stopImmediatePropagation();
 if(tMenutup){tMenutup=false;tLapis=0;$('tl').hidden=true;return}
 tLapis--;
 if(tLapis===1){if(!tRekap&&tJawaban.length)tRekapFn();else history.back()}
 else $('tl').hidden=true},true);
window.addEventListener('resize',function(){if($('tl').hidden||!tSoal)return;tUkuran();tGaris()});
/* Cocokkan Pasangan */
var cp=el('div');cp.id='cp';cp.hidden=true;document.body.appendChild(cp);
var cpCss=el('style',null,'#cp{position:fixed;inset:0;z-index:60;background:var(--bg);color:var(--teks);overflow-y:auto;padding:calc(12px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom))}#cp[hidden]{display:none}#cp .isi{max-width:520px;margin:auto}#cp button{font:inherit;color:inherit;background:var(--kartu);border:2px solid var(--garis);border-radius:16px;padding:10px 14px}#cp .baris{display:flex;gap:10px;align-items:center;margin-bottom:12px}#cp .baris b{flex:1;font-size:20px}#cp button.on{background:var(--a);border-color:var(--a);color:var(--on-a)}#cp .bar{height:8px;background:var(--kartu2);border-radius:8px;margin-bottom:16px}#cp .bar i{display:block;height:100%;background:var(--a);border-radius:8px}#cp .papan{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(80px,auto);gap:10px}#cp .papan button{overflow-wrap:anywhere}#cp .papan .ja{font-size:24px}#cp .papan .pilih{border-color:var(--a);background:var(--kartu2)}#cp .papan .benar{border-color:#22c55e;opacity:.35}#cp .papan .salah{border-color:#ef4444}');
document.head.appendChild(cpCss);
var cpList=[],cpMode='a',cpPapan=[],cpI=0,cpSalah=0,cpBeres=0,cpToken=0;
function cpMulai(){
 var antre=acak(cpList),b;cpPapan=[];cpI=0;cpSalah=0;
 /* semua kata, 5 per papan; dalam satu papan tidak boleh ada teks kembar */
 while(antre.length){b=[];var sisa=[];
  antre.forEach(function(v){if(!v.k||!v[cpMode])return;
   if(b.length<5&&!b.some(function(x){return x.k===v.k||x[cpMode]===v[cpMode]}))b.push(v);else sisa.push(v)});
  if(!b.length)break;cpPapan.push(b);antre=sisa}
 cpGambar()}
function cpGambar(){
 cpToken++;cp.textContent='';var w=el('div','isi');cp.appendChild(w);
 function tbl(teks,cls,fn){var x=el('button',cls,teks);x.type='button';x.onclick=fn;return x}
 var atas=el('div','baris');atas.appendChild(tbl('✕','',function(){history.back()}));atas.appendChild(el('b',null,'Cocokkan pasangan'));w.appendChild(atas);
 var md=el('div','baris');[['a','Kanji ↔ arti'],['r','Kata ↔ cara baca']].forEach(function(m){md.appendChild(tbl(m[1],cpMode===m[0]?'on':'',function(){if(cpMode!==m[0]){cpMode=m[0];cpMulai()}}))});w.appendChild(md);
 if(!cpPapan.length){w.appendChild(el('p',null,'Butuh minimal 2 kata yang berbeda untuk mode ini.'));return}
 if(cpI>=cpPapan.length){w.appendChild(el('h3',null,'Selesai! Salah '+cpSalah+' kali'));w.appendChild(tbl('Main lagi','on',cpMulai));return}
 var p=cpPapan[cpI],n=el('div','baris'),hit=el('span',null,'0 / '+p.length);n.appendChild(el('b',null,'Papan '+(cpI+1)+' dari '+cpPapan.length));n.appendChild(hit);w.appendChild(n);
 var bar=el('div','bar'),isiBar=el('i');isiBar.style.width='0';bar.appendChild(isiBar);w.appendChild(bar);
 w.appendChild(el('p',null,'Ketuk satu di kiri, lalu pasangannya di kanan.'));
 var g=el('div','papan'),kiri=acak(p),kanan=acak(p),aktif=null,aktifV=null,token=cpToken;cpBeres=0;w.appendChild(g);
 kiri.forEach(function(v,i){
  var l=tbl(v.k,'ja',function(){if(aktif)aktif.classList.remove('pilih');aktif=l;aktifV=v;l.classList.add('pilih')});l.lang='ja';
  var u=kanan[i],r=tbl(u[cpMode],cpMode==='r'?'ja':'',function(){
   if(!aktif)return;var a=aktif;aktif=null;a.classList.remove('pilih');
   if(u[cpMode]===aktifV[cpMode]){[a,r].forEach(function(x){x.classList.add('benar');x.disabled=true});
    cpBeres++;hit.textContent=cpBeres+' / '+p.length;isiBar.style.width=(cpBeres/p.length*100)+'%';
    if(cpBeres===p.length)setTimeout(function(){if(token===cpToken&&!cp.hidden){cpI++;cpGambar()}},600)}
   else{cpSalah++;[a,r].forEach(function(x){x.classList.add('salah')});setTimeout(function(){a.classList.remove('salah');r.classList.remove('salah')},500)}});
  g.appendChild(l);g.appendChild(r)})}
function cpBuka(id){
 var l=kumpul(id).list;if(l.length<2){(window.kihToast||alert)('Butuh minimal 2 kata ber-kanji.',2500);return}
 cpList=l;cp.hidden=false;history.pushState({cp:1},'');cpMulai()}
window.addEventListener('popstate',function(e){if(cp.hidden)return;e.stopImmediatePropagation();cp.hidden=true;cpToken++},true);
function bukaMk(){
 gb.textContent='';var kt=el('div','gb-kotak');kt.appendChild(el('h3',null,'🈁 Master Kanji'));
 var isi=el('div','gb-isi');
 function opsi(judul,sub,fn){var b=el('button','gb-baris');b.type='button';var d=el('div');d.appendChild(el('b',null,judul));d.appendChild(document.createElement('br'));
  var sm=el('small',null,sub);sm.style.color='var(--redup)';d.appendChild(sm);b.appendChild(d);b.onclick=function(){gb.hidden=true;fn()};isi.appendChild(b)}
 opsi('🧩 Susun Kanji','Susun kanji dari bacaan · semua deck',function(){buka(null)});
 opsi('✍️ Tulis Kanji','Tulis kanji dengan jari · semua deck',function(){tBuka(null)});
 opsi('🔗 Cocokkan Pasangan','Pasangkan kanji dengan arti atau bacaan · semua deck',function(){cpBuka(null)});
 kt.appendChild(isi);
 var t=el('div',null,'Mau dari deck tertentu? Buka deck lewat Hondana, lalu pilih di halaman deck.');t.style.cssText='color:var(--redup);font-size:13px';kt.appendChild(t);
 var ak=el('div','gb-aksi');var bt=el('button',null,'Tutup');bt.type='button';bt.onclick=function(){gb.hidden=true};ak.appendChild(bt);kt.appendChild(ak);
 gb.appendChild(kt);gb.hidden=false;gb.onclick=function(e){if(e.target===gb)gb.hidden=true}}
document.addEventListener('latihan-kanji',bukaMk);
var hd=tombol('','kartu-wadah-bandel');hd.id='btn-hondana';hd.innerHTML='<div><b>📚 Hondana</b><small>Deck &amp; folder</small></div>';
var br=$('baris-koleksi');br.appendChild(hd);
var pn=document.createElement('div');pn.id='hondana-panel';
var aksi=document.createElement('div');aksi.className='aksi-hondana';
pn.appendChild($('daftar-deck'));aksi.appendChild($('btn-deck-baru'));
var fb=$('btn-folder-baru');fb.classList.add('tbl');aksi.appendChild(fb);pn.appendChild(aksi);
br.after(pn);
var gbT=tombol('🧩 Gabung deck','tbl');gbT.id='btn-gabung';aksi.appendChild(gbT);
var bgT=tombol('✂️ Bagi deck','tbl');bgT.id='btn-bagi';aksi.appendChild(bgT);bgT.onclick=function(){if(window.bukaBagiDeck)window.bukaBagiDeck()};
var dpT=tombol('⎘ Duplikat','tbl');dpT.id='btn-duplikat';aksi.appendChild(dpT);dpT.onclick=function(){if(window.bukaDuplikatDeck)window.bukaDuplikatDeck()};
/* Lima tombol aksi disembunyikan; muncul lewat satu tombol "+ Kelola" */
var tgA=tombol('+ Kelola','tbl');tgA.id='btn-aksi-hondana';pn.insertBefore(tgA,aksi);
function setAksi(b){aksi.hidden=!b;tgA.textContent=b?'✕ Tutup menu':'+ Kelola';tgA.style.borderColor=b?'var(--a)':''}
tgA.onclick=function(){setAksi(aksi.hidden)};
[$('btn-deck-baru'),fb,gbT,bgT,dpT].forEach(function(x){x.addEventListener('click',function(){setAksi(false)})});
setAksi(false);
var gb=document.createElement('div');gb.id='gb';gb.hidden=true;document.body.appendChild(gb);
function bukaGb(){
 var semua=muat('kotoba_decks',[])||[];
 var pilih={};(muat('kotoba_gabungan',[])||[]).forEach(function(id){pilih[id]=1});
 semua.forEach(function(d){if(d.folder)delete pilih[d.id]});
 function anak(p){return semua.filter(function(x){return p?x.induk===p:!x.induk})}
 function turunan(f){var o=[];anak(f.id).forEach(function(x){if(x.folder)o=o.concat(turunan(x));else o.push(x.id)});return o}
 var kotak=document.createElement('div');kotak.className='gb-kotak';
 var jd=document.createElement('h3');jd.textContent='🧩 Gabung deck';
 var isi=document.createElement('div');isi.className='gb-isi';
 var aksiG=document.createElement('div');aksiG.className='gb-aksi';
 var bt=document.createElement('button');bt.type='button';bt.textContent='Batal';
 var bl=document.createElement('button');bl.type='button';bl.id='gb-lanjut';
 aksiG.appendChild(bt);aksiG.appendChild(bl);
 kotak.appendChild(jd);kotak.appendChild(isi);kotak.appendChild(aksiG);
 gb.textContent='';gb.appendChild(kotak);gb.hidden=false;
 function baris(teks,aktif,cls,fn,depth){
  var b=document.createElement('button');b.type='button';b.className='gb-baris'+(cls?' '+cls:'')+(aktif?' aktif':'');
  b.style.marginLeft=(depth*14)+'px';b.style.width='calc(100% - '+(depth*14)+'px)';
  var t=document.createElement('span');t.textContent=teks;var c=document.createElement('span');c.className='gb-cek';c.textContent=aktif?'✓':'';
  b.appendChild(t);b.appendChild(c);b.onclick=fn;return b}
 function gambar(){
  isi.textContent='';
  function tulis(p,depth){anak(p).forEach(function(d){
   if(d.folder){var ids=turunan(d);var semuaAktif=ids.length>0&&ids.every(function(id){return pilih[id]});
    isi.appendChild(baris('📁 '+d.nama+' ('+ids.length+')',semuaAktif,'gb-folder',function(){ids.forEach(function(id){if(semuaAktif)delete pilih[id];else pilih[id]=1});gambar()},depth));
    tulis(d.id,depth+1)}
   else isi.appendChild(baris(d.nama,!!pilih[d.id],'',function(){if(pilih[d.id])delete pilih[d.id];else pilih[d.id]=1;gambar()},depth))})}
  tulis(null,0);
  var n=Object.keys(pilih).length;
  bl.textContent=n?'Lanjut ('+n+' deck) ▶':'Pilih deck';bl.disabled=!n}
 bt.onclick=function(){gb.hidden=true};
 gb.onclick=function(e){if(e.target===gb)gb.hidden=true};
 bl.onclick=function(){var ids=Object.keys(pilih);if(!ids.length)return;
  try{localStorage.setItem('kotoba_gabungan',JSON.stringify(ids))}catch(e){}
  gb.hidden=true;window.bukaGabungan(ids)};
 gambar()}
gbT.onclick=bukaGb;
function atur(b){pn.hidden=!b;hd.style.borderColor=b?'var(--a)':'';try{localStorage.setItem('kotoba_hondana_buka',JSON.stringify(b))}catch(e){}}
hd.onclick=function(){atur(pn.hidden)};
atur(!!muat('kotoba_hondana_buka',false));
var kd=tombol('🈁 Susun Kanji','btn-pelajari');kd.id='btn-kanji-deck';kd.onclick=function(){buka(kd.dataset.deck)};
var kj=$('btn-konj-deck');
var tlb=tombol('✍️ Tulis Kanji','btn-pelajari');tlb.id='btn-tulis-deck';tlb.onclick=function(){tBuka(kd.dataset.deck)};
var bk=document.createElement('div');bk.id='baris-kanji';bk.appendChild(kd);bk.appendChild(tlb);
var cpb=tombol('🔗 Cocokkan','btn-pelajari');cpb.onclick=function(){cpBuka(kd.dataset.deck)};bk.appendChild(cpb);(kj||$('btn-mulai-kuis-deck')).after(bk);
function selaras(){tlb.hidden=kd.hidden;bk.hidden=kd.hidden}selaras();
if(window.MutationObserver)new MutationObserver(selaras).observe(kd,{attributes:true,attributeFilter:['hidden']});
})();
