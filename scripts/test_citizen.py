"""Check public service navigation, keyboard routes and reading options."""
from pathlib import Path
from playwright.sync_api import sync_playwright

url=(Path(__file__).resolve().parents[1]/'output/DSS-Interactive.html').as_uri()
widths=[320,360,390,540,740,768,850,900,1040,1090,1440]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',headless=True)
    for w in [390,1440]:
        t=b.new_page(viewport=dict(width=w,height=860),reduced_motion='reduce')
        errs=[]
        t.on('pageerror',lambda e:errs.append(str(e)))
        t.set_default_timeout(3500)
        t.goto(url)
        find=t.locator
        def click(s): find(s).first.click()
        def escape(): t.keyboard.press('Escape')
        def fits():
            assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"),(w,t.url)
            assert t.evaluate("!document.querySelector('dialog[open]') || document.querySelector('dialog[open]').scrollWidth<=document.querySelector('dialog[open]').clientWidth+1")
        for lang in ('bn','en'):
            if lang=='en':
                click('.language-switch')
                click('.theme-switch')
            t.evaluate('document.fonts.ready')
            assert find('.inline-finder').bounding_box()['y']<find('#highlights').bounding_box()['y']
            for term in ['কিডনি','kidney','medical assistance','কিডনী']:
                find('#query').fill(term)
                assert find('#results .choice').count()>=2,term
                assert '6922dc97933eb65569e1122e' in find('#results .choice').first.get_attribute('href')
                assert find('#results a[href*="/forms/"]').count()==1
            for term in ['disability identification','প্রতিবন্ধিতা শনাক্তকরণ','নিয়োগ','forms','notices','child day care','citizen charter','right to information']:
                find('#query').fill(term)
                assert find('#results .choice').count()>=1,term
            find('#query').fill('Bhanga')
            find('#query').press('Enter')
            assert find('dialog .map-tag').inner_text() in ['ফরিদপুর','Faridpur']
            escape()
            click('.resource[data-do=forms]')
            assert find('dialog .choice').count()==9
            if w==390:
                find('dialog select').select_option('6')
            else:
                click('dialog [data-group="6"]')
            assert find('dialog a[href$="/pages/tenders"]').count()==1
            before=find('.directory-search input').bounding_box()['y']
            find('.directory-search input').fill('nothinglikeit')
            assert abs(find('.directory-search input').bounding_box()['y']-before)<1
            click('dialog [data-do=clear-directory]')
            assert find('dialog .choice').count()==65
            find('.directory-search input').fill('ভাঙ্গা')
            click('dialog [data-do=office-match]')
            assert find('dialog .map-tag').inner_text() in ['ফরিদপুর','Faridpur']
            escape()
            click('.access-open')
            for s in ('contrast','mark-links','spacious','large-print'):
                click('[data-setting="'+s+'"]')
            assert find('.access-list [aria-checked=true]').count()==4
            fits()
            click('.reader-actions .btn')
            t.reload()
            assert 'large-print' in find('body').get_attribute('class')
            click('.popular .jump')
            for width in widths:
                t.set_viewport_size(dict(width=width,height=860))
                fits()
            t.set_viewport_size(dict(width=w,height=860))
            escape()
            click('.card[data-do=detail]')
            t.wait_for_selector('.limits')
            assert find('.faq details').count()==3
            click('.faq details:nth-of-type(2) summary')
            assert find('.faq details:nth-of-type(2) p').is_visible()
            if w==390:
                assert find('.limits strong').first.evaluate('e=>parseFloat(getComputedStyle(e).fontSize)')>=19
            for width in widths:
                t.set_viewport_size(dict(width=width,height=860))
                fits()
            t.set_viewport_size(dict(width=w,height=860))
            click('.access-open')
            click('[data-do=reset-access]')
            assert find('.access-list [aria-checked=true]').count()==0
            escape()
            t.reload()
            t.keyboard.press('Tab')
            assert find('.skip').evaluate('n=>n===document.activeElement')
            t.keyboard.press('Enter')
            assert t.evaluate('document.activeElement.id')=='main'
            click('.language-switch')
            assert t.url.endswith('#detail') and find('.limits').count()==1
            click('.language-switch')
            click('header .brand')
            t.wait_for_selector('#query')
        assert not errs,errs
        print('Directory, bilingual search, reading modes and keyboard navigation OK at',w,flush=True)
        t.close()
    b.close()
