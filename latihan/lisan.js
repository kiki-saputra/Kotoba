Kihongo.lisan = function ({ panel, small, jp, listen, node, button, record, text, row, advance, kalimat, muatBaca, kunci, cari, select, samples, formal, kunciItem, kocokArray, acakDari, begin, daftarDeck, vocab, bankOf, ui }) {
  function oral(r){
    const interview=ui.mode===2;
    const card=panel(ui.main);small(card,r.tag);
    if(interview){jp(card,r.prompt);listen(card,r.prompt);if(ui.clips[r.prompt])small(card,'Paket pribadi tersimpan. Pemutaran memakai suara perangkat.')}
    else node(card,'h2',r.prompt);
    const t=node(ui.main,'b',r.sec+' dtk','time');
    const start=button(ui.main,'Mulai waktu',()=>{
      start.hidden=true;const end=Date.now()+r.sec*1000;
      ui.timer=setInterval(()=>{
        const n=Math.max(0,Math.ceil((end-Date.now())/1000));t.textContent=n+' dtk';
        if(!n){clearInterval(ui.timer);t.textContent='Waktu habis';if(ui.rec?.state==='recording')ui.rec.stop();show()}
      },200);
    });
    record(ui.main);
    function show(){
      if(reveal.hidden)return;
      clearInterval(ui.timer);reveal.hidden=start.hidden=true;
      const p=panel(ui.main);small(p,interview?'Jawaban acuan':'Contoh jawaban');
      jp(p,r.answer);if(r.casual)text(p,'Kasual · '+r.casual);
      listen(p,r.answer);if(r.note)text(p,r.note);
      small(p,'Bandingkan sendiri dengan jawabanmu. Bentuk lain juga bisa benar.');
      const bar=row(ui.main);button(bar,'Perlu latihan',()=>advance(false));button(bar,'Sudah lancar',()=>advance(true),'primary');
      p.scrollIntoView({block:'nearest'});
    }
    const reveal=button(ui.main,'Lihat jawaban',show,'primary');
  }
  function interviewDeck(d){
    if(d.folder)return false;
    for(let i=0;d&&i<12;i++,d=cari(d.induk)){
      if(/mensetsu|面接/i.test(d.nama))return true;
      if(!d.induk)break;
    }
    return false;
  }
  // Audio pribadi tidak masuk ke backup progres atau repositori.
  let loadClips;
  function arsipSuara(value){
    return new Promise((ok,no)=>{
      const req=indexedDB.open('kihongo-wawancara',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('audio');
      req.onerror=req.onblocked=()=>no(Error());
      req.onsuccess=()=>{
        const db=req.result;
        try{
          const tx=db.transaction('audio',value?'readwrite':'readonly'),t=tx.objectStore('audio');
          const r=value?t.put(value,'pertanyaan'):t.get('pertanyaan');
          tx.oncomplete=()=>ok(value||r.result||{});
          tx.onabort=()=>no(tx.error);
        }catch(err){no(err)}finally{db.close()}
      };
    });
  }
  function audioInterview(p){
    const box=node(p,'details'),summary=node(box,'summary');
    function count(){summary.textContent='Audio Mensetsu · '+Object.keys(ui.clips).length+' pertanyaan'}
    count();
    if(!loadClips)loadClips=arsipSuara().then(v=>{ui.clips=v}).catch(()=>{});
    loadClips.then(count);
    small(box,'Pilih Kihongo-Audio-Mensetsu.json. Audio disimpan di browser ini, terpisah dari backup. Simpan juga file aslinya.');
    const f=node(box,'input');f.type='file';f.accept='.json';f.setAttribute('aria-label','Impor audio Mensetsu');
    const msg=small(box,'');
    async function apply(data){
      await loadClips;ui.clips=data;count();
      try{await arsipSuara(data);msg.textContent=Object.keys(data).length?'Audio tersimpan.':'Paket audio dihapus.'}
      catch{msg.textContent='Perubahan hanya berlaku sampai halaman ditutup. Penyimpanan browser tidak tersedia.'}
    }
    f.onchange=async()=>{
      if(!f.files[0])return;
      try{
        const pack=JSON.parse(await f.files[0].text());
        if(pack.versiMensetsu!==1||!pack.suara||!Object.keys(pack.suara).length||!Object.values(pack.suara).every(x=>typeof x==='string'&&/^[a-zA-Z0-9+/]+=*$/.test(x)))throw Error();
        await apply(pack.suara);
      }catch{msg.textContent='File tidak dikenali. Gunakan paket audio Mensetsu.'}
      f.value='';
    };
    const remove=button(box,'Hapus paket audio',()=>{remove.hidden=true;confirm.hidden=false});
    const confirm=row(box);confirm.hidden=true;
    button(confirm,'Batal',()=>{remove.hidden=false;confirm.hidden=true});
    button(confirm,'Ya, hapus audio',()=>{apply({});remove.hidden=false;confirm.hidden=true});
  }
  function setupOral(){
    const interview=ui.mode===2;
    const list=interview?daftarDeck().filter(d=>interviewDeck(d)&&bankOf(d).length):vocab();
    const menu=list.map(d=>[d.id,(interview?d.nama:kalimat.jalur(d))+' · '+bankOf(d).length]);
    if(list.length)menu.unshift(['all',interview?'Semua deck Mensetsu':'Semua deck · dahulukan yang dipelajari']);
    menu.push(['sample',interview?'6 pertanyaan contoh':'12 kalimat kasual dan sopan']);
    const source=select(ui.main,'Sumber latihan',menu);
    if(interview)audioInterview(ui.main);
    const limit=select(ui.main,'Waktu',(interview?[30,45,60]:[5,10,15]).map(n=>[n,n+' detik']));
    if(!interview)limit.value='10';
    text(ui.main,interview?'Pilih hingga 10 pertanyaan acak per sesi. Jawaban dari kartu tetap di perangkat.':'Terjemahkan ke bahasa Jepang secara spontan. Materi deck memakai pola otomatis. Pilih paket contoh untuk membandingkan ragam kasual dan sopan.');
    small(ui.main,'Pemutaran memakai suara Jepang perangkat. Kamu bisa berlatih tanpa mikrofon.');
    button(ui.main,'Mulai latihan',()=>{
      let cards=[];
      if(source.value==='sample'){
        cards=interview?samples.map(([prompt,answer])=>({prompt,answer,tag:'面接 · Contoh'})):formal.map(([level,casual,answer,prompt,note])=>({tag:level,casual,answer,prompt,note}));
      }else{
        for(const d of list.filter(d=>source.value==='all'||source.value===d.id)){
          const sr=muatBaca(kunci('srs',d.id),{});
          for(const x of bankOf(d)){
            if(interview)cards.push({tag:d.nama,prompt:x.kanji,answer:x.meaning});
            else cards.push({x,tag:d.nama,known:!!sr[kunciItem(x)]});
          }
        }
        if(!interview){
          kalimat.segarkan();
          const chosen=[],seen=new Set();
          for(const c of kocokArray(cards).sort((a,b)=>Number(b.known)-Number(a.known))){
            const s=acakDari(kalimat.buat(c.x));
            if(!s||s.istilah||seen.has(s.jp))continue;
            seen.add(s.jp);chosen.push({tag:c.tag+' · '+(c.known?'Pernah dipelajari':'Baru'),prompt:s.arti,answer:s.jp,note:s.g});
            if(chosen.length===10)break;
          }
          cards=chosen;
        }
      }
      begin(cards.map(x=>({...x,sec:Number(limit.value)})),oral);
    },'primary');
  }
  return setupOral;
};
