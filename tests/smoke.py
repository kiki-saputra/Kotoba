"""Check a fresh web install, cached reload and standalone file."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]


def practice(page):
    page.click('#lab-open')
    assert page.locator('#lab .tile').count() == 14
    page.click('[data-mode=kaiwa]')
    page.wait_for_selector('#kai .kw-card')
    page.locator('.kw-card summary').first.click()
    page.locator('.kw-card button').first.click()
    for label, rate in [('Putar', 1), ('0,72×', 0.72)]:
        page.evaluate('window.lastSpeech = null')
        page.locator('#kai .kw-chat button').filter(has_text=label).click()
        lang, speed = page.evaluate('window.lastSpeech')
        assert lang == 'ja-JP' and abs(speed-rate) < 0.001
    page.reload()
    page.click("#lab-open")
    page.click("#lab [data-mode=\"0\"]")
    page.get_by_text("Mulai latihan", exact=True).last.click()
    for label, rate in [("Dengarkan", 1), ("0,75×", 0.75)]:
        page.evaluate("window.lastSpeech = null")
        page.locator("#lab button").filter(has_text=label).first.click()
        assert page.evaluate("window.lastSpeech") == ["ja-JP", rate]


handler = partial(SimpleHTTPRequestHandler, directory=str(root))
with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which('chromium'))
    errors = []
    for portable in (False, True):
        page = browser.new_page(viewport={'width': 360, 'height': 740})
        page.set_default_timeout(10000)
        page.on('pageerror', lambda error: errors.append(error))
        page.add_init_script('''speechSynthesis.speak = u => {
            window.lastSpeech = [u.lang, u.rate]
        }''')
        requests = []
        page.on('request', lambda req: requests.append(req.url))
        if portable:
            page.context.set_offline(True)
            url = 'http://localhost/Kihongo.html'
            page.route(url, lambda route: route.fulfill(path=root / 'dist/Kihongo.html'))
            page.goto(url)
        else:
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            page.wait_for_function('!!navigator.serviceWorker.controller')
            assert not any('/audio/' in url for url in requests)
            practice(page)
            assert not any('/audio/' in url for url in requests)
            page.context.set_offline(True)
            page.reload()
        practice(page)
        page.close()
    browser.close()
    server.shutdown()
    assert not errors, errors
