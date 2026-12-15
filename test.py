"""Run against a temporary database with Playwright Chromium."""
import os
import subprocess
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with tempfile.TemporaryDirectory(dir='.') as tmp, sync_playwright() as pw:
    browser = pw.chromium.launch()
    server = subprocess.Popen(
        ['node', '-e', """const server=require('./server.cjs')(process.env.DB_PATH,'testing-only')
        server.listen(0,'127.0.0.1',()=>console.log(server.address().port))"""],
        env={**os.environ,'DB_PATH':str(Path(tmp)/'db.sqlite')},
        stdout=subprocess.PIPE, text=True)
    try:
        port = int(server.stdout.readline())
        page = browser.new_page(viewport={'width':375,'height':800})
        page.on('dialog', lambda d: d.accept())
        page.goto(f'http://127.0.0.1:{port}/')
        page.fill('[name=login]', 'admin')
        page.fill('[name=password]', 'testing-only')
        page.click('#login button')

        def submit():
            page.click('#entry .primary')
            expect(page.locator('#modal')).to_be_hidden()

        page.click('#coffee')
        page.fill('[name=goal]', '1')
        submit()
        page.click('#program')
        page.fill('[name=name]', 'Jus')
        submit()
        page.click('#add')
        page.fill('[name=name]', 'Aya')
        submit()
        page.click('#newCard')
        submit()
        page.click('article:first-child button')
        page.click('text=Valider le cadeau')
        expect(page.locator('article b')).to_have_text(['0 / 1','0 / 5'])
        page.click('#undo')
        expect(page.locator('article b')).to_have_text(['1 / 1','0 / 5'])
        page.reload()
        expect(page.locator('article b')).to_have_text(['1 / 1','0 / 5'])
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        guest = browser.new_page()
        guest.goto(page.input_value('#link'))
        expect(guest.locator('article b')).to_have_text(['1 / 1','0 / 5'])
        expect(guest.locator('article button')).to_have_count(0)
    finally:
        server.terminate()
        server.wait()
        browser.close()
