Kihongo.kalimat = function ({ el, cari, muatJson, kunciItem, tampilToast, ucap, simpanStr, henti, muatBaca, kunci, simpanJson, kocokArray, wadahLanjut, acakDari, localStorage, daftarDeck }) {
  const pintu = el('rei-deck');
  const dialog = document.createElement('dialog');
  dialog.id = 'rei';
  document.body.appendChild(dialog);
  function jalur(d) {
    if (!d || d.folder) return '';
    const nama = [d.nama];
    while (d.induk && nama.length < 12) {
      d = cari(d.induk);
      if (!d) return '';
      nama.unshift(d.nama);
    }
    if (nama.some(n=>/^(PM|TBH|MENSETSU|KANJI|BUNPOU)$/i.test(n.trim()))) return '';
    if (!/^N3 (ASLI|CURAH)$/i.test(nama[0]) &&
        !(nama.length === 2 && /^KOTOBA$/i.test(nama[0]) && /^(RS|N5|N4)$/i.test(nama[1])) &&
        !(nama.length === 1 && /^(RS|N5|N4)$/i.test(nama[0]))) return '';
    return nama.join(' › ');
  }
  const pola = new Map();
  function daftar(kata, ...contoh) {
    kata.split(' ').forEach(k=>pola.set(k,contoh));
  }
  daftar('ご飯 パン 肉 魚 卵 野菜 果物 朝ご飯 昼ご飯 晩ご飯 りんご みかん ケーキ 寿司 おにぎり カレー ラーメン アイスクリーム チョコレート うどん そば サラダ お菓子 牛肉 豚肉 鶏肉 豆腐 納豆 チーズ バナナ スープ ピザ サンドイッチ 料理',
    ['今朝:けさ @/を 食べました:たべました','Tadi pagi saya makan $.','を menandai makanan yang dimakan. ました menunjukkan kejadian lampau.'],
    ['一緒:いっしょ/に @/を 食べませんか:たべませんか','Mau makan $ bersama?','ませんか bisa digunakan untuk mengajak dengan sopan.']);
  daftar('水 お水 お茶 コーヒー 紅茶 ジュース 牛乳 ビール お酒 ワイン 緑茶 ミルク コーラ 日本酒',
    ['冷たい:つめたい @/を ください','Tolong beri saya $ dingin.','Kata sifat 冷たい langsung menerangkan kata benda.'],
    ['食後:しょくご/に @/を 飲みます:のみます','Saya minum $ setelah makan.','に menunjukkan waktu dan を menunjukkan objek.']);
  daftar('学校 大学 会社 銀行 駅 店 スーパー 本屋 図書館 レストラン 映画館 病院 台所 郵便局 駐車場 部屋 教室 公園 デパート 工場 トイレ 事務所 美術館 博物館 空港 ホテル 市役所 喫茶店 コンビニ 病室 屋上 食堂 教会 花屋 薬局 体育館 動物園 旅館 交番 玄関 海 山 川 町 村 日本 東京 大阪 インド インドネシア',
    ['今:いま @/に います','Sekarang saya ada di $.','に menandai tempat keberadaan seseorang.'],
    ['明日:あした @/へ 行きます:いきます','Besok saya pergi ke $.','へ dibaca e dan menandai arah tujuan.']);
  daftar('冷蔵庫 電子レンジ ワイングラス コーヒーカップ ガラスのコップ テーブル 机 椅子 いす ベッド テレビ 電話 パソコン カメラ 時計 鞄 かばん 財布 傘 窓 ドア 包丁 皿 コップ スプーン フォーク 携帯電話 自転車 自動車 車 鍵 かぎ 靴 帽子 服 箱 本 辞書 雑誌 ノート 鉛筆 ペン ボールペン 消しゴム シャツ ネクタイ カップ 袋 毛布 エアコン 洗濯機 掃除機 眼鏡 指輪 ネックレス',
    ['これ/は 私:わたし/の @/です','Ini $ saya.','の menunjukkan kepemilikan.'],
    ['新しい:あたらしい @/が 欲しいです:ほしいです','Saya ingin $ baru.','が menandai benda yang diinginkan dengan 欲しい.']);
  daftar('私 あなた 彼 彼女 母 父 兄 姉 弟 妹 先生 友達 両親 家族 お母さん お父さん 子供 子ども 息子 娘 祖母 祖父 先輩 友人 社長 部長 奥さん 夫 妻 学生 教師 医者 看護師 弁護士 記者',
    ['@/は 今:いま 家:いえ/に います','$ sekarang ada di rumah.','は menunjukkan topik, に menunjukkan tempat.'],
    ['@/も 日本語:にほんご/を 勉強しています:べんきょうしています','$ juga sedang belajar bahasa Jepang.','も berarti juga. ています menunjukkan kegiatan yang berlangsung.']);
  daftar('甘い 美味しい おいしい 辛い 苦い 酸っぱい 熱い 冷たい ぬるい まずい',
    ['この 料理:りょうり/は とても @/です','Masakan ini sangat $.','とても memperkuat sifat.'],
    ['これ/は 少し:すこし @/です','Ini agak $.','少し berarti sedikit atau agak.']);
  daftar('作ります 作る',
    ['母:はは/は 晩ご飯:ばんごはん/を 作ります:つくります','Ibu membuat makan malam.','を menunjukkan hasil yang dibuat.'],
    ['一緒:いっしょ/に ケーキ/を 作りましょう:つくりましょう','Ayo membuat kue bersama.','ましょう mengajak orang lain melakukan sesuatu bersama.']);
  daftar('働きます 働く',
    ['私:わたし/は 日本:にほん/の 会社:かいしゃ/で 働いています:はたらいています','Saya bekerja di perusahaan Jepang.','で menandai tempat kegiatan.'],
    ['来年:らいねん/から 東京:とうきょう/で 働きます:はたらきます','Mulai tahun depan saya bekerja di Tokyo.','から menandai awal waktu.']);
  daftar('探します 探す',['今:いま 鍵:かぎ/を 探しています:さがしています','Saya sedang mencari kunci.','ています menunjukkan kegiatan yang berlangsung.'],['一緒:いっしょ/に 部屋:へや/を 探しましょう:さがしましょう','Ayo mencari kamar bersama.','ましょう dipakai untuk mengajak.']);
  daftar('診ます 診る',['医者:いしゃ/が 患者:かんじゃ/を 診ます:みます','Dokter memeriksa pasien.','が menandai pelaku, を menandai pasien yang diperiksa.'],['先生:せんせい/が 弟:おとうと/を 診てくれました:みてくれました','Dokter telah memeriksa adik laki-laki saya.','てくれました menyatakan tindakan yang membantu pihak pembicara.']);
  daftar('有ります あります',['机:つくえ/の 上:うえ/に 本:ほん/が あります','Ada buku di atas meja.','あります menunjukkan keberadaan benda.'],['駅:えき/の 前:まえ/に 店:みせ/が あります','Ada toko di depan stasiun.','の前に berarti di depan.']);
  daftar('居ます います',['庭:にわ/に 猫:ねこ/が います','Ada kucing di halaman.','います digunakan untuk makhluk hidup yang bergerak.'],['教室:きょうしつ/に 誰:だれ/が いますか','Siapa yang ada di kelas?','誰が menanyakan siapa.']);
  daftar('〜さん ～さん',['田中:たなか/さん/は 先生:せんせい/です','Pak Tanaka adalah guru.','さん adalah sapaan hormat setelah nama.'],['山田:やまだ/さん/も 来ます:きます','Bu Yamada juga akan datang.','も berarti juga.']);
  daftar('〜ちゃん ～ちゃん',['花:はな/ちゃん/は 元気:げんき/です','Hana-chan sehat.','ちゃん adalah sapaan akrab.'],['私:わたし/は 花:はな/ちゃん/と 遊びます:あそびます','Saya bermain dengan Hana-chan.','と berarti bersama.']);
  daftar('昨日 今日 明日 明後日 あさって 来週 先週 来月 先月 来年 去年 今週 今月 今年 今朝 今晩',
    ['試験:しけん/は @/です','Ujiannya $.','は menunjukkan topik pembicaraan.'],
    ['誕生日:たんじょうび/は @/ですか','Apakah ulang tahunnya $?','か mengubah pernyataan menjadi pertanyaan.']);
  daftar('日本語 英語 中国語 インドネシア語 韓国語 漢字 文法 数学 化学 理科',
    ['毎日:まいにち @/を 勉強します:べんきょうします','Saya belajar $ setiap hari.','毎日 menunjukkan kebiasaan.'],
    ['友達:ともだち/に @/を 教えます:おしえます','Saya mengajarkan $ kepada teman.','に menunjukkan penerima pelajaran.']);
  daftar('電車 バス タクシー 地下鉄 新幹線 飛行機 船',
    ['東京:とうきょう/まで @/で 行きます:いきます','Saya pergi ke Tokyo naik $.','で menunjukkan alat transportasi.'],
    ['初めて:はじめて @/に 乗りました:のりました','Saya naik $ untuk pertama kalinya.','乗る memakai に untuk kendaraan yang dinaiki.']);
  daftar('食べる 食べます',['朝:あさ/は パン/を 食べます:たべます','Pagi hari saya makan roti.','は menandai waktu sebagai topik.'],['今:いま 何:なに/を 食べたいですか:たべたいですか','Sekarang kamu ingin makan apa?','たい menyatakan keinginan.']);
  daftar('勉強する 勉強します',['毎晩:まいばん 漢字:かんじ/を 勉強します:べんきょうします','Setiap malam saya belajar kanji.','毎晩 menunjukkan kebiasaan.'],['図書館:としょかん/で 一緒:いっしょ/に 勉強しましょう:べんきょうしましょう','Ayo belajar bersama di perpustakaan.','で menandai tempat belajar.']);
  daftar('朝ご飯 昼ご飯 晩ご飯 朝食 昼食 夕食 夕ご飯',
    ['昨日:きのう/は 家:いえ/で @/を 食べました:たべました','Kemarin saya $ di rumah.','で menunjukkan lokasi kegiatan, ました menandai masa lampau.'],
    ['もう @/を 食べましたか:たべましたか','Apakah kamu sudah $?','もう dengan bentuk lampau menanyakan apakah sesuatu sudah dilakukan.']);
  daftar('行きます 行く',['明日:あした 東京:とうきょう/へ 行きます:いきます','Besok saya pergi ke Tokyo.','へ menandai tujuan.'],['一緒:いっしょ/に 映画館:えいがかん/へ 行きましょう:いきましょう','Ayo pergi ke bioskop bersama.','ましょう dipakai untuk mengajak.']);
  daftar('読みます 読む',['夜:よる/に 本:ほん/を 読みます:よみます','Saya membaca buku pada malam hari.','を menunjukkan objek yang dibaca.'],['この 漫画:まんが/を 読みましたか:よみましたか','Apakah kamu sudah membaca komik ini?','ましたか menanyakan hal yang sudah terjadi.']);
  daftar('入れます 入れる',['コーヒー/に 砂糖:さとう/を 入れます:いれます','Saya memasukkan gula ke dalam kopi.','に menandai tujuan dan を menandai benda yang dimasukkan.'],['鞄:かばん/に 本:ほん/を 入れました:いれました','Saya memasukkan buku ke tas.','ました menunjukkan tindakan yang sudah terjadi.']);
  daftar('参加します 参加する',['週末:しゅうまつ/に 試合:しあい/に 参加します:さんかします','Saya ikut pertandingan akhir pekan ini.','に menunjukkan kegiatan yang diikuti.'],['会議:かいぎ/に 誰:だれ/が 参加しますか:さんかしますか','Siapa yang ikut rapat?','誰が menanyakan pelaku.']);
  daftar('間に合います 間に合う',['今:いま/なら 電車:でんしゃ/に 間に合います:まにあいます','Kalau sekarang, kita masih sempat naik kereta.','なら menunjukkan syarat.'],['授業:じゅぎょう/に 何とか:なんとか 間に合いました:まにあいました','Saya akhirnya berhasil tiba tepat waktu untuk kelas.','何とか berarti dengan suatu cara atau dengan susah payah.']);
  daftar('遅れます 遅れる',['今朝:けさ 電車:でんしゃ/が 遅れました:おくれました','Tadi pagi kereta terlambat.','が menunjukkan apa yang terlambat.'],['会議:かいぎ/に 少し:すこし 遅れます:おくれます','Saya akan sedikit terlambat menghadiri rapat.','に menunjukkan acara yang akan dihadiri.']);
  daftar('協力します 協力する',['みんな/で 協力しましょう:きょうりょくしましょう','Mari kita semua bekerja sama.','みんなで berarti bersama-sama.'],['私:わたし/も 調査:ちょうさ/に 協力します:きょうりょくします','Saya juga ikut membantu penelitian.','に menunjukkan kegiatan yang dibantu.']);
  const bawaan = null;
  let jenis = bawaan || muatJson(localStorage,'kotoba_rei_pola',{});
  function tambahan(w) {
    const jenisKata = jenis[w];
    if(jenisKata==='n') return [
      ['授業:じゅぎょう/で @/について 学びました:まなびました','Di kelas saya belajar tentang $.','について berarti tentang. で menunjukkan tempat atau situasi belajar.'],
      ['昨日:きのう @/の 話:はなし/を しました','Kemarin kami mengobrol soal $.','の menghubungkan topik dengan 話. 話をする berarti membicarakan.'],
      ['@/について もっと 知りたいです:しりたいです','Saya ingin tahu lebih banyak tentang $.','もっと berarti lebih banyak, たい menyatakan keinginan.']];
    if(jenisKata==='v')return [
      ['時々:ときどき @/こと/が あります','Kadang-kadang $.' ,'Bentuk kamus + ことがある menunjukkan sesuatu yang kadang terjadi.'],
      ['これ/から @/かもしれません','Mungkin sebentar lagi $.','かもしれません menyatakan kemungkinan.']];
    if(jenisKata==='i'||jenisKata==='a')return [
      ['これ/は とても @/です','Ini sangat $.','とても memperkuat sifat.'],
      ['あれ/も @/ですか','Apakah itu juga $?','も berarti juga dan か menandai pertanyaan.']];
  }
  const kata = x=>String(x.kanji && x.kanji!=='-' ? x.kanji : x.reading).split(/[／/（(]/)[0].trim();
  function buat(x) {
    const w=kata(x), arti=String(x.meaning).split(/[,;[(（]/)[0].trim() || x.meaning;
    let baca=(x.reading && x.reading!=='-' ? x.reading : w).split(/[／/（(]/)[0].trim();
    let data=pola.get(w), istilah=false;
    const makan={朝ご飯:'sarapan',昼ご飯:'makan siang',晩ご飯:'makan malam',朝食:'sarapan',昼食:'makan siang',夕食:'makan malam',夕ご飯:'makan malam'};
    if (!data && /ます$/.test(w) && /ます$/.test(baca) && !/[〜～［]/.test(w)) {
      data=[['昨日:きのう/も @ました','Kemarin juga '+arti+'.','ます menjadi ました untuk bentuk lampau yang sopan.'],
            ['明日:あした/も @か','Apakah besok juga '+arti+'?','も berarti juga. か membuat kalimat menjadi pertanyaan.']];
    }
    if (!data && /する$/.test(w)) {
      data=[['午後:ごご/に @予定:よてい/です','Rencananya akan '+arti+' sore ini.','Kata kerja bentuk kamus diikuti 予定です menyatakan rencana.'],
            ['今:いま/から @つもり/です','Saya berniat '+arti+' mulai sekarang.','つもりです menunjukkan niat.']];
    }
    if (!data) data=tambahan(w);
    if (!data) {
      istilah=true;
      data=[['先生:せんせい/に 「@」/の 意味:いみ/を 聞きました:ききました','Saya bertanya kepada guru tentang arti “'+w+'”.','に menunjukkan orang yang ditanya. の menghubungkan istilah dengan 意味 (arti).'],
            ['ノート/に 「@」/と 書きました:かきました','Saya menulis “'+w+'” di buku catatan.','と menandai isi kutipan, に menunjukkan tempat menulis.'],
            ['今日:きょう/は 「@」/を 復習します:ふくしゅうします','Hari ini saya mengulang materi “'+w+'”.','は menandai topik waktu. を menandai materi yang diulang.']];
    }
    const hira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
    return data.map(([p,t,g])=>{
      const groups=p.split(' ').map(part=>part.split('/').map(tok=>{
        if(tok==='@ました') return [w.slice(0,-2)+'ました',hira(baca.slice(0,-2)+'ました')];
        const [j,r]=tok.split(':');
        if(tok.startsWith('@') && tok.includes(':')) return [j.replace('@',w),hira(baca+r)];
        return [j.replace('@',w),hira((r||j).replace('@',baca))];
      }));
      const flat=groups.flat(), jp=flat.map(z=>z[0]).join('')+(/[?？]$/.test(t)?'？':'。');
      return {groups,jp,kana:groups.map(a=>a.map(z=>z[1]).join('')).join(' '),arti:t.replace('$',makan[w]||arti),g,istilah};
    });
  }
  // Cache per deck, selalu cocokkan dengan isi kartu saat ini.
  let db;
  function basis() {
    if (!db) db=new Promise((ok,no)=>{
      const r=indexedDB.open('kihongo-kalimat',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('deck');
      r.onsuccess=()=>ok(r.result);
      r.onerror=r.onblocked=()=>no(Error());
    });
    return db;
  }
  async function materi(id,bank) {
    const versi='3:'+JSON.stringify(bank.map(x=>jenis[kata(x)]))+JSON.stringify(bank.map(kunciItem));
    try {
      const koneksi=await basis();
      const cache=await new Promise((ok,no)=>{
        const r=koneksi.transaction('deck').objectStore('deck').get(id);
        r.onsuccess=()=>ok(r.result); r.onerror=no;
      });
      if(cache && cache.versi===versi) return cache.contoh;
      const contoh=bank.map(buat);
      await new Promise((ok,no)=>{
        const tx=koneksi.transaction('deck','readwrite');
        tx.oncomplete=ok; tx.onabort=no;
        tx.objectStore('deck').put({versi,contoh},id);
      });
      return contoh;
    } catch(e) { tampilToast('Cache kalimat tidak tersedia. Latihan tetap bisa digunakan.'); return bank.map(buat); }
  }
  function node(parent,tag,txt,cls) {
    const n=document.createElement(tag);
    if(txt!=null)n.textContent=txt;
    if(cls)n.className=cls;
    parent.appendChild(n); return n;
  }
  function btn(p,t,f,c='') {const b=node(p,'button',t,c); b.type='button'; b.onclick=f; return b;}
  function suara(p,s) {btn(p,'▶ Dengarkan',e=>ucap({kanji:s.jp},e.currentTarget));}
  function bacaDi(p,s) {
    node(p,'small',s.istilah?'Latihan istilah · kutipan':'Contoh pemakaian · pola otomatis');
    const j=node(p,'p',s.jp,'rei-jp');j.lang='ja';
    const r=node(p,'p',s.kana,'rei-kana');r.lang='ja';
    const a=node(p,'p',s.arti);
    const row=node(p,'div',null,'rei-row');
    suara(row,s);
    for(const [n,label,key] of [[r,'Hiragana','kana'],[a,'Arti','arti']]) {
      n.hidden=localStorage.getItem('kotoba_rei_'+key)==='0';
      const b=btn(row,'',()=>{n.hidden=!n.hidden;simpanStr(localStorage,'kotoba_rei_'+key,n.hidden?'0':'1');sync()});
      function sync(){ b.textContent=(n.hidden?'Tampilkan ':'Sembunyikan ')+label.toLowerCase(); }
      sync();
    }
    const detail=node(p,'details');node(detail,'summary','Bunpou · tata bahasa');node(detail,'p',s.g);
  }
  let token=0;
  dialog.onclose=()=>{token++;henti()};
  function buka(d,latih) {
    jenis=muatJson(localStorage,'kotoba_rei_pola',bawaan || {});
    const pilihan=daftarDeck().filter(x=>jalur(x)&&muatBaca(kunci('bank',x.id),[]).length);
    if(!pilihan.length){tampilToast('Belum ada deck RS, N5, N4 atau N3 yang berisi kartu.');return;}
    dialog.replaceChildren();
    const box=node(dialog,'div',null,'rei-wrap');
    const head=node(box,'div',null,'rei-row');
    const back=btn(head,'',()=>dialog.close(),'lat-nav');
    back.setAttribute('aria-label','Tutup');
    node(back,'span','','ik ik-bawah');
    node(head,'b','例文  ·  Kalimat','rei-grow');
    const tabs=node(box,'div',null,'rei-row');
    const contoh=btn(tabs,'Contoh kalimat',()=>{latih=false;reset()});
    const susun=btn(tabs,'Susun kalimat',()=>{latih=true;reset()});
    const pilih=node(box,'select');pilih.setAttribute('aria-label','Deck kalimat');
    pilihan.forEach(x=>node(pilih,'option',jalur(x)).value=x.id);
    if(d && pilihan.includes(d)) pilih.value=d.id;
    const cariKata=node(box,'input');cariKata.type='search';cariKata.placeholder='Cari kata, hiragana, atau arti';
    const set=node(box,'div',null,'rei-row');
    const level=node(set,'select');level.setAttribute('aria-label','Kesulitan');
    ['Mudah · hiragana','Sedang · kanji','Sulit · partikel dan pengecoh'].forEach(x=>node(level,'option',x));
    const label=node(box,'label'), cek=node(label,'input');cek.type='checkbox';
    cek.checked=localStorage.getItem('kotoba_rei_kuis')==='1';
    cek.onchange=()=>simpanStr(localStorage,'kotoba_rei_kuis',cek.checked?'1':'0');
    label.append(' Tampilkan contoh setelah menjawab kuis kosakata');
    const extra=node(box,'details');
    const judul=node(extra,'summary');
    function infoPola(){judul.textContent='Pola tambahan · '+Object.keys(jenis).length+' kata';}
    infoPola();
    node(extra,'p','Pilih Kihongo-pola.json untuk menambah variasi kalimat. Pola otomatis mengikuti arti di kartu. Periksa konteksnya saat belajar.');
    const file=node(extra,'input');file.type='file';file.accept='.json';
    const kabar=node(extra,'p');
    file.onchange=async()=>{
      try{
        const pack=JSON.parse(await file.files[0].text());
        if(pack.kihongoPola!==1||!pack.jenis||!Object.values(pack.jenis).every(v=>['n','i','v','a'].includes(v)))throw Error();
        jenis=pack.jenis;
        const ok=simpanJson(localStorage,'kotoba_rei_pola',jenis);
        infoPola();kabar.textContent=ok?'Pola sudah aktif.':'Pola aktif sementara. Penyimpanan penuh.';
        await muat();
      }catch(e){kabar.textContent='Pilih file pola yang sesuai. Backup progres tidak perlu diimpor di sini.'}
      file.value='';
    };
    const area=node(box,'div',null,'rei-area');
    let semua=[],list=[],pos=0,nomor=0;
    pilih.onchange=()=>{cariKata.value='';muat()};
    cariKata.oninput=reset; level.onchange=reset;
    dialog.showModal();muat();
    async function muat(){
      const i=++token,id=pilih.value;
      semua=[];area.textContent='Menyiapkan kalimat…';
      const b=muatBaca(kunci('bank',id),[]),sr=muatBaca(kunci('srs',id),{});
      const rows=await materi(id,b);
      if(i!==token)return;
      semua=b.map((x,n)=>({x,rows:rows[n],known:!!sr[kunciItem(x)]}));
      reset();
    }
    function reset(){
      contoh.className=latih?'':'rei-main';susun.className=latih?'rei-main':'';
      set.hidden=!latih;
      const q=cariKata.value.toLowerCase().trim();
      list=semua.filter(({x})=>[x.kanji,x.reading,x.meaning].join(' ').toLowerCase().includes(q));
      if(latih) list=kocokArray(list.slice());
      list.sort((a,b)=>Number(b.known)-Number(a.known));
      pos=0;nomor=latih ? Math.floor(Math.random()*6) : 0;render();
    }
    function maju(){if(++pos>=list.length){pos=0;nomor++}render()}
    function render(){
      area.replaceChildren(); dialog.scrollTop=0;henti();
      if(!list.length){area.textContent='Tidak ada kartu yang cocok.';return;}
      const {x,rows,known}=list[pos];
      const nav=node(area,'div',null,'rei-row');
      node(nav,'small',(pos+1)+' / '+list.length+(known?' · Pernah dipelajari':' · Baru'),'rei-grow');
      const bar=node(area,'progress');bar.max=list.length;bar.value=pos+1;
      bar.setAttribute('aria-label','Posisi kalimat');
      if(!latih){
        btn(nav,'‹ Sebelumnya',()=>{pos=(pos+list.length-1)%list.length;render()});
        btn(nav,'Berikutnya ›',maju);
        node(area,'h2',x.kanji+'  ·  '+x.reading);
        node(area,'p',x.meaning);
        rows.forEach(s=>bacaDi(node(area,'section'),s));
      } else main(x,rows[nomor%rows.length]);
    }
    function main(x,s){
      const lv=level.selectedIndex;
      const key='kotoba_rei_stat_'+pilih.value+'_'+lv;
      const stat=muatJson(localStorage,key,{n:0,ok:0});
      const info=node(area,'small');
      function skor(){info.textContent='Benar '+stat.ok+' dari '+stat.n+' soal selesai · deck dan level ini';}
      skor();
      const card=node(area,'section');
      node(card,'small',s.istilah?'Latihan istilah · '+x.meaning:'Susun sesuai pola contoh');
      node(card,'h3',s.arti);
      const jawaban=node(card,'div',null,'rei-row rei-answer'),pool=node(card,'div',null,'rei-row rei-pool');
      const pesan=node(card,'p');pesan.setAttribute('aria-live','polite');
      const aksi=node(card,'div',null,'rei-row');
      const benar=lv===2?s.groups.flat().map(z=>z[0]):s.groups.map(g=>g.map(z=>z[lv===0?1:0]).join(''));
      const opsi=benar.slice();
      node(card,'small',lv===2?'Pilih '+benar.length+' potongan. Sisakan satu pengecoh.':'Ketuk potongan di jawaban untuk mengembalikannya.');
      if(lv===2)opsi.push(['も','へ','から','まで','だけ','しか'].find(x=>!benar.includes(x)));
      const urut=kocokArray(opsi.map((_,i)=>i));
      if(urut.map(i=>opsi[i]).join('')===benar.join(''))urut.push(urut.shift());
      let ambil=[],salah=0;
      function gambar(){
        jawaban.replaceChildren();pool.replaceChildren();
        if(!ambil.length)node(jawaban,'small','Susun '+benar.length+' potongan di sini.');
        ambil.forEach((i,n)=>btn(jawaban,opsi[i],()=>{ambil.splice(n,1);gambar()}));
        urut.forEach(i=>{if(!ambil.includes(i))btn(pool,opsi[i],()=>{ambil.push(i);gambar()})});
        periksa.disabled=ambil.length!==benar.length;
      }
      btn(aksi,'Ulangi',()=>{ambil=[];gambar()});
      btn(aksi,'Petunjuk',()=>{
        let i=0;while(i<benar.length&&opsi[ambil[i]]===benar[i])i++;
        pesan.textContent=i===benar.length?'Sudah sesuai. Tekan Periksa.':'Potongan '+(i+1)+' adalah '+benar[i];
      });
      const periksa=btn(aksi,'Periksa',()=>{
        const ok=ambil.map(i=>opsi[i]).join('')===benar.join('');
        if(!ok && ++salah<3){
          pesan.textContent=salah+'/3 · '+(salah===1?'Coba perhatikan posisi kata kerja.':'Masih ada satu kesempatan. Gunakan petunjuk jika perlu.');
          return;
        }
        stat.n++;if(ok)stat.ok++;simpanJson(localStorage,key,stat);skor();
        card.replaceChildren();
        card.classList.add(ok?'ok':'err');
        node(card,'b',ok?'Benar! Bagus sekali.':'3/3 · Kamu sudah berusaha. Yuk, pelajari susunannya.');
        bacaDi(card,s);card.querySelector('details').open=true;
        btn(card,'Lanjut →',maju,'rei-main');
      },'rei-main');
      gambar();
    }
  }
  function pasang(wadah,d){
    wadah.replaceChildren();
    if(wadah===pintu && !jalur(d)){wadah.hidden=true;return}
    wadah.hidden=false;
    btn(wadah,'例  Contoh kalimat',()=>buka(d,false),'btn-pelajari');
    btn(wadah,'文  Susun kalimat',()=>buka(d,true),'btn-pelajari');
  }
  document.addEventListener('latihan-kalimat',()=>buka(null,false));
  return {jalur,buat,segarkan:()=>{jenis=muatJson(localStorage,'kotoba_rei_pola',bawaan||{});},deck:d=>pasang(pintu,d),setelah:function(x,id){
    if(localStorage.getItem('kotoba_rei_kuis')!=='1'||!jalur(cari(id)))return false;
    const list=buat(x);
    bacaDi(node(wadahLanjut,'section',null,'rei-inline'),acakDari(list));
    return true;
  }};
};
