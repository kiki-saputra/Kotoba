(()=>{
  // Tema, variasi kosakata, lalu lima giliran dengan dua jalur respons.
  const data = `N5|Ren|Makan siang|食べた？ berasal dari もう食べましたか. Di antara teman, partikel を sering hilang dan intonasi naik menandai pertanyaan.
ラーメン/らーめん/ramen カレー/かれー/kari うどん/うどん/udon おにぎり/おにぎり/onigiri そば/そば/soba
ねえ、お昼もう食べた？|ねえ、おひるもうたべた？|Eh, udah makan siang?|まだだよ/まだだよ/Belum/じゃあ、/じゃあ、/Kalau gitu, /まだ|ちょっとだけ/ちょっとだけ/Baru sedikit/そっか。/そっか。/Oh, gitu. /ちょっと
@、食べに行かない？|@、たべにいかない？|Mau pergi makan @?|いいね！/いいね/Ide bagus!/やった！/やった/Asyik! /いいね|行こう！/いこう/Ayo!/よし。/よし/Baiklah. /いこう,行こう
いつもの店でいい？|いつものみせでいい？|Di tempat biasa aja?|うん、いいよ/うん、いいよ/Iya, boleh/了解！/りょうかい/Oke! /いいよ,うん|そこがいい！/そこがいい/Aku maunya di sana!/だよね。/だよね/Iya, kan. /そこ
何時に出る？|なんじにでる？|Berangkat jam berapa?|今すぐ！/いますぐ/Sekarang juga!/早っ！/はや/Cepet amat! /いますぐ,今すぐ|あと五分で/あとごふんで/Lima menit lagi/わかった。/わかった/Oke. /ごふん,五分,5分
じゃ、下で待ってるね。|じゃ、したでまってるね。|Aku tunggu di bawah, ya.|すぐ行くね/すぐいくね/Aku segera ke sana/はーい！/はーい/Oke! /すぐ|先に行ってて/さきにいってて/Duluan aja/じゃ、店でね！/じゃ、みせでね/Sampai ketemu di warung! /さきに,先に
#
N5|Yui|Habis belanja|買っちゃった adalah bentuk santai 買ってしまった. Bisa menunjukkan penyesalan kecil atau rasa senang karena akhirnya membeli sesuatu.
かばん/かばん/tas 帽子/ぼうし/topi 時計/とけい/jam 腕時計/うでどけい/jam_tangan シャツ/しゃつ/kemeja
あれ、その@、新しい？|あれ、その@、あたらしい？|Lho, @ itu baru?|うん、買っちゃった/うん、かっちゃった/Iya, akhirnya kubeli/いいじゃん！/いいじゃん/Bagus dong! /買っちゃった,かっちゃった,買った|うん、もらったんだ/うん、もらったんだ/Iya, dikasih orang/へえ！/へえ/Wah! /もらった
その色、好きなの？|そのいろ、すきなの？|Kamu suka warna itu?|大好き！/だいすき/Suka banget!/わかる！/わかる/Aku juga! /好き,すき|最近ね/さいきんね/Belakangan ini, sih/そうなんだ。/そうなんだ/Oh, begitu. /最近,さいきん
ちょっと見てもいい？|ちょっとみてもいい？|Boleh lihat sebentar?|どうぞ/どうぞ/Silakan/ありがと。/ありがと/Makasih. /どうぞ|もちろん！/もちろん/Tentu!/やった！/やった/Asyik! /もちろん
写真撮ってもいい？|しゃしんとってもいい？|Boleh aku foto?|いいよ/いいよ/Boleh/ありがとう！/ありがとう/Makasih! /いいよ|写真はちょっと…/しゃしんはちょっと/Kalau difoto, agak…/あ、ごめんね。/あ、ごめんね/Oh, maaf, ya. /ちょっと
今度、一緒に買い物行こうよ。|こんど、いっしょにかいものいこうよ。|Kapan-kapan belanja bareng, yuk.|行こう！/いこう/Ayo!/楽しみ！/たのしみ/Gak sabar! /いこう,行こう|来月なら！/らいげつなら/Kalau bulan depan bisa!/じゃ、来月ね！/じゃ、らいげつね/Ya udah, bulan depan! /来月,らいげつ
#
N4|Ren|Begadang|何してたの？ berasal dari 何をしていたの？ の meminta penjelasan. 遅くない？ di sini mengungkapkan rasa kaget.
ゲーム/げーむ/game 動画/どうが/video マンガ/まんが/manga ドラマ/どらま/drama アニメ/あにめ/anime
おはよ。昨日、何時に寝た？|おはよ。きのう、なんじにねた？|Pagi. Semalam tidur jam berapa?|夜中の二時/よなかのにじ/Jam dua malam/え、遅くない？/え、おそくない/Larut banget, ya? /二時,にじ,2時|三時くらい/さんじくらい/Sekitar jam tiga/マジで？/まじで/Serius? /三時,さんじ,3時
何してたの？|なにしてたの？|Emang ngapain?|@に夢中でさ/@にむちゅうでさ/Keasyikan @/また？/また/Lagi? /夢中,むちゅう|@が面白くて…/@がおもしろくて/@-nya seru banget…/わかる。/わかる/Paham banget. /面白,おもしろ
今日、眠くない？|きょう、ねむくない？|Hari ini gak ngantuk?|めっちゃ眠い/めっちゃねむい/Ngantuk banget/だよね。/だよね/Pasti, ya. /眠い,ねむい|意外と平気/いがいとへいき/Anehnya, baik-baik aja/すごいね。/すごいね/Hebat juga. /平気,へいき
コーヒーいる？|こーひーいる？|Mau kopi?|うん、お願い/うん、おねがい/Iya, tolong/はい、どうぞ。/はい、どうぞ/Nih, silakan. /お願い,おねがい|今はいいや/いまはいいや/Sekarang enggak dulu/そっか。/そっか/Oke. /いいや
今日は早く寝なよ。|きょうははやくねなよ。|Hari ini tidur lebih awal, ya.|そうするよ/そうするよ/Iya, deh/おやすみ、ってまだ朝か！/おやすみ、ってまだあさか/Selamat tidur… eh, masih pagi! /そうする|頑張ってみる/がんばってみる/Aku coba, deh/無理しないでね。/むりしないでね/Jangan dipaksakan, ya. /頑張,がんば
#
N4|Yui|Janjian akhir pekan|行かない？ secara harfiah berbentuk negatif, tetapi sering dipakai untuk mengajak. なら membatasi kapan kamu bisa.
映画館/えいがかん/bioskop 水族館/すいぞくかん/akuarium 博物館/はくぶつかん/museum 動物園/どうぶつえん/kebun_binatang 美術館/びじゅつかん/galeri_seni
今週末、空いてる？|こんしゅうまつ、あいてる？|Akhir pekan ini ada waktu?|土曜なら/どようなら/Kalau Sabtu bisa/土曜ね。/どようね/Sabtu, ya. /土曜,どよう|日曜なら/にちようなら/Kalau Minggu bisa/日曜ね。/にちようね/Minggu, ya. /日曜,にちよう
一緒に@、行かない？|いっしょに@、いかない？|Mau ke @ bareng?|いいね、行こう/いいね、いこう/Asyik, yuk/よかった！/よかった/Syukurlah! /行こう,いこう|行きたかったんだ/いきたかったんだ/Dari dulu aku pengin ke sana/ほんと？/ほんと/Beneran? /たかった
朝から行く？|あさからいく？|Mau pergi dari pagi?|朝はちょっと…/あさはちょっと/Pagi agak susah…/じゃ、午後ね。/じゃ、ごごね/Kalau gitu siang, ya. /ちょっと|朝がいいな/あさがいいな/Aku lebih suka pagi/じゃ、朝ね。/じゃ、あさね/Berarti pagi, ya. /朝が,あさが
どこで会う？|どこであう？|Ketemu di mana?|駅の前で/えきのまえで/Di depan stasiun/駅前ね。/えきまえね/Depan stasiun, ya. /駅,えき|現地で/げんちで/Langsung di lokasi/了解！/りょうかい/Siap! /現地,げんち
着いたら連絡してね。|ついたられんらくしてね。|Kalau udah sampai kabari, ya.|電話するね/でんわするね/Nanti aku telepon/待ってるね！/まってるね/Kutunggu, ya! /電話,でんわ|メッセージ送るよ/めっせーじおくるよ/Aku kirim pesan/じゃ、またね！/じゃ、またね/Sampai nanti! /送る,おくる
#
N4|Ren|Ketinggalan barang|見てない？ di sini berarti “kamu lihat gak?”. Dalam percakapan, 探している sering dipendekkan menjadi 探してる.
財布/さいふ/dompet 鍵/かぎ/kunci スマホ/すまほ/HP 定期/ていき/kartu_langganan イヤホン/いやほん/earphone
あれ、何探してるの？|あれ、なにさがしてるの？|Lho, lagi cari apa?|@、見てない？/@、みてない/Kamu lihat @-ku gak?/いや、見てないな。/いや、みてないな/Belum lihat, tuh. /見てない,みてない|@がないんだ/@がないんだ/@-ku gak ada/え、大変！/え、たいへん/Waduh! /ないんだ
最後に見たの、いつ？|さいごにみたの、いつ？|Terakhir lihat kapan?|今朝だよ/けさだよ/Tadi pagi/今朝か。/けさか/Pagi tadi, ya. /今朝,けさ|覚えてない/おぼえてない/Gak ingat/そっか。/そっか/Oh, gitu. /覚えて,おぼえて
かばんの中は？|かばんのなかは？|Kalau di dalam tas?|もう見たよ/もうみたよ/Udah kulihat/そっか。/そっか/Begitu, ya. /見た,みた|今見てみる/いまみてみる/Aku cek sekarang/うん。/うん/Oke. /みる,見る
あ、これじゃない？|あ、これじゃない？|Eh, ini bukan?|それそれ！/それそれ/Iya, itu!/よかった！/よかった/Syukurlah! /それ|あった！/あった/Ketemu!/ほっとした。/ほっとした/Leganya. /あった
椅子の下にあったよ。|いすのしたにあったよ。|Tadi ada di bawah kursi.|助かった！/たすかった/Tertolong banget!/よかったね！/よかったね/Syukurlah! /助か,たすか|ありがとう！/ありがとう/Makasih!/どういたしまして。/どういたしまして/Sama-sama. /ありがと
#
N5|Yui|Di konbini|いる？ di sini berasal dari 要る, artinya perlu atau mau. いいや bisa menjadi penolakan ringan di antara teman.
お茶/おちゃ/teh 水/みず/air_mineral ジュース/じゅーす/jus コーヒー/こーひー/kopi 牛乳/ぎゅうにゅう/susu
コンビニ行くけど、何かいる？|こんびにいくけど、なにかいる？|Aku ke konbini, mau titip?|@、お願い/@、おねがい/Titip @, ya/了解！/りょうかい/Siap! /お願い,おねがい|@、買ってきて/@、かってきて/Tolong belikan @/いいよ。/いいよ/Boleh. /買って,かって
大きいのと小さいの、どっち？|おおきいのとちいさいの、どっち？|Yang besar atau kecil?|大きいの/おおきいの/Yang besar/大きいほうね。/おおきいほうね/Yang besar, ya. /大き,おおき|小さいのでいいよ/ちいさいのでいいよ/Yang kecil aja/小さいほうね。/ちいさいほうね/Yang kecil, ya. /小さ,ちいさ
何本いる？|なんぼんいる？|Mau berapa botol?|一本でいい/いっぽんでいい/Satu cukup/一本ね。/いっぽんね/Satu, ya. /一本,いっぽん,1本|二本お願い/にほんおねがい/Dua, ya/二本ね。/にほんね/Dua, ya. /二本,にほん,2本
お菓子もいる？|おかしもいる？|Mau camilan juga?|チョコもお願い/ちょこもおねがい/Cokelat juga, ya/いいよ。/いいよ/Boleh. /ちょこ|お菓子はいいや/おかしはいいや/Camilan gak usah/わかった。/わかった/Oke. /いいや
じゃ、行ってくるね。|じゃ、いってくるね。|Aku berangkat dulu, ya.|行ってらっしゃい/いってらっしゃい/Hati-hati di jalan/行ってきます！/いってきます/Aku pergi dulu! /らっしゃい|ありがとね/ありがとね/Makasih, ya/いえいえ！/いえいえ/Sama-sama! /ありがと
#
N4|Ren|Beres-beres rumah|入っとく adalah versi santai 入っておく, di sini berarti mandi lebih dulu. 助かる sering dipakai untuk berterima kasih atas bantuan.
洗濯/せんたく/mencuci_baju 掃除/そうじ/bersih-bersih 皿洗い/さらあらい/mencuci_piring ゴミ出し/ごみだし/membuang_sampah 買い物/かいもの/belanja
今日の@、もう終わった？|きょうの@、もうおわった？|Udah selesai @ hari ini?|まだだよ/まだだよ/Belum/そっか。/そっか/Oh, gitu. /まだ|これからだよ/これからだよ/Baru mau mulai/ちょうどよかった。/ちょうどよかった/Pas banget. /これから
手伝おうか？|てつだおうか？|Mau kubantu?|お願い！/おねがい/Boleh, ya!/任せて。/まかせて/Serahkan padaku. /お願い,おねがい|一人で大丈夫/ひとりでだいじょうぶ/Aku bisa sendiri/じゃ、任せた。/じゃ、まかせた/Kuserahkan padamu. /大丈夫,だいじょうぶ
晩ご飯はどうする？|ばんごはんはどうする？|Makan malam gimana?|作ろうか？/つくろうか/Mau aku masak?/助かる！/たすかる/Bantu banget! /作ろ,つくろ|外で食べよう/そとでたべよう/Makan di luar, yuk/それもいいね。/それもいいね/Boleh juga. /外,そと
何がいい？|なにがいい？|Mau apa?|カレーかな/かれーかな/Kari, kali ya/いいね！/いいね/Asyik! /かれー|何でもいいよ/なんでもいいよ/Apa aja boleh/じゃ、パスタ！/じゃ、ぱすた/Kalau gitu pasta! /何でも,なんでも
じゃ、先にお風呂入っとくね。|じゃ、さきにおふろはいっとくね。|Aku mandi dulu, ya.|どうぞ/どうぞ/Silakan/ありがと！/ありがと/Makasih! /どうぞ|ゆっくりね/ゆっくりね/Santai aja/うん、ありがとう。/うん、ありがとう/Iya, makasih. /ゆっくり
#
N3|Yui|Curhat ke teman|聞いてよ mengajak teman menyimak curhat. そっか cocok untuk respons ringan, sementara それはきついね menunjukkan empati.
バイト/ばいと/kerja_paruh_waktu 仕事/しごと/pekerjaan 部活/ぶかつ/kegiatan_klub 勉強/べんきょう/belajar 練習/れんしゅう/latihan
ねえ、ちょっと聞いてよ。|ねえ、ちょっときいてよ。|Eh, dengerin aku sebentar, dong.|どうしたの？/どうしたの/Ada apa?/実はさ、/じつはさ/Sebenarnya, /どうした|うん、いいよ/うん、いいよ/Iya, boleh/あのね、/あのね/Gini, lho, /いいよ
最近、@がきつくてさ。|さいきん、@がきつくてさ。|Belakangan ini @ berat banget.|そっか、大変だね/そっか、たいへんだね/Wah, berat juga, ya/うん。/うん/Iya. /大変,たいへん|ちゃんと休めてる？/ちゃんとやすめてる/Bisa istirahat cukup?/あんまり。/あんまり/Kurang, sih. /休め,やすめ
昨日も全然寝られなくて。|きのうもぜんぜんねられなくて。|Kemarin juga gak bisa tidur sama sekali.|それはきついね/それはきついね/Berat banget, ya/でしょ？/でしょ/Iya, kan? /きつい|無理しないでね/むりしないでね/Jangan memaksakan diri, ya/ありがと。/ありがと/Makasih. /無理,むり
明日は休もうかな。|あしたはやすもうかな。|Apa besok aku istirahat aja, ya?|うん、そうしなよ/うん、そうしなよ/Iya, begitu aja/そうする。/そうする/Oke, deh. /そうし|ゆっくり休んで/ゆっくりやすんで/Istirahat yang cukup/うん。/うん/Iya. /休ん,やすん
話せてよかった。|はなせてよかった。|Senang bisa cerita.|いつでも聞くよ/いつでもきくよ/Aku siap dengerin kapan aja/心強いな。/こころづよいな/Rasanya jadi lebih tenang. /いつでも|また連絡してね/またれんらくしてね/Kabari aku lagi, ya/うん、またね！/うん、またね/Iya, sampai nanti! /連絡,れんらく
#
N3|Haru|Kerja bareng senpai|お願いできる？ adalah permintaan ringan dari senior. Balas dengan です atau ます. 了解です cukup akrab, sedangkan 承知しました lebih formal.
資料/しりょう/materi 書類/しょるい/dokumen 報告書/ほうこくしょ/laporan 予定表/よていひょう/jadwal 見積書/みつもりしょ/penawaran_harga
今、ちょっといい？|いま、ちょっといい？|Ada waktu sebentar?|はい、大丈夫です/はい、だいじょうぶです/Ya, bisa/ありがとう。/ありがとう/Terima kasih. /大丈夫です,だいじょうぶです|はい、何ですか？/はい、なんですか/Ya, ada apa?/あのね、/あのね/Begini, /何ですか,なんですか
この@、確認お願いできる？|この@、かくにんおねがいできる？|Bisa tolong periksa @ ini?|承知しました/しょうちしました/Baik, saya mengerti/助かるよ。/たすかるよ/Terbantu sekali. /承知,しょうち|いつまでですか？/いつまでですか/Kapan tenggatnya?/そうだね。/そうだね/Coba saya pikir. /いつまで
今日中でどう？|きょうじゅうでどう？|Bagaimana kalau hari ini?|間に合います/まにあいます/Saya bisa selesai tepat waktu/よかった。/よかった/Syukurlah. /間に合います,まにあいます|明日でもいいですか？/あしたでもいいですか/Boleh besok?/明日の朝ならいいよ。/あしたのあさならいいよ/Boleh kalau besok pagi. /明日,あした
何か気になるところ、ある？|なにかきになるところ、ある？|Ada yang mengganjal?|今のところ大丈夫です/いまのところだいじょうぶです/Sejauh ini aman/そっか。/そっか/Baik. /大丈夫です,だいじょうぶです|後で質問してもいいですか？/あとでしつもんしてもいいですか/Bolehkah saya bertanya nanti?/もちろん。/もちろん/Tentu. /質問,しつもん
終わったら教えてね。|おわったらおしえてね。|Kalau selesai kabari, ya.|はい、連絡します/はい、れんらくします/Ya, akan saya kabari/よろしくね。/よろしくね/Tolong, ya. /連絡します,れんらくします|わかりました/わかりました/Baik, saya mengerti/ありがとう！/ありがとう/Terima kasih! /わかりました,分かりました
#
N5|Aoi|Berkenalan|初めまして dipakai saat baru bertemu. 敬語、やめませんか？ mengajak beralih ke bahasa kasual setelah saling setuju.
サッカー/さっかー/sepak_bola 音楽/おんがく/musik 映画/えいが/film 料理/りょうり/memasak 写真/しゃしん/fotografi
初めまして、あおいです。|はじめまして、あおいです。|Salam kenal, saya Aoi.|初めまして/はじめまして/Salam kenal/どうも。/どうも/Halo. /はじめまして,初めまして|よろしくお願いします/よろしくおねがいします/Senang berkenalan denganmu/こちらこそ。/こちらこそ/Saya juga. /よろしく
日本語、勉強してるんですか？|にほんご、べんきょうしてるんですか？|Lagi belajar bahasa Jepang, ya?|はい、独学です/はい、どくがくです/Iya, belajar sendiri/すごいですね！/すごいですね/Hebat, ya! /独学,どくがく|はい、学校で/はい、がっこうで/Iya, di sekolah/そうなんですね。/そうなんですね/Oh, begitu. /学校,がっこう
@は好きですか？|@はすきですか？|Suka @?|大好きです/だいすきです/Suka sekali/私もです！/わたしもです/Saya juga! /好きです,すきです|ちょっと興味があります/ちょっときょうみがあります/Sedikit tertarik/そうですか。/そうですか/Oh, ya. /興味,きょうみ
敬語、やめませんか？|けいご、やめませんか？|Gimana kalau kita ngobrol santai aja?|うん、いいよ/うん、いいよ/Iya, boleh/やった！/やった/Asyik! /いいよ|少しずつなら/すこしずつなら/Kalau pelan-pelan boleh/もちろん！/もちろん/Tentu! /少し,すこし
じゃ、また明日ね！|じゃ、またあしたね！|Kalau gitu, sampai besok!|またね！/またね/Sampai nanti!/バイバイ！/ばいばい/Dah! /またね|うん、また明日！/うん、またあした/Iya, sampai besok!/気をつけてね！/きをつけてね/Hati-hati, ya! /明日,あした`.trim().split('\n#\n').map(block=>{
    const [header,variants,...lines]=block.split('\n');
    const [level,name,title,note]=header.split('|');
    return {level,name,title,note,variants:variants.split(' ').map(s=>s.replaceAll('_',' ').split('/')),lines};
  });
  const ui=document.createElement('dialog');
  ui.id='kai'; document.body.appendChild(ui);
  function add(p,tag,txt='',cls=''){
    const e=document.createElement(tag);e.className=cls;e.textContent=txt;p.append(e);return e;
  }
  function button(p,t,fn,cls=''){
    const b=add(p,'button',t,cls);b.type='button';b.onclick=fn;return b;
  }
  function read(){
    try{return JSON.parse(localStorage.getItem('kotoba_kaiwa'))||{};}catch{return {};}
  }
  let state,scene,topic,variant,step,score,tries,stream,recorder,url,recognition,voice,notice,screen=0;
  const synth=window.speechSynthesis, ASR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const voices=()=>synth?synth.getVoices().filter(v=>/^ja(-|_|$)/i.test(v.lang)):[];
  const save=()=>window.kihSimpanJson('kotoba_kaiwa',state);
  function stop(){
    screen++;
    silence();
    if(recognition){recognition.onend=recognition.onresult=recognition.onerror=null;recognition.abort();recognition=null;}
    if(recorder){recorder.onstop=null;if(recorder.state==='recording')recorder.stop();recorder=null;}
    if(stream)stream.getTracks().forEach(t=>t.stop());
    stream=null;
    if(url)URL.revokeObjectURL(url);url=null;
  }
  const player=new Audio();
  let generation=0, waitVoice;
  function silence(){
    generation++;
    clearTimeout(waitVoice);
    player.onended=player.onerror=player.onplaying=null;
    player.pause();
    if(voice){voice.onerror=voice.onend=voice.onstart=null;voice=null;synth.cancel();}
  }
  async function say(txt,slow=false){
    if(!window.kaiAudio){
      const id=screen;
      notice.textContent='Memuat audio Jepang…';
      await Kihongo.audio('kaiAudio');
      if(id!==screen)return;
      notice.textContent='';
    }
    if(recognition||stream){notice.textContent='Hentikan mikrofon dulu.';return;}
    silence();
    ui.querySelector('audio')?.pause();
    const id=generation, rate=slow?0.72:1;
    const status=t=>{if(id===generation)notice.textContent=t};
    const clip=window.kaiAudio?.[txt];
    let triedPlayer=false,triedTts=false;
    function failed(){
      if(id!==generation)return;
      if(!triedPlayer && clip)return play();
      if(!triedTts && synth && window.SpeechSynthesisUtterance)return tts();
      status('Suara gagal diputar. Coba Putar lagi atau muat ulang dengan internet. Untuk offline, gunakan HTML dengan audio bawaan.');
    }
    function play(){
      triedPlayer=true;
      if(voice){voice.onerror=voice.onend=voice.onstart=null;voice=null;synth.cancel();}
      clearTimeout(waitVoice);
      let handled=false;
      function error(e){
        if(handled||id!==generation)return;
        handled=true;
        if(e?.name==='NotAllowedError')status('Ketuk Putar untuk mengizinkan audio.');
        else failed();
      }
      player.src='data:audio/mpeg;base64,'+clip;
      player.playbackRate=rate;
      player.onplaying=()=>status('Memutar audio Jepang · '+(slow?'0,72×':'1×'));
      player.onended=()=>status('');
      player.onerror=error;
      player.play().catch(error);
    }
    function tts(){
      triedTts=true;
      const u=new SpeechSynthesisUtterance(txt);
      voice=u;u.lang='ja-JP';u.rate=rate;
      const v=voices().find(v=>v.name===state.voice)||voices()[0];
      if(v)u.voice=v;
      u.onstart=()=>{clearTimeout(waitVoice);status('Memutar suara perangkat…')};
      u.onend=()=>{clearTimeout(waitVoice);status('')};
      u.onerror=()=>{clearTimeout(waitVoice);failed()};
      waitVoice=setTimeout(failed,3000);
      try{synth.resume();synth.speak(u)}catch{clearTimeout(waitVoice);failed()}
    }
    if(state.voice && synth && window.SpeechSynthesisUtterance && voices().some(v=>v.name===state.voice))tts();
    else if(clip)play();
    else failed();
  }
  const modes=['Balas','Dengar dulu','Shadowing'];
  function frame(title,back){
    stop();ui.replaceChildren();
    const box=add(ui,'div','','kw-wrap'),top=add(box,'div','','kw-line');
    function nav(label,icon,action){
      const btn=button(top,'',action);
      btn.setAttribute('aria-label',label);
      add(btn,'span','','ik ik-'+icon).setAttribute('aria-hidden','true');
    }
    nav(back?'Kembali ke topik':'Kembali','bawah',back?home:()=>ui.close());
    add(top,'b',title,'kw-grow');if(back)nav('Tutup','silang',()=>ui.close());
    notice=add(box,'small','','kw-status');notice.setAttribute('role','status');
    ui.scrollTop=0;return box;
  }
  function progress(box,value,total){
    const bar=add(box,'progress');
    bar.max=total;bar.value=value;bar.setAttribute('aria-label','Progres Kaiwa');
  }
  function home(){
    state=read();state.done??={};state.history??=[];state.mode??=0;
    const box=frame('日常会話 · Kaiwa');
    add(box,'h2','Mau ngobrol apa?');
    add(box,'small',Object.keys(state.done).length+' / 50 variasi selesai · 5 giliran per percakapan');
    progress(box,Object.keys(state.done).length,50);
    const row=add(box,'div','','kw-line');
    modes.forEach((m,i)=>button(row,m,()=>{state.mode=i;save();home()},state.mode===i?'kw-on':''));
    add(box,'p',['Pilih, ketik, atau ucapkan balasan. Kedua pilihan bisa dipakai.','Dengarkan dulu, lalu balas. Teks bisa dibuka kapan saja.','Dengarkan ucapan lawan bicara, tirukan, lalu bandingkan dengan rekamanmu.'][state.mode]);
    const settings=add(box,'details');add(settings,'summary','Suara Jepang & privasi');
    const select=add(settings,'select');select.setAttribute('aria-label','Suara Jepang');
    function isi(){select.replaceChildren();add(select,'option','Audio bawaan · Mei').value='';voices().forEach(v=>add(select,'option',v.name).value=v.name);select.value=state.voice||'';}
    isi();settings.ontoggle=isi;select.onchange=()=>{state.voice=select.value;save()};
    button(settings,'Coba suara',()=>say('ねえ、今ちょっといい？'));
    add(settings,'p','Audio bawaan dibuat dengan Open JTalk dan HTS Voice Mei © 2009–2013 Nagoya Institute of Technology (CC BY 3.0). Pilihan lain memakai suara perangkat. Pengenalan ucapan bisa mengirim audio ke layanan browser. Rekaman shadowing hanya diputar di halaman ini dan dibuang saat pindah giliran. Riwayat hanya menyimpan hasil latihan.');
    const credit=add(settings,'a','Lisensi suara Mei · CC BY 3.0');
    credit.href='https://creativecommons.org/licenses/by/3.0/';credit.target='_blank';credit.rel='noopener';
    const hist=add(box,'details');add(hist,'summary','Riwayat · '+state.history.length+' sesi terakhir');
    for(const h of state.history){
      const t=data[h.t];if(t&&t.variants[h.v])add(hist,'p',new Date(h.time).toLocaleDateString('id-ID')+' · '+t.title+' · '+t.variants[h.v][0]+' · '+modes[h.m]+' · '+(h.m===2?'selesai':h.score+'/5'));
    }
    const grid=add(box,'div','','kw-grid');
    data.forEach((t,i)=>{
      const card=add(grid,'details','','kw-card');
      const n=t.variants.filter((v,j)=>state.done[i+'-'+j]).length;
      const label=add(card,'summary');
      add(label,'b',t.title);
      add(label,'small',t.level+' · '+n+'/5 selesai');
      add(card,'p',t.name+' · '+(i===8?'Senpai, balas sopan':i===9?'Kenalan baru':'Teman sebaya'));
      const line=add(card,'div','','kw-line');
      t.variants.forEach(([w,k,a],j)=>{
        const item=button(line,w+' · '+a,()=>start(i,j));
        if(state.done[i+'-'+j])item.prepend(add(item,'span','','ik ik-centang'));
      });
    });
  }
  function start(i,j){
    topic=i;variant=j;const t=data[i],word=t.variants[j];
    scene=t.lines.map(line=>{
      const f=line.split('|');
      const fill=(s,n)=>s.replaceAll('@',word[n%3]);
      return {q:f.slice(0,3).map(fill),a:f.slice(3).map(s=>s.split('/').map(fill))};
    });
    step=score=0;turn(null);
  }
  const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s。、！？!?,.〜~ー…]/g,'');
  function speech(p,txt){
    const r=add(p,'div','','kw-line');
    const play=button(r,'Putar',()=>say(txt));
    play.prepend(add(play,'span','','ik ik-main'));button(r,'0,72×',()=>say(txt,true));
  }
  function reveal(p,label,lines){
    const d=add(p,'details');add(d,'summary',label);lines.forEach(x=>add(d,'p',x));return d;
  }
  function sentence(p,q,blind){
    const c=add(p,'section','','kw-chat');add(c,'small',data[topic].name);
    if(!blind)add(c,'div',q[0],'kw-jp').lang='ja';
    speech(c,q[0]);
    reveal(c,blind?'Buka teks & arti':'Bacaan & arti',blind?q:q.slice(1));
    return c;
  }
  function record(p){
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){add(p,'small','Rekaman tidak didukung di sini. Tirukan suara langsung.');return;}
    const audio=add(p,'audio');audio.controls=true;audio.hidden=true;
    const b=button(p,'Rekam tiruan',async()=>{
      if(recorder){b.disabled=true;if(recorder.state==='recording')recorder.stop();return;}
      const id=screen;b.disabled=true;
      silence();
      try{
        const src=await navigator.mediaDevices.getUserMedia({audio:true});
        if(id!==screen){src.getTracks().forEach(t=>t.stop());return;}
        audio.pause();stream=src;
        const r=new MediaRecorder(src),chunks=[];recorder=r;
        r.ondataavailable=e=>chunks.push(e.data);
        r.onstop=()=>{
          src.getTracks().forEach(t=>t.stop());
          if(id!==screen||recorder!==r)return;
          stream=recorder=null;b.disabled=false;b.textContent='Rekam lagi';
          if(url)URL.revokeObjectURL(url);
          url=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}));
          audio.src=url;audio.hidden=false;
        };
        r.start();b.disabled=false;b.textContent='Berhenti merekam';
        setTimeout(()=>{if(recorder===r&&r.state==='recording')r.stop()},12000);
      }catch{if(id===screen){stream?.getTracks().forEach(t=>t.stop());stream=recorder=null;notice.textContent='Mikrofon tidak tersedia. Cek izin dan koneksi HTTPS.';b.disabled=false;}}
    });
    add(p,'small','Maksimal 12 detik. Dengarkan ulang untuk membandingkan.');
  }
  function mic(p,input){
    if(!ASR){add(p,'small','Pengenalan ucapan tidak tersedia di browser ini. Kamu bisa mengetik.');return;}
    const b=button(p,'Ucapkan',()=>{
      if(recognition){recognition.stop();return;}
      silence();
      notice.textContent='';
      try{
        const r=new ASR();recognition=r;r.lang='ja-JP';
        r.onresult=e=>{input.value=e.results[0][0].transcript;input.focus()};
        r.onerror=()=>{notice.textContent='Ucapan belum tertangkap. Cek izin mikrofon atau ketik jawaban.'};
        r.onend=()=>{recognition=null;b.textContent='Ucapkan'};
        r.start();b.textContent='Berhenti';
      }catch{recognition=null;notice.textContent='Tidak dapat membuka mikrofon.';}
    });
    add(p,'small','Audio bisa diproses layanan browser. Cek transkrip sebelum mengirim.');
  }
  function turn(prev){
    const t=data[topic],shadow=state.mode===2,blind=state.mode===1;
    const box=frame(t.title,true);
    add(box,'small',t.level+' · '+t.variants[variant][0]+' · '+modes[state.mode]+' · '+Math.min(step+1,5)+'/5');
    progress(box,Math.min(step+1,5),5);
    if(prev&&!shadow)add(box,'div',prev[0],'kw-me').lang='ja';
    const reaction=prev&&!shadow?prev.slice(3,6):['','',''];
    if(step===5){
      if(!shadow){sentence(box,reaction,false);say(reaction[0])}
      state.done[topic+'-'+variant]=true;
      state.history.unshift({t:topic,v:variant,time:Date.now(),score,m:state.mode});
      state.history=state.history.slice(0,20);save();
      add(box,'h2',shadow?'Selesai menirukan 5 giliran!':score+'/5 balasan mandiri (pilih atau kirim)');
      add(box,'p',t.note);
      button(box,'Ulangi',()=>start(topic,variant));button(box,'Variasi berikutnya',()=>start(topic,(variant+1)%5),'kw-on');return;
    }
    tries=0;
    const line=scene[step],q=line.q.map((s,i)=>reaction[i]+s);
    sentence(box,q,blind);
    reveal(box.querySelector('.kw-chat'),'Bedah ungkapan', [t.note]);
    if(shadow){
      record(box);
      button(box,'Sudah ditirukan',()=>{step++;turn(null)},'kw-on');
    }else{
      const choices=add(box,'details');add(choices,'summary','Pilih balasan');
      choices.open=state.mode===0;
      const send=(a,help=false)=>{if(!help)score++;step++;turn(a)};
      line.a.forEach(a=>{
        const option=add(choices,'div','','kw-option');
        const b=button(option,a[0],()=>send(a),'kw-reply');b.lang='ja';
        reveal(option,'Bacaan & arti',[a[1],a[2]]);
      });
      const form=add(box,'form');
      const input=add(form,'input');input.placeholder='Ketik balasan Jepang';input.lang='ja';input.maxLength=140;input.setAttribute('aria-label','Balasan');
      const actions=add(form,'div','','kw-line');
      const submit=add(actions,'button','Kirim','kw-on');submit.type='submit';
      const help=add(form,'details');add(help,'summary','Panduan balasan dan privasi');
      form.prepend(help);
      mic(actions,input);
      help.append(actions.querySelector('small'));
      const feedback=add(form,'p');feedback.setAttribute('role','status');
      form.onsubmit=e=>{
        e.preventDefault();if(tries>=3)return;const v=norm(input.value);if(!v)return;
        const found=line.a.find(a=>[a[0],a[1],...a[6].split(',')].some(s=>norm(s)===v));
        if(found){send([input.value,...found.slice(1)]);return;}
        tries++;
        if(tries===3){
          form.hidden=true;choices.open=true;
          add(box,'p','Kamu sudah mencoba tiga kali. Ungkapanmu mungkin juga benar. Dengarkan contoh ini, lalu lanjutkan.');
          add(box,'b',line.a[0][0]);speech(box,line.a[0][0]);
          button(box,'Pakai contoh',()=>send(line.a[0],true),'kw-on');
          choices.querySelectorAll('.kw-reply').forEach(b=>b.disabled=true);
        }else feedback.textContent=tries+'/3 · Belum cocok dengan contoh. Coba ungkapan lain atau buka pilihan balasan.';
      };
      add(help,'small','Latihan berskenario. Pencocokan teks terbatas pada variasi yang disiapkan.');
    }
    say(q[0]);
  }
  document.addEventListener('latihan-kaiwa',()=>{Kihongo.audio("kaiAudio");ui.showModal();home()});
  ui.onclose=stop;
})();
