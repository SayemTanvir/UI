"""Smoke test both desktop and mobile layouts without following live portal links."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
preview = (root / "output/DSS-Interactive.html").as_uri()
capture = root / "tmp"
capture.mkdir(exist_ok=True)
cases = [320, 360, 390, 414, 740, 768, 850, 900, 1024, 1041, 1200, 1440, 1920]
errors, network = [], []

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True)
    page = b.new_page(locale="bn-BD")
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.on("request",lambda request:network.append(request.url) if request.url.startswith("http") else None)
    page.set_default_timeout(3500)
    page.goto(preview)
    page.evaluate("document.fonts.ready")
    def width(w):
        page.set_viewport_size({'width':w,'height':844 if w < 750 else 900})
    def check_width():
        assert page.evaluate("document.documentElement.scrollWidth<=window.innerWidth"),page.viewport_size
        assert page.evaluate("!document.querySelector('dialog').open || document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth")
    def press(selector):
        page.locator(selector).first.click()
    def snap(key):
        page.wait_for_timeout(500)
        page.screenshot(path=capture/(key+".png"))
    for w in cases:
        width(w)
        check_width()
    for w in [390,1440]:
        width(w)
        page.goto(preview + "#home")
        page.wait_for_selector("#query")
        snap("test-home"+str(w))
        assert page.locator('.event-thumbs button').count()==4
        assert page.locator('.event-info .event-credit').get_attribute("href").endswith('171a8efa-4122-4ea6-992c-88536e5283b8.jpeg')
        if w==390:
            press('[data-do="menu"]')
            press('#dialog [data-do="highlights"]')
        else:
            press('header [data-do="highlights"]')
        assert page.evaluate('document.activeElement.id')=='highlight-title'
        press('[data-photo="next"]')
        assert 'পরিচর্যা' in page.locator('.event-info h3').inner_text()
        press('.event-thumbs [data-photo="2"]')
        assert 'সাদাছড়ি' in page.locator('.event-info h3').inner_text()
        page.keyboard.press("End")
        assert 'বনানী' in page.locator('.event-info h3').inner_text()
        press('.event-open')
        page.keyboard.press('ArrowRight')
        assert 'তৃতীয়' in page.locator('#full-title').inner_text()
        assert page.locator('#photoViewer .viewer-main').evaluate('img=>img.complete&&img.naturalWidth===1600')
        press('#photoViewer [data-photo="prev"]')
        assert 'বনানী' in page.locator('#full-title').inner_text()
        page.keyboard.press("Escape")
        assert page.locator('.event-open').evaluate('el=>el===document.activeElement')
        press('[data-photo="next"]')
        assert page.locator('.event-thumbs [aria-pressed=true]').count()==1
        page.evaluate('scrollTo(0,0)')
        if w < 750:
            press('[data-do="menu"]')
            press('dialog [data-do="services"]')
            assert page.locator("dialog .choice").count()==65
            page.keyboard.press("Escape")
        press('header [data-do="office"]:visible')
        assert page.locator('dialog .division').count()==8
        assert page.locator('dialog .territory').count()==8
        snap("test-office"+str(w))
        page.locator("dialog .zone0").focus()
        page.keyboard.press('Enter')
        assert page.locator('dialog .districts select option').count()==14
        page.locator('dialog .districts select').select_option(label="ঢাকা")
        assert '৬টি' in page.locator('dialog .resultbar').inner_text()
        page.locator('dialog .area-input input').fill("সাভার")
        assert '১টি' in page.locator('dialog .resultbar').inner_text()
        route=page.locator('dialog .call').get_attribute('href')
        if page.evaluate('Boolean(contacts[0][4])'):
            assert route.startswith('tel:01')
        else:
            assert route==page.evaluate('stat+offices[0][1]')
        snap('office-results'+str(w))
        press('dialog .reset')
        page.locator("dialog .division").nth(1).click()
        assert page.locator('dialog .districts select option').count()==12
        press('dialog .tool')
        assert page.locator('.profile img').count()==4
        assert page.evaluate("[...document.querySelectorAll('.profile img')].every(img=>img.naturalWidth>0)")
        assert page.locator('.hero .paddy').evaluate("img=>img.complete && img.naturalWidth>0")
        assert not page.locator('.vessel, .hull').count()
        assert page.locator('.rice-heads .stalk').count()==4
        assert page.evaluate("getComputedStyle(document.querySelector('.stalk')).animationPlayState==='running'")
        press('.motion')
        assert page.evaluate("document.querySelector('.land').getAnimations({subtree:true}).every(a=>a.playState==='paused')")
        press('.motion')
        assert page.evaluate("getComputedStyle(document.querySelector('.swifts')).animationPlayState==='running'")
        q=page.locator("#query")
        q.fill("xxxxxy")
        page.wait_for_selector(".empty")
        q.fill("বয়স্ক")
        assert page.locator('#results .choice').count()==1
        q.fill("allowance")
        q.press("ArrowDown")
        q.press("Enter")
        page.wait_for_selector(".allowance")
        snap("test-detail"+str(w))
        press('.apply [data-do="q1"]')
        press('.answers button:first-child')
        press('.prev button:first-child')
        assert "১ / ৫" in page.locator(".status").inner_text()
        press('.prev button:last-child')
        assert page.locator('.outcome [data-do="office"]').count()==1
        press('.outcome [data-do="q1"]')
        for i in range(1,6):
            if i==3:snap("test-check"+str(w))
            press('.answers button:'+('first-child' if i<5 else 'last-child'))
        assert page.locator('.outcome a[href="https://dss.bhata.gov.bd/online-application"]').count()==1
        press('.outcome [data-do="q1"]')
        press('.answers button:last-child')
        press('.outcome [data-do="office"]')
        check_width()
        page.keyboard.press("Escape")
        press('header .brand')
        page.wait_for_selector(".card")
        press('.card[data-do="detail"]')
        page.wait_for_selector(".allowance")
        page.go_back()
        page.wait_for_selector("#query")
        print("Passed full journey at", w)
    page.emulate_media(reduced_motion="reduce")
    assert page.evaluate("document.querySelector('.land').getAnimations({subtree:true}).length===0")
    press('.card[data-do="detail"]')
    page.wait_for_selector(".allowance")
    for w in cases:
        width(w)
        check_width()
    press('.apply [data-do="q1"]')
    for w in cases:
        width(w)
        check_width()
    assert page.evaluate("document.getAnimations().length")==0
    touch=b.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    mob=touch.new_page()
    mob.on("pageerror",lambda err:errors.append(str(err)))
    mob.goto(preview+'#highlights')
    mob.wait_for_selector('.event-open')
    mob.evaluate('document.fonts.ready')
    rect=mob.locator('.event-open').bounding_box()
    session=touch.new_cdp_session(mob)
    for typ,x in [('touchStart',300),('touchMove',225),('touchMove',165),('touchMove',65),('touchEnd',0)]:
        session.send("Input.dispatchTouchEvent",{"type":typ,"touchPoints":[dict(x=x,y=rect["y"]+100)] if x else []})
    mob.wait_for_timeout(200)
    assert 'পরিচর্যা' in mob.locator('.event-info h3').inner_text()
    assert not mob.locator('#photoViewer').is_visible()
    touch.close()
    assert not errors, errors
    assert not network,network
    print("No errors, no external requests, reduced motion verified,",len(cases),"widths checked")
    b.close()
