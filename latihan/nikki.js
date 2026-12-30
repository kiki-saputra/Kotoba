Kihongo.nikki = function ({ muatJson, node, kunciTgl, jp, acakDari, button, small, row, silence, panel, simpanJson, localStorage, ui }) {
  function diary(){
    const key='kotoba_nikki',entries=muatJson(localStorage,key,{})||{};
    const date=node(ui.main,'input');date.type='date';date.value=kunciTgl(new Date());date.setAttribute('aria-label','Tanggal jurnal');
    const lengthBar=node(ui.main,'progress');
    lengthBar.setAttribute('aria-label','Karakter jurnal');
    const tags=['今日、何をしましたか。','どんな一日でしたか。','明日は何をしたいですか。','今日は何を食べましたか。','最近、何を勉強していますか。'];
    const prompt=jp(ui.main,acakDari(tags));
    button(ui.main,'Ganti ide',()=>{prompt.textContent=acakDari(tags.filter(x=>x!==prompt.textContent))});
    const box=node(ui.main,'textarea');box.lang='ja';box.placeholder='今日は…';box.maxLength=5000;lengthBar.max=box.maxLength;
    const status=small(ui.main,'');status.setAttribute('role','status');
    const bar=row(ui.main);button(bar,'Baca',()=>{
      if(!box.value.trim())return;
      const local=window.speechSynthesis?.getVoices().find(v=>v.localService&&/^ja/i.test(v.lang));
      if(!local){ui.notice.textContent='Untuk privasi, pembacaan jurnal perlu suara Jepang lokal.';return}
      silence();ui.spoken=new SpeechSynthesisUtterance(box.value);ui.spoken.lang='ja-JP';ui.spoken.voice=local;speechSynthesis.speak(ui.spoken);
    });
    button(bar,'Simpan',()=>persist(),'primary');
    const del=button(bar,'Hapus',()=>{
      del.hidden=true;confirmRow.hidden=false;
    });
    const confirmRow=row(ui.main);confirmRow.hidden=true;
    button(confirmRow,'Batal',()=>{del.hidden=false;confirmRow.hidden=true});
    button(confirmRow,'Hapus entri ini',()=>{delete entries[day];box.value='';persist();load()});
    small(ui.main,'Tersimpan otomatis di browser dan ikut dalam backup JSON. Jangan bagikan backup berisi catatan pribadi.');
    const history=panel(ui.main);
    let day=date.value,dirty=false;
    function load(){
      if(!date.value){date.value=day;return}
      silence();day=date.value;box.value=entries[day]||'';dirty=false;
      lengthBar.value=box.value.length;status.textContent=box.value.length+' / 5000';confirmRow.hidden=true;del.hidden=false;
    }
    function persist(){
      clearInterval(ui.timer);
      if(box.value.trim())entries[day]=box.value;
      else delete entries[day];
      const ok=simpanJson(localStorage,key,entries);
      lengthBar.value=box.value.length;status.textContent=(ok?'Tersimpan · ':'Belum tersimpan permanen · ')+box.value.length+' / 5000';dirty=false;
      listEntries();
    }
    function listEntries(){
      history.replaceChildren();node(history,'b','Catatan sebelumnya');
      const dates=Object.keys(entries).sort().reverse();
      if(!dates.length)small(history,'Belum ada catatan.');
      dates.forEach(d=>button(history,d+' · '+entries[d].slice(0,30),()=>{if(dirty)persist();date.value=d;load()}));
    }
    date.onchange=()=>{if(dirty)persist();load()};
    box.oninput=()=>{dirty=true;clearInterval(ui.timer);lengthBar.value=box.value.length;status.textContent='Menulis · '+box.value.length+' / 5000';ui.timer=setTimeout(persist,450)};
    ui.clean=()=>{if(dirty)persist()};load();listEntries();
  }
  return diary;
};
