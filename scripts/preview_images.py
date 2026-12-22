"""Export the real offline UI, including the bilingual guide, with stable animation frames."""
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path(__file__).resolve().parents[1]/'output'
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome', headless=True)
    for width in [1440,390]:
        t=b.new_page(viewport=dict(width=width,height=920 if width==1440 else 900), reduced_motion='reduce')
        t.set_default_timeout(4000)
        t.goto((out/'DSS-Interactive.html').as_uri())
        t.evaluate('document.fonts.ready')
        t.evaluate("Promise.all([...document.images].map(i=>i.decode()))")
        def save(name,full=False):
            path=out/('DSS-'+name+('-Mobile' if width<700 else '')+'.png')
            t.screenshot(path=path,full_page=full)
        def click(s):
            t.locator(s).first.click()
        def close():
            click('#dialog .dialoghead .tool')
            t.wait_for_function("!document.querySelector('dialog[open]')")
        save('Home')
        click('.guide-open')
        click('[data-do="guide-person-0"]')
        click('.need-options label:nth-child(1)')
        click('.need-options label:nth-child(2)')
        save('Service-Finder')
        click('.guide-controls .btn')
        save('Suggested-Services')
        close()
        click('.theme-switch')
        save('Bangla-Dark')
        click('.language-switch')
        save('English-Dark')
        click('.theme-switch')
        save('English')
        click('.language-switch')
        click('.access-open')
        save('Reading')
        close()
        click('.popular .jump')
        t.locator('.directory-search input').fill('চিকিৎসার টাকা')
        save('Directory')
        close()
        click('.card[data-do=detail]')
        t.wait_for_selector('.allowance')
        t.evaluate('document.fonts.ready')
        save('Allowance',True)
        t.close()
    b.close()
