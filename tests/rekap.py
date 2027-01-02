"""Jalankan setelah tools/portable.py. Gunakan profil browser sementara."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

cards = [dict(kanji=k, reading=r, meaning=m) for k,r,m in (
    ('食べる','たべる','makan'),('飲む','のむ','minum'),('行く','いく','pergi'),
    ('学校','がっこう','sekolah'),('駅','えき','stasiun'),('本','ほん','buku'),
    ('読む','よむ','membaca'),('書く','かく','menulis'),('話す','はなす','berbicara'),
    ('見る','みる','melihat'),('電車','でんしゃ','kereta'),('水','みず','air'),
    ('家','いえ','rumah'))]
lookup = {word: card.values() for card in cards for word in card.values()}
url = 'http://localhost/rekap.html'
bundle = Path(__file__).resolve().parents[1] / 'dist/Kihongo.html'


def protected():
    return page.evaluate("""() => [
      Object.entries(localStorage).filter(([k])=>!['kotoba_latihan_v1','kotoba_bandel','kotoba_deck_sample_jawab'].includes(k)).sort(),
      Object.entries(sessionStorage).sort()
    ]""")


def answer(correct):
    q = quiz.locator('.teks-soal').inner_text()
    options = quiz.locator('.tombol-opsi')
    values = options.locator('span:last-child').all_inner_texts()
    index = next(i for i,v in enumerate(values) if (v in lookup[q]) == correct)
    options.nth(index).click()
    assert quiz.locator('.tombol-opsi.benar').count() == 1
    advance = quiz.locator('.tombol-lanjut-salah')
    if correct:
        assert not advance.count()
        page.wait_for_timeout(700)
    else:
        assert quiz.locator('.tombol-opsi.salah').count() == 1
        advance.click()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport={'width':360,'height':780})
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route(url,lambda route:route.fulfill(path=bundle))
    page.goto(url)
    page.evaluate("""cards=>{
      localStorage.kotoba_decks=JSON.stringify([{id:'sample',nama:'N5'}]);
      localStorage.kotoba_deck_sample_bank=JSON.stringify(cards);
      localStorage.kotoba_warna='Biru';
    }""", cards)
    page.reload()
    page.evaluate("""()=>{sessionStorage.kuis_riwayat_10='[{"kanji":"別"}]'}""")
    original = protected()
    page.click('#lab-open')
    quiz = page.locator('#kuis-latihan')
    for mode in [9,4]:
        page.click(f'#lab [data-mode="{mode}"]')
        page.locator('#lab .panel button').first.click()
        for i in range(10):
            answer(i not in (2,9))
            if i<9:
                assert not quiz.locator('.kotak-rekap').count()
        rows = quiz.locator('.bungkus-riwayat')
        assert page.evaluate('Object.values(JSON.parse(localStorage.kotoba_deck_sample_jawab)).reduce((a,b)=>a+b,0)') == (10 if mode==9 else 21)
        assert rows.count()==10 and quiz.locator('.tag-nilai.again').count()==2
        assert quiz.locator('.nilai-stat').first.inner_text()=='80%'
        assert protected()==original
        print(mode,'8 benar + 2 salah, 10 kartu, akurasi 80%',flush=True)
        rows.first.locator('.kata-utama').click()
        rows.first.locator('.detail-kata').wait_for(state='visible')
        bolt=rows.first.locator('.btn-baut-rekap')
        bolt.click()
        assert page.evaluate("JSON.parse(localStorage.kotoba_bandel)[0].d")=='sample'
        bolt.click()
        assert page.evaluate("localStorage.kotoba_bandel")=='[]'
        quiz.locator('.tombol-lanjut-sesi').click()
        rest=1 if mode==9 else 3
        for i in range(rest):
            answer(mode!=9)
        assert rows.count()==rest
        quiz.locator('.tombol-lanjut-sesi').click()
        assert page.locator('#lab h2').inner_text()==('Nyawamu habis' if mode==9 else 'Sesi selesai!')
        assert protected()==original
        print(mode,'rekap sisa',rest,'hasil akhir OK, penyimpanan OK',flush=True)
        page.get_by_text('Ke menu',exact=True).last.click()
    assert not errors,errors
    browser.close()
