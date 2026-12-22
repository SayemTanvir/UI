"""Exercise both languages and both colour themes in the self-contained build."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
url=(root/'output/DSS-Interactive.html').as_uri()
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",headless=True)
    for w in [1440,390]:
        p=browser.new_page(viewport={'width':w,'height':900},reduced_motion='reduce')
        p.on('pageerror',lambda err:errors.append(str(err)))
        p.on('request',lambda req:errors.append(req.url) if req.url.startswith('http') else None)
        p.set_default_timeout(3500)
        p.goto(url)
        p.evaluate("document.fonts.ready")
        def click(sel):
            p.locator(sel).first.click()
        def mode(lang,theme):
            assert p.locator('html').get_attribute('lang')==lang
            assert p.locator('html').get_attribute('data-theme')==theme
            assert p.locator('.theme-switch').get_attribute('aria-pressed')==str(theme=='dark').lower()
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            if lang=='en':
                # Text and accessible names must all be English except the switch back to Bangla.
                untranslated=p.evaluate(r"""()=>{
                  const seen=[];
                  for(const e of document.querySelectorAll('body *:not(script):not(template)')){
                    if(e.closest('.language-switch'))continue;
                    const fields=['aria-label','alt','placeholder','title','aria-roledescription'].map(k=>e.getAttribute(k));
                    for(const child of e.childNodes)if(child.nodeType===3)fields.push(child.data);
                    for(const str of fields)if(/[\u0980-\u09ff]/.test(str))seen.push(str);
                  }
                  return seen;
                }""")
                assert not untranslated,untranslated[:5]
        mode('bn','light')
        click('.theme-switch')
        mode('bn','dark')
        click('.inline-finder .division')
        p.locator('.inline-finder select').select_option(label='ফরিদপুর')
        click('.event-thumbs [data-photo="2"]')
        click('.language-switch')
        mode('en','dark')
        assert p.locator('.map-tag').inner_text()=='Faridpur'
        assert p.locator('.districts select option:checked').inner_text()=='Faridpur'
        assert p.locator('.event-count').first.inner_text()=='3 / 4'
        assert 'White Cane' in p.locator('.event-info h3').inner_text()
        for i in range(4):
            click(f'.event-thumbs [data-photo="{i}"]')
            mode('en','dark')
        click('.event-open')
        mode('en','dark')
        p.keyboard.press('Escape')
        click('.theme-switch')
        mode('en','light')
        p.reload()
        mode('en','light')
        click('.theme-switch')
        p.reload()
        mode('en','dark')
        for large in [False,True]:
            if large:click('.reading')
            for width in (320,360,375,390,440,740,768,850,900,1024,1041,1181,1440,1920):
                p.set_viewport_size(dict(width=width,height=900))
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,large)
                for selector in ['.strip .wrap','.mast','.hero h1','.preferences']:
                    assert p.locator(selector).evaluate('e=>e.clientWidth+1>=e.scrollWidth'),(width,selector)
            p.set_viewport_size(dict(width=w,height=900))
        click('.reading')
        if w<740:
            click('[data-do="menu"]')
            mode('en','dark')
            p.keyboard.press('Escape')
        click('.popular [data-do="services"]')
        mode('en','dark')
        assert p.locator('#dialog .choice').count()==65
        p.keyboard.press('Escape')
        click('header [data-do=office]:visible')
        field=p.locator('dialog .area-input input')
        for query,expected in [('Bhanga','Faridpur'),('সাভার','Dhaka'),('Chattogram','Chattogram'),('Cox’s Bazar','Cox’s Bazar')]:
            field.fill(query)
            assert p.locator('dialog .map-tag').inner_text()==expected
            mode('en','dark')
        click('#dialog .tool')
        query=p.locator('#query')
        query.fill('medical assistance')
        assert 'Medical assistance' in p.locator('#results').inner_text()
        query.fill('বয়স্ক')
        assert 'Old age allowance' in p.locator('#results').inner_text()
        query.press("Enter")
        p.wait_for_selector('.allowance')
        mode('en','dark')
        click('.language-switch')
        mode('bn','dark')
        assert 'বয়স্ক ভাতা' in p.locator('h1').inner_text()
        click('.language-switch')
        click('.apply [data-do=q1]')
        for i in range(1,6):
            mode('en','dark')
            assert p.locator('.status b').inner_text()==f'Step {i} / 5'
            click('.answers button:'+('last-child' if i==5 else 'first-child'))
        mode('en','dark')
        assert 'meet the basic' in p.locator('.outcome h3').inner_text()
        click('.outcome [data-do=q1]')
        click('.answers button:last-child')
        mode('en','dark')
        assert 'Review' in p.locator('.outcome h3').inner_text()
        p.keyboard.press('Escape')
        click('header .brand')
        p.wait_for_selector('#query')
        mode('en','dark')
        click('.language-switch')
        click('.theme-switch')
        p.reload()
        mode('bn','light')
        print("Both languages, themes, persistence, search and dialogs passed at",w,flush=True)
        p.close()
    p=browser.new_page()
    p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('disabled')}})")
    p.goto(url)
    p.locator('.language-switch').click()
    p.locator('.theme-switch').click()
    mode('en','dark')
    assert not errors,errors
    print("Storage-disabled fallback passed, no external calls or page errors.")
    browser.close()
