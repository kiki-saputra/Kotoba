from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport={'width':360,'height':780})
    page.set_default_timeout(3000)
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script('const real=Date.now; window.jump=0; Date.now=()=>real()+jump')
    url='http://localhost/test.html'
    page.route(url,lambda route:route.fulfill(path=Path(__file__).resolve().parents[1]/'dist/Kihongo.html'))
    page.goto(url)
    click = page.click
    def advance(seconds):
        page.evaluate("s=>{jump+=1000*s;document.dispatchEvent(new Event('visibilitychange'))}",seconds)
    click('#pomo-open')
    click('#pomo summary')
    page.fill('#pom-d0','1')
    click('#pomo form button')
    click('#pomo summary')
    click('#pom-toggle')
    click('#pom-close')
    page.reload()
    click('#pomo-mini')
    advance(20)
    click('#pom-toggle')
    left=page.inner_text('#pom-time')
    advance(70)
    assert page.inner_text('#pom-time')==left
    for i in range(4):
        click('#pom-toggle')
        advance(61)
        assert page.inner_text('#pom-time')==('15:00' if i==3 else '05:00')
        assert page.inner_text('#pom-count')==str(i+1)
        click('#pom-toggle')
        advance(901)
        assert page.inner_text('#pom-time')=='01:00'
    assert page.inner_text('#pom-min')=='4'
    assert not errors,errors
    print('OK')
    browser.close()
