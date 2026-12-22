from pathlib import Path
from playwright.sync_api import sync_playwright
import csv
root=Path(__file__).resolve().parents[1]/'output'
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",headless=True)
 t=b.new_page(viewport=dict(width=390,height=844))
 errors=[]
 t.on("pageerror",lambda e:errors.append(str(e)))
 t.on("request",lambda r:errors.append(r.url) if r.url.startswith('http') else None)
 t.set_default_timeout(3800)
 t.goto((root/'DSS-Usability-Test.html').as_uri())
 t.evaluate("document.fonts.ready")
 for w in [320,390,768,1280]:
  t.set_viewport_size(dict(width=w,height=840))
  assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"),w

 assert t.locator('#clock').is_disabled()
 assert t.locator('#download').is_disabled()
 t.check('#consent')
 for i in range(4):
  t.click('#clock')
  assert t.locator('#clock').inner_text()=='Stop timer'
  t.select_option('#first',index=i+1)
  t.select_option('#result',index=i+1)
  t.click('#next')
 with t.expect_download() as d:t.click('#download')
 rows=list(csv.reader(d.value.path().open(encoding='utf8')))
 assert len(rows)==5 and all(len(r)==6 for r in rows)
 assert rows[1][4]=='Unaided' and rows[4][4]=='Skipped'
 t.uncheck('#consent')
 assert t.locator('#download').is_disabled()
 assert t.locator('#summary').inner_text().startswith('0 of 4')
 with t.expect_popup() as demo:t.locator('header a').click()
 demo.value.wait_for_selector('.allowance-path')
 assert not errors,errors
 print("UI, consent reset, anonymous CSV export and prototype link passed")
 b.close()
