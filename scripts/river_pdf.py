"""Print the four full-height screens, keep vector text, and render proofs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import pymupdf as pdf
from math import ceil

root=Path(__file__).resolve().parents[1]
url=(root/"output/DSS-Interactive.html").as_uri()
directory=root/'tmp/river'
directory.mkdir(parents=True,exist_ok=True)
output=root/'output/pdf/DSS-Citizen-Services.pdf'
archive=root/'tmp/pdfs/Original-Figma.pdf'
output.parent.mkdir(parents=True, exist_ok=True)
archive.parent.mkdir(parents=True, exist_ok=True)
if not archive.exists() and output.is_file():
    archive.write_bytes(output.read_bytes())
titles=['Homepage | Desktop','Homepage | Mobile','Old age allowance | Desktop','Old age allowance | Mobile']
doc=pdf.open()
navigation=[]
section_offsets=[]
with sync_playwright() as p:
    browser=p.chromium.launch(channel="chrome",headless=True)
    for i,w in enumerate([1440,390,1440,390]):
        page=browser.new_page(viewport={'width':w,'height':840})
        page.emulate_media(media='screen')
        page.goto(url+('#home' if i<2 else '#detail'))
        page.evaluate("document.documentElement.setAttribute('data-still','')")
        page.add_style_tag(content="""
        *{animation:none!important;transition:none!important;print-color-adjust:exact!important;-webkit-print-color-adjust:exact!important}
        .disclaimer,.motion,.skip{display:none!important}
        @page {margin:0}
        """)
        page.evaluate('document.fonts.ready')
        page.evaluate((root/'scripts/map_example.js').read_text(encoding='utf8'))
        page.evaluate("Promise.all([...document.images].map(i=>i.decode()))")
        height=ceil(page.evaluate("document.querySelector('footer').getBoundingClientRect().bottom"))+1
        page.set_viewport_size(dict(width=w,height=height))
        page.screenshot(path=str(directory/f'layout{i+1}.png'))
        # Map the active service path to the equivalent viewport in the four-page PDF.
        section_offsets.append(page.evaluate("""() => [0,...['.proof h2','.procedure h2'].map(sel=>{
            const el=document.querySelector(sel);return el?el.getBoundingClientRect().top-24:0;
        })]"""))
        navigation.append(page.evaluate("""() => {
            const bounds=el=>{const r=el.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]};
            const links=[];
            for(const a of document.querySelectorAll('.card[data-do="detail"],.brand,.mast [data-do="home"],.crumb [data-do="home"],.page-guide button')){
                if(!a.getClientRects().length) continue;
                const target=a.dataset.destination;
                links.push({rect:bounds(a),to:target?'self':a.dataset.do||'home',
                    y:target?Math.max(0,bounds(document.querySelector(target))[1]-24):0});
            }
            for(const a of document.querySelectorAll('.allowance-path a')){
                links.push({rect:bounds(a),to:'detail',step:Number(a.dataset.step)});
            }
            for(const [sel,section] of [
                ['.guide-open, [data-do="services"], #search button','.popular'],
                ['[data-do="office"]','.inline-finder'],
                ['[data-do="highlights"]','.highlights'],
                ['[data-do="q1"]','.information article h2']
            ]){
                for(const a of document.querySelectorAll(sel)){
                    if(a.getClientRects().length)links.push({rect:bounds(a),section})
                }
            }
            const notices=document.querySelector('.notices-compact button');
            if(notices)links.push({rect:bounds(notices),uri:u.notice});
            const anchors={};
            for(const sel of ['.popular','.inline-finder','.highlights','.information article h2']){
                const target=document.querySelector(sel);
                if(target)anchors[sel]=bounds(target)[1]-12;
            }
            return {links,anchors};
        }"""))
        page.add_style_tag(content=f"@page{{ size:{w}px {height+4}px }} body{{width:{w}px}}")
        payload=page.pdf(width=f'{w}px',height=f'{height+4}px',prefer_css_page_size=True,print_background=True,tagged=True)
        (directory/f'print{i+1}.pdf').write_bytes(payload)
        with pdf.open(stream=payload,filetype='pdf') as portion:
            assert len(portion)==1, (len(portion),i,height)
            print(i+1, w,height, portion[0].rect,len(portion[0].get_text()))
            doc.insert_pdf(portion)
        page.close()
    browser.close()
doc.set_metadata({"title": "Department of Social Services | Bangladesh", "subject":"Homepage and old age allowance service | UI design concept"})
doc.set_toc([[1,title,i+1] for i,title in enumerate(titles)])
# Open at the top of the desktop design. Fitting an entire tall page makes
# Bengali body text tiny. Give mobile bookmarks a phone-sized view on laptops.
catalog=doc.pdf_catalog()
# Set the reading language for viewers that support automatic voice selection.
doc.xref_set_key(catalog,'Lang','(bn-BD)')
doc.xref_set_key(catalog,'PageMode','/UseOutlines')
for i,ref in enumerate(doc.get_outline_xrefs()):
    page=doc[i]
    top=page.rect.height
    view=f'/XYZ 0 {top} 1' if i%2 else f'/FitH {top}'
    destination=f'[{page.xref} 0 R {view}]'
    doc.xref_set_key(ref,'A/D',destination)
    if i==0:
        doc.xref_set_key(catalog,'OpenAction',destination)
for i,screen in enumerate(navigation):
    for link in screen['links']:
        box=pdf.Rect(*(v*.75 for v in link['rect']))
        if 'uri' in link:
            doc[i].insert_link({'kind':pdf.LINK_URI,'from':box,'uri':link['uri']})
            continue
        if 'section' in link:
            target=i if link['section'] in screen['anchors'] else i%2
            y=navigation[target]['anchors'][link['section']]
        else:
            target={'self':i, 'home':i%2, 'detail':2+i%2}[link['to']]
            y=section_offsets[target][link['step']] if 'step' in link else link['y']
        doc[i].insert_link({'kind':pdf.LINK_GOTO, 'from':box,
                            'page':target, 'to':pdf.Point(0,y*.75), 'zoom':0})
    # Keep native resolution and vector lettering. Compress only the large, opaque hero photo.
    for ref,mask,width,height,_,_,_,_,encoding,*_ in doc[i].get_images():
        if mask==0 and (width,height)==(1536,1024) and encoding=='FlateDecode':
            photo=pdf.Pixmap(doc,ref)
            doc.update_stream(ref,photo.tobytes('jpeg',jpg_quality=96),compress=False)
            doc.xref_set_key(ref,'Filter','/DCTDecode')
doc.save(output,garbage=4,deflate=True)
doc.close()
with pdf.open(output) as d:
    assert len(d)==4
    for i,pg in enumerate(d):
        assert any(a.get('page')==(i+2)%4 for a in pg.get_links()),i
        z=(840 if not i%2 else 294)/pg.rect.width
        pg.get_pixmap(matrix=pdf.Matrix(z,z),alpha=False).save(directory/f'proof{i+1}.png')
        assert len(pg.get_text())>500
print(output.stat().st_size)
