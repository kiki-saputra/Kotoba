Kihongo.kosakata = function ({ select, kalimat, node, muatBaca, kunci, semuaArah, arahBerlaku, kocokArray, kunciItem, acakDari, begin, small, jp, choices, text, button, vocab, bankOf, ui }) {
  function wordMenu(){
    const decksOK=vocab();
    const pick=select(ui.main,'Deck',[['','Semua deck kosakata'],...decksOK.map(d=>[d.id,kalimat.jalur(d)])]);
    const info=node(ui.main,'div','','panel');
    function refresh(){
      info.replaceChildren();ui.notice.textContent='';
      const use=decksOK.filter(d=>!pick.value||pick.value===d.id);
      const totals=use.map(d=>muatBaca(kunci('stat',d.id),{}));
      const ranks=semuaArah.map(a=>{
        let n=0,ok=0;
        totals.forEach(st=>{n+=st[a.nama]?.total||0;ok+=st[a.nama]?.benar||0});
        return {a,n,ok,ratio:n?ok/n:2};
      }).sort((a,b)=>a.ratio-b.ratio||b.n-a.n);
      function playWords(direction){
        const bank=use.flatMap(bankOf);
        const pools=new Map();
        for(const dir of direction?[direction]:semuaArah){
          const map=new Map();
          for(const x of bank){
            if(!arahBerlaku(x).includes(dir))continue;
            const q=x[dir.soal],a=x[dir.jawab];
            if(!map.has(q))map.set(q,new Set());
            map.get(q).add(a);
          }
          const values=[...new Set([...map.values()].flatMap(s=>[...s]))];
          if(values.length>1)pools.set(dir,{map,values});
        }
        const questions=[],used=new Set();
        for(const x of kocokArray(bank)){
          const key=kunciItem(x);
          if(used.has(key))continue;
          const dirs=arahBerlaku(x).filter(d=>pools.has(d));
          if(!dirs.length)continue;
          const d=acakDari(dirs),pool=pools.get(d),q=x[d.soal],correct=x[d.jawab];
          const decoys=kocokArray(pool.values.filter(v=>!pool.map.get(q).has(v))).slice(0,3);
          if(!decoys.length)continue;
          questions.push({x,d,q,options:[correct,...decoys]});used.add(key);
          if(questions.length===(direction?20:100))break;
        }
        begin(questions,r=>{
          small(ui.main,r.d.nama);jp(ui.main,r.q);
          choices('Pilih jawaban',r.options,[r.x.kanji,r.x.reading,r.x.meaning].join(' · '));
        },100,false);
      }
      if(ui.mode===9){
        node(info,'h2','♥ ♥ ♥');text(info,'Satu jawaban salah mengurangi satu nyawa. Bertahan hingga 100 kartu dalam satu sesi.');
        small(info,'Rekor · '+(ui.stats[9]?.best||0)+' benar');
        button(info,'Mulai Survival',()=>playWords(null),'primary');return;
      }
      text(info,ranks[0].n?'Akurasi terendah · '+ranks[0].a.nama:'Belum ada statistik. Kamu bisa memilih arah untuk berlatih.');
      small(info,'Dari kuis utama. Sampel kecil bisa membuat persentase berubah cepat. Ketuk arah untuk berlatih hingga 20 soal.');
      ranks.forEach(({a,n,ok},i)=>{
        const b=button(info,a.nama+' · '+(n?Math.round(100*ok/n)+'% ('+ok+'/'+n+')':'Belum ada data'),()=>playWords(a),!i&&n?'selected':'');
        if(n){const m=node(b,'progress');m.max=n;m.value=ok}
      });
    }
    pick.onchange=refresh;refresh();
  }
  return wordMenu;
};
