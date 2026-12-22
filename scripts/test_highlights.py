"""Exercise the actual gallery timing, thumbnail hover and stationary layout."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
url=(root/'output/DSS-Interactive.html').as_uri()
errors=[]
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport={'width':1320,'height':820})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url+'#highlights')
    page.evaluate("document.fonts.ready")
    page.mouse.move(5,5)
    page.wait_for_timeout(450)
    def active():
        return page.locator('.event-thumbs [aria-pressed=true]').get_attribute('data-photo')
    def progress():
        return page.evaluate("document.querySelector('.timer-elapsed').getAnimations()[0]?.playState")
    assert active()=='0' and progress()=='running', (active(),progress())
    page.screenshot(path=str(root/'output/DSS-Highlights.png'),clip={'x':0,'y':0,'width':1320,'height':542})
    assert page.evaluate("document.querySelector('.timer-elapsed').getAnimations()[0].effect.getTiming().duration")==4000
    page.locator('.event-open').hover()
    assert progress()=='running'
    page.wait_for_timeout(4050)
    assert active()=='1',active()
    print("Four-second timer advanced with the pointer on the photo",flush=True)
    page.locator('.event-thumbs [data-photo="2"]').hover()
    page.wait_for_timeout(145)
    assert active()=='2'
    assert page.locator('.event-old').count()==1
    assert 'সাদাছড়ি' in page.locator('.event-info h3').inner_text()
    assert progress()=='running'
    page.wait_for_timeout(4300)
    assert active()=='3' and not page.locator('.event-old').count()
    page.locator('.event-info p').hover()
    assert progress()=='running'
    page.wait_for_timeout(4050)
    assert active()=='0'
    print("Autoplay continued over a selected thumbnail and the caption",flush=True)
    page.locator('.event-toggle').click()
    assert progress()=='paused'
    page.locator('.event-open').hover()
    page.wait_for_timeout(4100)
    assert active()=='0' and progress()=='paused'
    page.locator('.event-thumbs [data-photo="2"]').click()
    assert active()=='2'
    assert page.locator('.event-toggle.is-paused').count()==1
    page.locator('.event-toggle').click()
    assert progress()=='running'
    page.locator('.event-stage [data-photo="prev"]').click()
    assert active()=='1'
    page.locator('.event-stage [data-photo="next"]').click()
    assert active()=='2'
    page.locator('.event-open').click()
    page.mouse.move(3,3)
    assert progress() is None
    page.keyboard.press('Escape')
    page.locator('.event-thumbs [data-photo="0"]').focus()
    page.keyboard.press('ArrowRight')
    page.wait_for_timeout(180)
    assert progress()!='running'
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_timeout(300)
    assert page.locator('.event-toggle.is-paused').count()==1
    page.locator('.event-thumbs [data-photo="3"]').hover()
    page.wait_for_timeout(150)
    assert active()=='3' and page.locator('.event-old').count()==0
    for width in [320,360,390,414,740,768,900,1024,1080,1200,1440]:
        page.set_viewport_size(dict(width=width,height=880))
        page.mouse.move(2,2)
        sizes=[]
        for i in range(4):
            page.locator(f'.event-thumbs [data-photo="{i}"]').click()
            rect=page.locator('.event-feature').bounding_box()
            sizes.append(rect['height'])
            assert page.evaluate("document.documentElement.scrollWidth<=window.innerWidth")
        assert max(sizes)-min(sizes)<1,(width,sizes)
        stage=page.locator('.event-open').bounding_box()
        prev=page.locator('.event-stage [data-photo=prev]').bounding_box()
        nxt=page.locator('.event-stage [data-photo=next]').bounding_box()
        assert prev['x']<stage['x']+20 and nxt['x']+nxt['width']>stage['x']+stage['width']-20
    print("Pause/play, arrows, keyboard, reduced motion and layout stability passed")
    assert not errors,errors
    browser.close()
