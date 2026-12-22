"""Verify district hit targets and their labels on desktop and small screens."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'output/DSS-Interactive.html').as_uri()
with sync_playwright() as pp:
 b=pp.chromium.launch(channel='chrome',headless=True)
 p=b.new_page(viewport=dict(width=1440,height=900),locale="bn-BD",reduced_motion="reduce")
 errors=[]
 p.on('pageerror',lambda err: errors.append(str(err)))
 p.on('request',lambda req:errors.append(req.url) if req.url.startswith("http") else None)
 p.set_default_timeout(3000)
 p.goto(url)
 if '--english' in sys.argv:
  p.locator('.language-switch').click()
  p.locator('.theme-switch').click()
 p.evaluate("document.fonts.ready")
 p.locator("header [data-do=office]:visible").click()
 for w in (1440,1060,930,768,741,490,390,320):
  p.set_viewport_size(dict(width=w,height=860))
  for scope in ['.inline-finder','.in-panel']:
   res=p.locator(scope).evaluate(r"""el=>{
    const names=new Set(),issues={};
    const report=(reason,name)=>(issues[reason]??=[]).push(name);
    const $=s=>el.querySelector(s);
    const q=$('.area-input input');
    const rect=e=>e.getBoundingClientRect();
    const hit=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
    const inbounds=(a,b)=>a.left>=b.left&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom;
    for(const [name,g] of Object.entries(officeMap.districts)){
     q.value=t(name);q.dispatchEvent(new Event('input'));
     if($('.map-tag').textContent!==t(name))report('translation',name);
     const path=$('.chosen');
     if(!path||path.dataset.district!==name){report('no match',name);continue}
     const pin=rect($('.map-marker')),tag=rect($('.map-tag')),atlas=rect($('.atlas'));
     if(!inbounds(tag,atlas))report('clipped',name);
     if(getComputedStyle($('.orientation')).visibility==='visible'&&hit(tag,rect($('.orientation'))))report('compass',name);
     if(hit(tag,rect($('.map-credit'))))report('credit',name);
     if(hit(tag,rect(path)))report('shape',name);
     if(!path.isPointInFill(new DOMPoint(pin.left,pin.top).matrixTransform(path.getScreenCTM().inverse())))report('miss',name);
     if([...el.querySelectorAll('.territory text:not(.obscured)')].some(text=>hit(tag,rect(text))))report('text',name);
     if(!$('.division[aria-pressed=true]')||Number($('.division[aria-pressed=true]').dataset.index)!==g.division)report('division',name);
     names.add(name);
    }
    return [names.size,issues];
   }""")
   assert res==[64,{}],(w,scope,res)
  print("Checked 64 district labels, markers and divisions in both maps at",w,flush=True)
 p.locator("dialog .tool").click()
 if '--english' in sys.argv:
  assert not errors,errors
  b.close()
  sys.exit(0)
 for w in (1440,390):
  p.set_viewport_size(dict(width=w,height=844))
  p.goto(url+'#map/faridpur')
  el=p.locator('.inline-finder')
  assert el.locator('select').input_value()=='ফরিদপুর'
  assert el.locator('.map-tag').inner_text()=='ফরিদপুর'
  assert '৯টি' in el.locator('.resultbar').inner_text()
  assert el.locator('.district-layer path').count()==13
  el.locator('.load-more').click()
  assert el.locator('.call').count()==9
  assert el.locator('.map-tag').inner_text()=='ফরিদপুর'
  el.locator('select').select_option(label='ঢাকা')
  assert el.locator('.map-tag').inner_text()=='ঢাকা'
  el.locator('select').select_option(value='')
  assert el.locator('.map-marker').is_hidden()
  el.locator('.atlas').evaluate('e=>e.scrollIntoView({block:"center"})')
  point=el.locator('[data-district=ফরিদপুর]').evaluate("""path=>{
    const {x,y}=officeMap.districts[path.dataset.district];
    const p=new DOMPoint(x,y).matrixTransform(path.getScreenCTM());
    return [p.x,p.y];
  }""")
  p.mouse.click(*point)
  assert el.locator('select').input_value()=='ফরিদপুর'
  el.locator('.reset').click()
  assert el.locator('.map-marker').is_hidden()
  assert not el.locator('.district-layer path').count()
  field=el.locator('.area-input input')
  for term,expected in [('ভাঙ্গা','ফরিদপুর'),('Faridpur','ফরিদপুর'),('সাভার','ঢাকা'),
                        ('সদর',''),('notfound',''),('বন্দর','নারায়ণগঞ্জ'),('Cox’s Bazar','কক্সবাজার'),
                        ('Bogura','বগুড়া'),('Savar','ঢাকা'),('ফরিদপুর পাবনা','পাবনা')]:
   field.fill(term)
   assert el.locator('.map-tag').text_content()==expected,(w,term,el.locator('.map-tag').text_content())
   assert el.locator('.map-tag').is_visible()==bool(expected)
  el.locator('.reset').click()
  el.locator('.division').nth(2).click()
  field.fill('ফরিদপুর')
  assert el.locator('.map-tag').text_content()=='পাবনা'
  field.fill('')
  assert el.locator('.map-marker').is_hidden()
  assert el.locator('.district-layer path').count()==8
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not p.evaluate("document.getAnimations().length")
  p.goto(url+'#home')
  print("Passed search, location links, direct district taps, switching and reset at",w)
 assert not errors,errors
 b.close()
