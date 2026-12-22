"""Serialize the four rendered frames with inline CSS, fonts and assets, without scripts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

root=Path(__file__).resolve().parents[1]
folder=root/'tmp/board'
dest=folder/'submission.html'
with sync_playwright() as pw:
    b=pw.chromium.launch(channel="chrome",headless=True)
    t=b.new_page(viewport={'width':4150,'height':4350})
    t.set_default_timeout(9000)
    errors=[]
    t.on("pageerror",lambda e:errors.append(str(e)))
    t.goto((folder/'board.html').as_uri())
    t.evaluate('document.fonts.ready')
    t.evaluate("Promise.all([...document.images].map(n=>n.decode()))")
    t.evaluate("""()=>{
        for (const block of document.querySelectorAll('.event-copy')) block.style.minHeight=block.getBoundingClientRect().height+'px';
        document.querySelectorAll('script,template,.skip,.disclaimer,.motion,.event-size,.sr-location').forEach(el=>el.remove());
        for(const el of document.querySelectorAll('input')){
            const label=document.createElement('span');
            if(el.type==='checkbox'){
                label.className='static-check';
                if(el.checked){
                    label.classList.add('checked');
                    label.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20"><path d="m4 10 4 4 8-9" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                }
                el.replaceWith(label);
                continue;
            }
            const css=getComputedStyle(el);
            label.textContent=el.value||el.placeholder;
            label.style.cssText='flex:1;min-width:0;font-size:'+css.fontSize+';color:'+(el.value?css.color:'rgb(82,105,99)');
            el.replaceWith(label)
        }
        for(const el of document.querySelectorAll('details:not([open]) p'))el.remove();
        for(const el of document.querySelectorAll('[hidden]')) el.remove();
        for(const el of document.querySelectorAll('.submission-screen')){
            el.setAttribute('data-name',el.getAttribute('aria-label'));
            for(const im of el.querySelectorAll('img'))im.removeAttribute('loading')
        }
        for(const el of document.querySelectorAll('[id]')) {
            if(el.id==='results')el.remove()
        }
        for(const el of document.querySelectorAll('[href]'))if(el.getAttribute('href').startsWith('#'))el.removeAttribute('href');
    }""")
    dest.write_text(t.content(),encoding='utf8')
    assert dest.stat().st_size<50_000_000
    t.goto(dest.as_uri())
    t.evaluate("document.fonts.ready")
    print(dest.stat().st_size,'bytes')
    assert not t.locator("script").count() and t.locator(".submission-screen").count()==4
    assert t.locator('.map-tag').all_text_contents()==['ফরিদপুর']*2
    assert t.locator('.faq details[open]').count()==2
    assert t.evaluate('Array.from(document.images).every(n=>n.naturalWidth>0)')
    sizes=t.locator('.submission-screen').evaluate_all("ls=>ls.map(n=>[n.clientWidth,n.clientHeight,n.scrollWidth])")
    print('Screen sizes',sizes)
    assert all(sw==w for w,h,sw in sizes)
    assert not errors,errors
    t.screenshot(path=str(folder/'static.png'),full_page=True)
    b.close()
