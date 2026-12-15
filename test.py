from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width': 375, 'height': 800})
    page.set_default_timeout(2500)
    page.on('dialog', lambda d: d.accept())
    page.goto(Path('index.html').resolve().as_uri())
    def client(name):
        page.click('#add')
        page.fill('#person', name)
        page.fill('#limit', '2')
        page.click('form .primary')
    client('Aya')
    page.click('#newCard')
    page.click('form .primary')
    page.click('article:first-child button')
    page.click('article:last-child button')
    page.click('article:first-child button')
    page.click('text=Valider le cadeau')
    assert page.locator('article b').all_text_contents() == ['0 / 2', '1 / 5']
    page.click('#undo')
    page.reload()
    assert page.locator('article b').all_text_contents() == ['2 / 2', '1 / 5']
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    client('Adam')
    assert page.locator('article b').all_text_contents() == ['0 / 2']
    page.select_option('#clients', '0')
    assert page.locator('article b').all_text_contents() == ['2 / 2', '1 / 5']
    browser.close()
