Kihongo.chat = function ({ text, button, frame, node, save, openMode, fold, norm, small, ui }) {
  // Baris berisi pesan, arti, dan dua respons dengan reaksi berbeda.
  const chats=[
    ['Ren','Ajakan makan','飯 (めし) adalah sebutan akrab untuk makanan. 行かない？ biasa dipakai untuk mengajak.',[
      ['今ひま〜？','Lagi senggang?','うん、暇だよ|Iya, lagi senggang.|よかった！|暇,ひま,うん','あと少しで終わる|Sebentar lagi selesai.|じゃ、ちょっと待つね。|終わる,おわる,あと少し'],
      ['このあと飯行かない？','Habis ini makan, yuk?','いいね、行こう！|Asyik, yuk!|やった！|いいね,行こう,いこう','お腹すいた〜|Lapar nih.|俺も笑|すいた,空いた'],
      ['何食べたい？','Mau makan apa?','ラーメンかな|Ramen kali ya.|駅前にうまい店あるよ！|らーめん','カレーがいいな|Pengin kari.|新しい店、行ってみよ！|かれー'],
      ['駅で待ち合わせでいい？','Ketemu di stasiun aja?','おっけー|Oke.|じゃ、改札で！|おっけー,ok,うん','店で会おう|Ketemu di restorannya aja.|場所送るね！|店,みせ']]],
    ['Yui','Telat ketemu','ごめん、寝坊した！ cocok untuk teman dekat. 着いたら berarti begitu sampai.',[
      ['もう着いた？','Udah sampai?','ごめん、寝坊した！|Maaf, kesiangan!|まじか笑|寝坊,ねぼう','まだ電車の中！|Masih di kereta!|そっか！|電車,でんしゃ'],
      ['あとどれくらい？','Berapa lama lagi?','あと十分くらい|Sekitar sepuluh menit.|じゃ、ここで待つね。|十分,10分,じゅっぷん','あと三十分かな|Sekitar setengah jam.|じゃあ先にお茶してるね。|三十分,30分,さんじゅっぷん'],
      ['焦らなくていいよ〜','Gak perlu buru-buru.','ありがと！|Makasih!|いえいえ！|ありがと','ほんとごめんね|Maaf banget, ya.|気にしないで！|ごめん'],
      ['着いたら教えて！','Kalau udah sampai kabari!','うん、連絡するね|Iya, nanti kukabari.|待ってるね！|連絡,れんらく,うん','電話するよ|Nanti kutelepon.|了解！|電話,でんわ']]],
    ['Sora','Cerita sepulang kerja','おつかれ adalah sapaan sesama rekan. それな dipakai di antara teman untuk menunjukkan persetujuan.',[
      ['おつかれ！もう家？','Capek, ya! Sudah di rumah?','今帰ったとこ|Baru sampai.|おかえり〜|帰った,かえった','まだ会社だよ|Masih di kantor.|え、まだ？|会社,かいしゃ'],
      ['今日めっちゃ忙しかったね','Hari ini sibuk banget, ya.','それな！|Bener banget!|だよね！|それな,うん','もうへとへと…|Aku lelah banget.|わかる〜|へとへと,疲れた'],
      ['明日休みでよかった〜','Untung besok libur.','ほんとにね！|Iya, bener!|やっとだね。|ほんと,本当','助かったよ|Syukurlah.|私も！|助か,たすか'],
      ['明日何するの？','Besok mau ngapain?','一日中寝る！|Tidur seharian!|ゆっくり休んでね！|寝る,ねる','散歩しようかな|Mungkin jalan-jalan.|いいね！楽しんで！|散歩,さんぽ']]]
  ];
  function chatMenu(){
    text(ui.main,'Simulasi lokal · tidak mengirim pesan ke siapa pun. Pilih topik lalu ketik dalam bahasa Jepang atau pakai balasan contoh.');
    chats.forEach(c=>button(ui.main,c[0]+' · '+c[1],()=>chat(c),'tile'));
  }
  function chat([name,title,note,lines]){
    frame(5);node(ui.main,'b',name+' · '+title);
    const progress=node(ui.main,'progress');progress.max=lines.length;
    progress.setAttribute('aria-label','Giliran');
    const log=node(ui.main,'div','','chat');log.setAttribute('aria-live','polite');
    const area=node(ui.main,'div','','panel');let i=0;
    const say=(s,mine=false)=>{text(log,s,mine?'mine':'').lang='ja';log.scrollTop=log.scrollHeight};
    function next(){
      area.replaceChildren();progress.value=Math.min(i+1,lines.length);
      if(i===lines.length){
        const a=ui.stats[5]??={n:0};a.n++;save();
        node(area,'b','Obrolan selesai');text(area,note);button(area,'Ganti topik',()=>openMode(5));return;
      }
      const [q,tr,...raw]=lines[i],opts=raw.map(v=>v.split('|'));
      say(q);fold(area,'Arti pesan',tr);
      const input=node(area,'input');input.lang='ja';input.placeholder='Balas dalam bahasa Jepang';
      const help=node(area,'details');node(help,'summary','Balasan contoh');
      function send(s,o){
        say(s,true);say(o[2]);i++;next();
      }
      opts.forEach(o=>button(help,o[0]+' · '+o[1],()=>send(o[0],o)));
      const submit=button(area,'Kirim',()=>{
        const v=norm(input.value);if(!v)return;
        const strength=o=>Math.max(0,...o[3].split(',').map(norm).filter(k=>v.includes(k)).map(k=>k.length));
        const match=opts.find(o=>norm(o[0])===v)||opts.filter(strength).sort((a,b)=>strength(b)-strength(a))[0];
        if(match)send(input.value,match);
        else {help.open=true;msg.textContent='Belum dikenali oleh skenario ini. Coba salah satu contoh.'}
      },'primary');
      const msg=small(area,'Pencocokan kata kunci · bukan koreksi tata bahasa.');
      input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)submit.click()};
    }
    next();
  }
  return chatMenu;
};
