(() => {
  const key='kihongo_pomodoro_v1', names=['Fokus','Istirahat pendek','Istirahat panjang'];
  const dialog=document.createElement('dialog'), mini=document.createElement('button');
  dialog.id='pomo';
  dialog.setAttribute('aria-label','Pomodoro');
  mini.id='pomo-mini';
  mini.hidden=true;
  dialog.innerHTML=`
    <header><strong style="font-size:21px">Pomodoro</strong><button id="pom-close">Kecilkan</button></header>
    <div id="pom-ring"><div><b id="pom-mode"></b><strong id="pom-time" role="timer"></strong><small id="pom-cycle"></small></div></div>
    <footer><button id="pom-toggle"></button><button id="pom-skip">Lewati</button></footer>
    <p id="pom-note" role="status"></p>
    <small>Hari ini · selama fokus</small>
    <section><span><b id="pom-count"></b>sesi selesai</span><span><b id="pom-min"></b>menit</span><span><b id="pom-cards"></b>kartu dijawab</span></section>
    <details><summary>Durasi & pengingat</summary>
    <form>${['Fokus','Pendek','Panjang'].map((name,i)=>`<label>${name} (mnt)<input type="number" min="1" max="180" required id="pom-d${i}"></label>`).join('')}
    <button>Simpan durasi</button></form>
    <p><label><input style="display:inline;width:auto" type="checkbox" id="pom-sound"> Bunyi saat selesai</label></p>
    <button id="pom-alert">Aktifkan notifikasi</button>
    <p><small>Pengingat bisa terlambat saat browser tertidur. Jika ditutup, waktu diperbarui saat dibuka kembali.</small></p>
    <button id="pom-stop">Akhiri siklus</button></details>`;
  document.body.append(dialog,mini);
  const el=id=>dialog.querySelector('#pom-'+id);
  let state={dur:[25,5,15],mode:0,cycle:0,left:1500000,end:0,sound:true,stats:{}};
  try { Object.assign(state,JSON.parse(localStorage.getItem(key))); } catch {}
  function save(){
    try { localStorage.setItem(key,JSON.stringify(state)); }
    catch { el('note').textContent='Timer berjalan tanpa penyimpanan.'; }
  }
  const day=t=>new Date(t).toDateString();
  function stats(t){
    return state.stats[day(t)] ||= {ms:0,count:0,cards:0};
  }
  function account(now){
    if(state.mode || !state.end)return;
    let start=state.end-state.left;
    const stop=Math.min(now,state.end);
    while(start<stop){
      const next=Math.min(stop,new Date(start).setHours(24,0,0,0));
      stats(start).ms+=next-start;
      start=next;
    }
  }
  let audio;
  function unlock(){
    if(!state.sound || !window.AudioContext)return;
    audio ||= new AudioContext();
    audio.resume().catch(()=>{});
  }
  async function notify(message){
    if(state.sound && audio){
      const tone=audio.createOscillator(),gain=audio.createGain();
      tone.frequency.value=740;
      gain.gain.setValueAtTime(.15,audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.75);
      tone.connect(gain).connect(audio.destination);
      tone.start();tone.stop(audio.currentTime+.8);
    }
    if(window.Notification?.permission!=='granted')return;
    try {
      const reg=await navigator.serviceWorker?.getRegistration();
      if(reg)await reg.showNotification(message,{tag:'pomodoro'});
      else new Notification(message);
    } catch { el('note').textContent='Notifikasi perangkat tidak tersedia.'; }
  }
  function prepare(mode){
    state.mode=mode;
    state.skipped=false;
    state.current=null;
    state.left=state.dur[mode]*60000;
    state.end=0;
    state.paused=false;
  }
  function tick(){
    const now=Date.now();
    if(state.end && now>=state.end){
      account(state.end);
      if(!state.mode){
        stats(state.end).count++;
        state.cycle++;
      }
      state.done=names[state.mode]+' selesai';
      if(state.mode===2)state.cycle=0;
      prepare(state.mode?0:state.cycle===4?2:1);
      save();
      notify(state.done);
    }
    const left=state.end?state.end-now:state.left;
    const sec=Math.ceil(left/1000);
    const time=[Math.floor(sec/60),sec%60].map(v=>String(v).padStart(2,'0')).join(':');
    mini.hidden=dialog.open || !(state.end||state.paused||state.done);
    const label=state.done||((state.paused?'Jeda · ':'')+time);
    if(mini.textContent!==label)mini.textContent=label;
    if(!dialog.open)return;
    el('time').textContent=time;
    el('ring').style.setProperty('--pct',100*left/((state.current||state.dur[state.mode])*60000)+'%');
    el('cycle').textContent='Sesi '+(state.cycle+(state.mode&&!state.skipped?0:1))+' dari 4'+(state.paused?' · Dijeda':'');
    el('mode').textContent=names[state.mode];
    el('toggle').textContent=state.end?'Jeda':state.paused?'Lanjutkan':state.mode?'Mulai istirahat':'Mulai fokus';
    el('skip').hidden=!state.mode && !state.end && !state.paused;
    const today=stats(now);
    const live=state.end&&!state.mode?Math.max(0,now-Math.max(state.end-state.left,new Date(now).setHours(0,0,0,0))):0;
    el('min').textContent=Math.floor((today.ms+live)/60000);
    el('count').textContent=today.count;
    el('cards').textContent=today.cards;
    if(state.done)el('note').textContent=state.done+'. Mulai saat kamu siap.';
  }
  el('toggle').onclick=()=>{
    const now=Date.now();
    if(state.end && now>=state.end)return tick();
    if(state.end){
      account(now);
      state.left=state.end-now;
      state.paused=true;
      state.end=0;
    }else{
      state.end=now+state.left;
      state.paused=false;
      state.done='';
      unlock();
    }
    el('note').textContent='';
    save();tick();
  };
  function reset(){
    account(Date.now());
    if(state.mode===2||!state.mode)state.cycle=0;
    state.done='';
    el('note').textContent='';
    prepare(0);save();tick();
  }
  el('skip').onclick=()=>{
    if(state.mode)return reset();
    account(Date.now());
    prepare(1);
    state.skipped=true;
    save();tick();
  };
  el('stop').onclick=()=>{state.cycle=0;reset()};
  dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const dur=names.map((_,i)=>el('d'+i).valueAsNumber);
    const busy=state.end||state.paused;
    if(busy)state.current ||= state.dur[state.mode];
    state.dur=dur;
    if(!busy)prepare(state.mode);
    el('note').textContent=busy?'Durasi berlaku mulai sesi berikutnya.':'Durasi disimpan.';
    save();tick();
  };
  el('sound').onchange=e=>{state.sound=e.target.checked;unlock();save()};
  function permission(){
    const value=window.Notification?.permission;
    el('alert').disabled=value!=='default';
    el('alert').textContent=value==='granted'?'Notifikasi aktif':value==='default'?'Aktifkan notifikasi':value==='denied'?'Notifikasi diblokir browser':'Notifikasi tidak tersedia';
  }
  el('alert').onclick=async()=>{await Notification.requestPermission();permission()};
  function open(){
    unlock();
    names.forEach((_,i)=>el('d'+i).value=state.dur[i]);
    el('sound').checked=state.sound;
    permission();
    dialog.showModal();tick();
  }
  document.getElementById('pomo-open').onclick=open;
  el('close').onclick=()=>dialog.close();
  dialog.onclose=tick;
  let drag;
  mini.onpointerdown=e=>{
    const r=mini.getBoundingClientRect();
    drag={x:e.clientX,y:e.clientY,r,moved:false};
    mini.setPointerCapture(e.pointerId);
  };
  mini.onpointermove=e=>{
    if(!drag||!e.buttons)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(Math.hypot(x,y)<5)return;
    drag.moved=true;
    mini.style.right=Math.max(0,Math.min(innerWidth-mini.offsetWidth,innerWidth-drag.r.right-x))+'px';
    mini.style.bottom=Math.max(0,Math.min(innerHeight-mini.offsetHeight,innerHeight-drag.r.bottom-y))+'px';
  };
  mini.onclick=e=>{if(!drag?.moved||!e.detail)open();drag=null};
  // Native modal dialogs make controls outside them inert.
  function attach(){
    const host=[...document.querySelectorAll('dialog[open]')].filter(d=>d!==dialog).pop()||document.body;
    if(mini.parentNode!==host)host.append(mini);
  }
  new MutationObserver(records=>{
    if(!mini.isConnected||records.some(r=>r.attributeName==='open'))attach();
  }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  document.addEventListener('kihongo-card',()=>{
    if(!state.mode && state.end>Date.now()){stats(Date.now()).cards++;save()}
  });
  window.addEventListener('storage',e=>{
    if(e.key===key&&e.newValue){state=JSON.parse(e.newValue);tick()}
  });
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('pageshow',tick);
  setInterval(()=>{if(state.end||dialog.open)tick()},500);
  tick();
})();
