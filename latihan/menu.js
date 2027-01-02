Kihongo.latihan = function ({ catatJawabanKartu, adalahBandel, toggleBandel, renderWadahBandelBeranda, simpanJson, muatJson, el, kocokArray, kalimat, muatBaca, kunci, cari, kunciItem, acakDari, semuaArah, arahBerlaku, kunciTgl, localStorage, daftarDeck }) {
  // Ambil mask Material Symbols yang sudah dimuat. Preferensi ikon berwarna
  // tetap berlaku di luar latihan, termasuk saat #gb menampilkan pemilih deck.
  const scope='body.ikon-warna :is(#lab,#kai,#rei,#konj,#kt,#tl,#cp,#gb .mk-menu)';
  const masks=[];
  for(const sheet of document.styleSheets){
    let rules;
    try{rules=sheet.cssRules}catch{continue}
    for(const rule of rules){
      if(!/^\.ik-[a-z-]+$/.test(rule.selectorText))continue;
      const mask=rule.style.maskImage||rule.style.webkitMaskImage;
      if(mask)masks.push(scope+' '+rule.selectorText+'{mask:'+mask+' center/contain no-repeat!important;-webkit-mask:'+mask+' center/contain no-repeat!important}');
    }
  }
  if(masks.length){
    const style=document.createElement('style');
    style.textContent=masks.join('\n');
    document.head.append(style);
  }
  const lessons=[
    ['聴','Choukai','Pahami dialog'],
    ['瞬','Shunkan Sakubun','Terjemahkan spontan'],
    ['面','Mensetsu','Simulasi wawancara'],
    ['読','Dokkai','Baca cerita pendek'],
    ['弱','Analisis','Latih arah terlemah'],
    ['話','Simulasi LINE','Balas chat Jepang'],
    ['日','Nikki','Jurnal harian'],
    ['敬','Keigo','Bicara lebih sopan'],
    ['書','Dikte','Ketik yang didengar'],
    ['命','Survival','Tiga nyawa']
  ];
  const {listening, formal, reading, samples}=Kihongo.materi;
  const dlg=document.createElement('dialog');
  dlg.id='lab'; document.body.append(dlg);
  const node=(p,tag,txt='',cls='')=>{
    const n=document.createElement(tag);n.className=cls;n.textContent=txt;p.append(n);return n;
  };
  const row=p=>node(p,'div','','row'),panel=p=>node(p,'div','','panel');
  const text=(p,s,c)=>node(p,'p',s,c),small=(p,s)=>node(p,'small',s);
  const jp=(p,s)=>{const n=text(p,s,'jp');n.lang='ja';return n};
  function button(p,s,f,c=''){
    const b=node(p,'button',s,c);b.type='button';b.onclick=f;return b;
  }
  function select(p,label,options){
    const s=node(p,'select');s.setAttribute('aria-label',label);
    options.forEach(([id,name])=>node(s,'option',name).value=id);
    return s;
  }
  function fold(p,title,contents){
    const f=node(p,'details');node(f,'summary',title);text(f,contents);return f;
  }
  const norm=s=>s.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[。、！？!?「」・,.\s]/g,'');
  let mode=-1,main,session,stats,notice,version=0,timer,rec,stream,blob,spoken,clean;
  function silence(){
    if(spoken){spoken.onerror=spoken.onend=null;window.speechSynthesis?.cancel();spoken=null;}
  }
  function stop(){
    version++;clearInterval(timer);silence();
    if(rec){rec.onstop=null;if(rec.state==='recording')rec.stop();rec=null;}
    stream?.getTracks().forEach(t=>t.stop());stream=null;
    if(blob)URL.revokeObjectURL(blob);blob=null;
    if(clean){clean();clean=null;}
  }
  function frame(i){
    stop();mode=i;dlg.id='lab';dlg.replaceChildren();dlg.scrollTop=0;
    const h=node(dlg,'header');
    function nav(label,fn,icon){
      const b=button(h,label,fn,'lat-nav');
      b.setAttribute('aria-label',label);
      node(b,'span','','ik ik-'+icon).setAttribute('aria-hidden','true');
    }
    if(i>=0)nav('‹ Menu',menu,'bawah');
    node(h,'strong',i<0?'練習 · Latihan':lessons[i][1]);
    nav('Tutup',()=>dlg.close(),i<0?'bawah':'silang');
    main=node(dlg,'main');
    notice=text(main,'','notice');notice.setAttribute('role','status');
  }
  dlg.onclose=()=>{stop();dlg.id='lab'};
  window.addEventListener('pagehide',()=>{if(dlg.open)dlg.close();stop()});
  function play(lines,rate=1){
    if(stream){notice.textContent='Hentikan rekaman lebih dulu.';return}
    silence();notice.textContent='';
    const id=version;
    function next(i){
      if(id!==version||i>=lines.length)return;
      const s=lines[i];
      const error=()=>{if(id===version)notice.textContent='Audio tidak tersedia. Aktifkan suara Jepang di perangkat atau buka teks.';};
      if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
        const u=spoken=new SpeechSynthesisUtterance(s);u.rate=rate;u.lang='ja-JP';
        u.onend=()=>{spoken=null;next(i+1)};u.onerror=error;
        try{speechSynthesis.resume();speechSynthesis.speak(u)}catch{error()}
      }else error();
    }
    next(0);
  }
  function listen(p,...lines){
    const bar=row(p);const listenButton=button(bar,'Dengarkan',()=>play(lines));listenButton.prepend(node(listenButton,'span','','ik ik-main'));button(bar,'0,75×',()=>play(lines,.75));
  }
  function record(p){
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
      small(p,'Rekaman perlu browser dengan akses mikrofon di HTTPS. Kamu tetap bisa menjawab lisan.');return;
    }
    const player=node(p,'audio');player.controls=true;player.hidden=true;
    const b=button(p,'Rekam jawaban',async()=>{
      if(rec){if(rec.state==='recording'){b.disabled=true;rec.stop()}return}
      const id=version;silence();player.pause();b.disabled=true;
      try{
        const src=await navigator.mediaDevices.getUserMedia({audio:true});
        if(id!==version){src.getTracks().forEach(t=>t.stop());return}
        stream=src;
        const r=rec=new MediaRecorder(src),chunks=[];
        r.ondataavailable=e=>chunks.push(e.data);
        r.onstop=()=>{
          src.getTracks().forEach(t=>t.stop());
          if(id!==version||r!==rec)return;
          stream=rec=null;b.disabled=false;b.textContent='Rekam ulang';
          if(blob)URL.revokeObjectURL(blob);
          player.src=blob=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}));player.hidden=false;
        };
        r.start();b.disabled=false;b.textContent='Hentikan';
        setTimeout(()=>{if(rec===r&&r.state==='recording')r.stop()},60000);
      }catch{
        if(id===version){stream?.getTracks().forEach(t=>t.stop());stream=rec=null;b.disabled=false;notice.textContent='Mikrofon tidak tersedia. Periksa izin atau jawab tanpa rekaman.'}
      }
    });
    small(p,'Rekaman maksimal 60 detik, hanya di halaman ini. Pindah soal akan membuang rekaman.');
  }
  function save(){simpanJson(localStorage,'kotoba_latihan_v1',stats)}
  function menu(){
    frame(-1);session=null;
    stats=muatJson(localStorage,'kotoba_latihan_v1',{})||{};
    node(main,'h2','Mau latihan apa?');
    small(main,'Rekap 10 · Survival & Analisis · SRS tetap');
    const g=node(main,'div','','grid');
    const symbols={kalimat:'buku',kaiwa:'suara',konjugasi:'acak',kanji:'kanji',
      0:'suara',1:'petir',2:'topi',3:'buku-tumpuk',4:'target',5:'senyum',
      6:'kalender',7:'jempol',8:'pensil',9:'api'};
    const tambahan=[
      ['例','Kalimat','Contoh & susun','kalimat'],
      ['会','Kaiwa','Obrolan N5–N3','kaiwa'],
      ['動','Konjugasi','Semua kata kerja','konjugasi'],
      ['字','Master Kanji','Susun, tulis & cocokkan','kanji']
    ];
    tambahan.forEach(([icon,name,desc,id])=>{
      const b=button(g,'',()=>{
        if(id==='konjugasi'||id==='kanji') dlg.close();
        document.dispatchEvent(new Event('latihan-'+id));
      },'tile');
      b.dataset.mode=id;
      node(b,'span','','ik ik-'+symbols[id]).setAttribute('aria-hidden','true');node(b,'b',name);small(b,desc);
    });
    lessons.forEach(([icon,name,desc],i)=>{
      const b=button(g,'',()=>openMode(i),'tile');b.dataset.mode=i;
      node(b,'span','','ik ik-'+symbols[i]).setAttribute('aria-hidden','true');node(b,'b',name);small(b,desc);
      const s=stats[i];if(s?.n)small(b,i===9?'Rekor '+s.best:s.n+' sesi selesai');
    });
  }
  el('lab-open').onclick=()=>{dlg.showModal();menu()};
  function begin(list,render,cap=10,shuffle=true){
    if(!list.length){notice.textContent='Belum ada materi yang cocok. Pilih deck atau level lain.';return}
    session={list:(shuffle?kocokArray(list):list).slice(0,cap),render,i:0,score:0,hp:3};
    if(render===wordQuiz)Object.assign(session,{block:[],streak:0,best:0,bestBlock:0});
    question();
  }
  function question(){
    const s=session;frame(mode);
    if(s.i>=s.list.length||s.hp===0){
      const log=stats[mode]??={n:0,best:0};
      log.n++;log.best=Math.max(log.best,s.score);save();
      node(main,'h2',s.hp===0?'Nyawamu habis':'Sesi selesai!');
      const label=[1,2].includes(mode)?'Kamu tandai sudah lancar':'Benar';
      text(main,label+' · '+s.score+' / '+s.i);
      if(mode===9)text(main,'Rekor terbaik · '+log.best);
      button(main,'Latihan lagi',()=>openMode(mode),'primary');button(main,'Ke menu',menu);return;
    }
    if(s.render===wordQuiz)return wordQuiz(s.list[s.i]);
    small(main,(s.i+1)+' / '+s.list.length+'   ·   '+(mode===9?s.hp+' nyawa'+'   ·   ':'')+'Skor '+s.score);
    const progress=node(main,'progress');progress.max=s.list.length;progress.value=s.i+1;
    s.render(s.list[s.i]);
  }
  function advance(ok){
    if(ok)session.score++;else if(mode===9)session.hp--;
    session.i++;question();
  }
  function choices(prompt,options,why,after){
    const correct=options[0],answers=[];
    node(main,'h3',prompt);
    const list=node(main,'div','','panel lat-options');
    for(const value of kocokArray(options)){
      const b=button(list,value,()=>{
        answers.forEach(a=>{a.disabled=true;if(a.textContent===correct)a.className='ok'});
        const ok=value===correct;if(!ok)b.className='err';
        const result=panel(main);
        node(result,'b',ok?'Benar!':'Jawaban · '+correct);
        if(why)text(result,why);
        if(after)after(result);
        button(main,'Lanjut →',()=>advance(ok),'primary').scrollIntoView({block:'nearest'});
      });
      answers.push(b);
    }
  }
  // Salin hanya tampilan. cloneNode tidak membawa listener penilaian kuis utama.
  // Skor sesi dan riwayat blok ini tidak memakai penyimpanan kuis utama.
  function wordReview(s,page,quiz){
    const recap=el('kotak-rekap').cloneNode(true);
    const fields={};
    recap.removeAttribute('id');
    for(const field of recap.querySelectorAll('[id]')){
      fields[field.id]=field;
      field.removeAttribute('id');
    }
    const rows=s.block;
    const last=s.i===s.list.length||s.hp===0;
    const list=fields['daftar-riwayat'];
    list.replaceChildren();
    fields['bagian-perlu-diulang'].style.display='none';
    if(rows.length<10)recap.querySelector('.arah-label').textContent='REKAP '+rows.length+' KARTU';
    fields['teks-judul-rekap'].textContent='Rekap Kartu ke-'+(s.i-rows.length+1)+' s/d '+s.i;
    const counts={easy:0,good:0,hard:0,again:0};
    const labels={easy:'⚡ EASY',good:'👍 GOOD',hard:'🐢 HARD',again:'↻ AGAIN'};
    let total=0;
    for(const {r,grade,seconds} of rows){
      counts[grade]++;
      total+=Number(seconds);
      const row=node(list,'div','','bungkus-riwayat');
      const line=node(row,'div','','item-riwayat');
      const info=node(line,'div','','info-kata');
      node(info,'div',r.x.kanji||'-','kata-utama').lang='ja';
      const right=node(line,'div','','kanan-item-riwayat');
      const bolt=button(right,'🔩',event=>{
        event.stopPropagation();
        const active=toggleBandel(r.deckId,r.x,r.d.nama);
        mark(active);
        renderWadahBandelBeranda();
      },'btn-baut-rekap');
      function mark(active){
        bolt.classList.toggle('aktif',active);
        bolt.setAttribute('aria-pressed',String(active));
        bolt.title=active?'Hapus dari Kartu Bandel':'Masukkan ke Kartu Bandel';
        bolt.setAttribute('aria-label',bolt.title);
      }
      mark(adalahBandel(r.deckId,kunciItem(r.x)));
      node(right,'span',labels[grade]+' '+seconds+'s','tag-nilai '+grade);
      const detail=node(row,'div','','detail-kata');
      for(const [key,label] of [['kanji','Kanji'],['reading','Hiragana'],['meaning','Arti']]){
        const part=node(detail,'div','','baris-detail');
        node(part,'span',label+':','label-detail');
        part.append(' ');
        node(part,'span',r.x[key]||'-','val-'+key).lang=key==='meaning'?'id':'ja';
      }
      line.onclick=event=>{event.stopPropagation();row.classList.toggle('terbuka')};
    }
    fields['teks-ringkasan-rekap'].textContent='⚡ Easy: '+counts.easy+' • 👍 Good: '+counts.good+' • 🐢 Hard: '+counts.hard+' • ↻ Again: '+counts.again;
    fields['nilai-stat-akurasi'].textContent=Math.round(100*(rows.length-counts.again)/rows.length)+'%';
    fields['nilai-stat-waktu'].textContent=(total/rows.length).toFixed(1)+'s';
    fields['nilai-stat-streak-blok'].textContent=s.bestBlock;
    fields['nilai-stat-streak-rekor'].textContent=s.streak+' / '+s.best;
    const next=fields['btn-lanjut-sesi'];
    next.textContent=last?'Lihat hasil akhir →':'Lanjut Sesi Berikutnya →';
    next.onclick=()=>{
      next.disabled=true;
      s.block=[];s.bestBlock=s.streak;
      question();
    };
    page.querySelector('.badge-bank').textContent=(s.list.length-s.i)+' sisa';
    recap.style.display='block';
    quiz.replaceWith(recap);
    dlg.scrollTop=0;
  }
  function wordQuiz(r){
    const s=session;
    const source=el('wadah-kuis');
    const page=source.parentElement.cloneNode(false);
    const header=source.parentElement.querySelector('.top-bar').cloneNode(true);
    const quiz=source.cloneNode(true);
    page.append(header,quiz);
    const parts={};
    for(const part of page.querySelectorAll('[id]')){
      parts[part.id]=part;
      part.removeAttribute('id');
    }
    page.removeAttribute('style');
    header.removeAttribute('style');
    quiz.removeAttribute('style');
    const back=parts['btn-beranda'];
    back.textContent='‹ Menu';back.onclick=menu;
    parts['nama-deck'].textContent=lessons[mode][1];
    parts['badge-jumlah-bank'].textContent=(s.list.length-s.i)+' sisa';
    const close=parts['btn-buka-kelola'];
    close.textContent='Tutup';close.style.display='';close.onclick=()=>dlg.close();
    parts['label-blok-rekap'].textContent=mode===9?s.hp+' nyawa':r.d.nama;
    const score=parts['badge-streak-jalan'];
    score.classList.remove('pop');
    score.textContent='Skor '+s.score;
    parts['teks-angka-progres'].textContent=(s.i+1)+' / '+s.list.length;
    parts['isi-progres'].style.width=((s.i+1)/s.list.length*100)+'%';
    // Seperti Hutang, arah ditetapkan oleh sesi.
    parts['tombol-mode-arah'].style.display='none';
    parts['badge-prioritas'].style.display='none';
    for(const id of ['asal-deck','tanda-hutang','tanda-ulang'])parts[id].hidden=true;
    quiz.querySelector('.baris-alat').remove();
    parts['catatan-kartu'].remove();
    const noReading=!r.x.reading||r.x.reading===r.x.kanji;
    parts['label-arah'].textContent=noReading?r.d.badge.replace('KANJI','KATA'):r.d.badge;
    const prompt=parts['teks-soal'];
    prompt.textContent=r.q;
    prompt.lang=r.d.soal==='meaning'?'id':'ja';
    prompt.className='teks-soal'+(prompt.lang==='id'?' kecil':'');
    const options=parts['daftar-opsi'], footer=parts['wadah-lanjut'];
    options.replaceChildren();footer.replaceChildren();footer.style.display='none';
    const started=performance.now(),screen=version;
    let locked=false;
    function proceed(){
      if(!dlg.open||screen!==version||session!==s||!quiz.isConnected)return;
      if(s.block.length===10||s.hp===0||s.i===s.list.length)wordReview(s,page,quiz);
      else question();
    }
    const values=kocokArray(r.options),correct=r.options[0];
    values.forEach((value,index)=>{
      const option=button(options,'',()=>{
        if(locked)return;
        locked=true;
        const ok=value===correct;
        const seconds=((performance.now()-started)/1000).toFixed(1);
        const grade=!ok?'again':seconds<6?'easy':seconds<=15?'good':'hard';
        s.block.push({r,seconds,grade});
        catatJawabanKartu(r.deckId,r.x);
        document.dispatchEvent(new Event("kihongo-card"));
        s.i++;
        if(ok){s.score++;s.streak++}
        else {s.streak=0;if(mode===9)s.hp--}
        s.bestBlock=Math.max(s.bestBlock,s.streak);
        s.best=Math.max(s.best,s.streak);
        score.textContent='Skor '+s.score;
        if(mode===9)parts['label-blok-rekap'].textContent=s.hp+' nyawa';
        Array.from(options.children).forEach((b,i)=>{
          b.disabled=true;
          if(values[i]===correct)b.classList.add('benar');
        });
        if(ok){timer=setTimeout(proceed,650);return}
        option.classList.add('salah');
        node(footer,'div',[r.x.kanji,r.x.reading,r.x.meaning].join(' · '),'motivasi');
        const next=button(footer,'Lanjut →',proceed,'tombol-lanjut-salah');
        footer.style.display='block';
        next.scrollIntoView({block:'nearest'});
      },'tombol-opsi');
      node(option,'span','ABCD'[index],'huruf-opsi');
      node(option,'span',value).lang=r.d.jawab==='meaning'?'id':'ja';
    });
    // Lepaskan cakupan CSS menu Latihan selama kuis.
    dlg.id='kuis-latihan';
    dlg.replaceChildren(page);
    dlg.scrollTop=0;
  }
  function byLevel(rows,fn){
    const pick=select(main,'Level',[['','Semua level'],...['N5','N4','N3'].map(x=>[x,x])]);
    button(main,'Mulai latihan',()=>begin(rows.filter(x=>!pick.value||x[0]===pick.value),fn,rows.length),'primary');
  }
  const vocab=()=>daftarDeck().filter(d=>kalimat.jalur(d)&&bankOf(d).length);
  const bankOf=d=>muatBaca(kunci('bank',d.id),[]);
  let clips={};
  const ui = {
    get clips(){return clips}, set clips(v){clips=v}, get rec(){return rec},
    get main(){return main}, get mode(){return mode}, get stats(){return stats},
    get timer(){return timer}, set timer(value){timer=value},
    get notice(){return notice}, set clean(value){clean=value},
    get spoken(){return spoken}, set spoken(value){spoken=value}
  };
  const setupOral = Kihongo.lisan({ panel, small, jp, listen, node, button, record, text, row, advance, kalimat, muatBaca, kunci, cari, select, samples, formal, kunciItem, kocokArray, acakDari, begin, daftarDeck, vocab, bankOf, ui });
  const wordMenu = Kihongo.kosakata({ select, kalimat, node, muatBaca, kunci, semuaArah, arahBerlaku, kocokArray, kunciItem, acakDari, begin, small, wordQuiz, text, button, vocab, bankOf, ui });
  const chatMenu = Kihongo.chat({ text, button, frame, node, save, openMode, fold, norm, small, ui });
  const diary = Kihongo.nikki({ muatJson, node, kunciTgl, jp, acakDari, button, small, row, silence, panel, simpanJson, localStorage, ui });
  const dictate = Kihongo.dikte({ small, listen, node, text, button, norm, jp, advance, ui });
  const polite = Kihongo.keigo({ small, jp, text, choices, kocokArray, formal, listen, ui });
  const comprehension = Kihongo.pemahaman({ small, listen, panel, node, jp, choices, text, ui });
  function openMode(i){
    frame(i);
    if(i===0||i===3)byLevel(i===0?listening:reading,comprehension);
    if(i===1||i===2)setupOral();
    if(i===4||i===9)wordMenu();
    if(i===5)chatMenu();
    if(i===6)diary();
    if(i===7)byLevel(formal,polite);
    if(i===8)byLevel(listening.flatMap(([l,a,b,ra,rb,tr])=>[[l,a,ra,tr],[l,b,rb,tr]]),dictate);
  }
};
