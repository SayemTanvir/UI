"""Exercise the bilingual guided routes, recovery steps and handoff without a network."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
page = (root / 'output/DSS-Interactive.html').as_uri()
tracking = 'https://dss.bhata.gov.bd/application-tracking'
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome",headless=True)
    for width, language in [(390,'bn'),(320,'en'),(1440,'bn'),(1440,'en')]:
        t = browser.new_page(viewport=dict(width=width,height=844 if width<600 else 900),reduced_motion="reduce")
        t.set_default_timeout(3000)
        t.on("pageerror",lambda e:errors.append(str(e)))
        t.on("request",lambda req:errors.append(req.url) if req.url.startswith("http") else None)
        t.goto(page)
        t.evaluate("document.fonts.ready")
        loc=t.locator
        def click(s):loc(s).first.click()
        def fits():
            assert t.evaluate("document.documentElement.scrollWidth<=innerWidth && ![...document.querySelectorAll('dialog[open],.need-options,.match-group,.guide-controls,.page-guide')].some(e=>e.scrollWidth>e.clientWidth+1)"),(width,language)
        if language=='en':
            click('.language-switch')
            click('.theme-switch')
        fits()
        assert loc('.guide-entry a').get_attribute('href')==tracking
        if width in (390,1440):
            assert loc('.guide-entry').bounding_box()['height']<=54
            assert loc('.updates .news').bounding_box()['width']<=width
        # The three routes must travel with the allowance tile, ahead of map/gallery.
        assert loc('.popular .benefit .allowance-path a').count()==3
        panel=loc('.benefit').bounding_box()
        for link in loc('.allowance-path a').all():
            box=link.bounding_box()
            assert box['height']>=44 and box['width']>=44
            assert box['y']+box['height']<=panel['y']+panel['height']+1
            assert box['y']+box['height']<=t.viewport_size['height']
            assert box['y']<min(loc(x).bounding_box()['y'] for x in ('.inline-finder','.highlights'))
        if width==390:
            box = loc('.card').nth(3).bounding_box()
            assert box['y']+box['height']<=844
        assert loc('.updates .notice').count()==0
        click('.notices-compact button')
        assert loc('.notice-dialog a.notice').count()==3
        t.keyboard.press('Escape')
        t.wait_for_selector('#dialog',state='hidden')
        for index,heading in enumerate(['.allowance h1','.proof h2','.procedure h2']):
            link='#path-'+str(index)
            loc(link).focus()
            t.keyboard.press('Enter')
            t.wait_for_selector(heading)
            assert loc(heading).evaluate('e=>document.activeElement===e')
            fits()
            if index:
                assert loc(heading).bounding_box()['y']>=loc('.guide-bar').bounding_box()['height']-1
                assert loc('.page-guide button').nth(index).get_attribute('aria-current')=='location'
            if index==1:
                for item in loc('.proof input').all():item.check()
                click('[data-do=apply-steps]')
                assert loc('.procedure h2').evaluate('e=>e===document.activeElement')
            t.go_back()
            t.wait_for_selector(link)
            assert loc(link).evaluate('e=>document.activeElement===e')
        t.evaluate('scrollTo(0,0)')
        for text,first in [('বয়স্ক ভাতার আবেদন','#detail'),('বয়স্কভাতা','#detail'),('old age application','#detail'),('help for my mother','#detail'),('চিকিৎসার টাকা','6922dc97933eb65569e1122e'),('money for treatment','6922dc97933eb65569e1122e'),('track my application',tracking),('আবেদনের অবস্থা',tracking)]:
            loc('#query').fill(text)
            assert first in loc('#results .choice').first.get_attribute('href'),(text,loc('#results').inner_text())
        loc('#query').fill('')
        t.keyboard.press('Escape')
        before=t.evaluate("JSON.stringify(localStorage)")
        click('.guide-open')
        assert loc('.person-options .choice').count()==5
        for i in range(5):
            click('[data-do="guide-person-%d"]'%i)
            assert loc('.guide-controls .btn').is_disabled()
            assert loc('.need-options input:checked').count()==0
            for item in loc('.need-options label').all():item.click()
            count=loc('.need-options input').count()
            fits()
            click('.guide-controls .btn')
            fits()
            assert loc('.match-group').count()==count
            for group in loc('.match-group').all():
                assert group.locator('.choice').count()>=1
                for a in group.locator('a').all():
                    assert a.get_attribute('href').startswith(('#detail','https://'))
            click('[data-do=guide-edit]')
            assert loc('.need-options input:checked').count()==count
            click('.guide-controls .jump')
        t.keyboard.press('Escape')
        t.wait_for_function("!guideSelected.length && guidePerson===0")
        assert t.evaluate("JSON.stringify(localStorage)")==before
        click('.access-open')
        click('[data-setting="simple-view"]')
        click('.reader-actions .btn')
        assert not loc('.artwork').is_visible() and loc('.event-toggle').evaluate('e=>e.classList.contains("is-paused")')
        fits()
        t.reload()
        assert loc('body.simple-view').count()==1
        click('.guide-open')
        click('[data-do=guide-person-0]')
        loc('.need-options input').first.focus()
        t.keyboard.press("Space")
        click('.guide-controls .btn')
        click('.match-group [data-do=detail]')
        t.wait_for_selector('.page-guide')
        for n,selector in enumerate(['.information article h2','.proof h2','.procedure h2','.office h3']):
            loc('.page-guide button').nth(n).click()
            assert loc(selector).first.evaluate('e=>e===document.activeElement')
            t.wait_for_function("index=>document.querySelectorAll('.page-guide button')[index].getAttribute('aria-current')==='location'",arg=n)
            assert loc('.page-guide [aria-current]').count()==1
            assert loc(selector).first.bounding_box()['y']>=loc('.guide-bar').bounding_box()['height']-1
        assert loc('.after-apply a').get_attribute('href')==tracking
        for checkbox in loc('.proof label').all():checkbox.click()
        assert loc('.proof input:checked').count()==3
        click('.language-switch')
        assert loc('.proof input:checked').count()==3
        click('.language-switch')
        fits()
        click('.apply [data-do=q1]')
        results=[]
        for step in range(1,6):
            click('.prev button:last-child')
            results.append(loc('.outcome h3').inner_text())
            fits()
            click('.outcome [data-do=q%d]'%step)
            click('.answers button:last-child' if step==5 else '.answers button:first-child')
        assert len(set(results))==5
        assert loc('.outcome a').count()==1
        click('.outcome [data-do=prepare]')
        assert loc('.proof h2').evaluate('e=>document.activeElement===e')
        assert not loc('#dialog').is_visible()
        t.reload()
        assert loc('.proof input:checked').count()==0
        assert not errors,errors
        print('Passed',language,width,'all profiles, suggestions, progress, help and tracking',flush=True)
        t.close()
    browser.close()
