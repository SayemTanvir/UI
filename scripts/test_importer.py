"""Preflight the offline importer and packaged vectors. This is not Figma Desktop."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from zipfile import ZipFile
import json,xml.etree.ElementTree as ET
import pymupdf as pdf

root=Path(__file__).resolve().parents[1]
dst=root/'output'
with ZipFile(dst/'DSS-Design-files.zip') as z:
    assert z.testzip() is None
    assert len([n for n in z.namelist() if n.endswith('.svg')])==4
    for name in z.namelist():
        if name.endswith('.svg'):
            ET.fromstring(z.read(name))
    script=z.read('code.js').decode('utf8').replace('\r\n','\n')
    assert script==(dst/'Design-files/code.js').read_text('utf8')
screens=json.loads(script.split(';\n',1)[0].split(' = ',1)[1])['screens']
with pdf.open(dst/'pdf/DSS-Citizen-Services.pdf') as doc:
    assert len(doc)==4
    catalog=doc.pdf_catalog()
    assert doc.xref_get_key(catalog,'Lang')==('string','bn-BD')
    bookmarks=doc.get_outline_xrefs()
    assert len(bookmarks)==len(doc)
    assert doc.xref_get_key(catalog,'OpenAction')==doc.xref_get_key(bookmarks[0],'A/D')
    assert doc.xref_get_key(catalog,'PageMode')==('name','/UseOutlines')
    for i,(page,screen) in enumerate(zip(doc,screens)):
        kind,destination=doc.xref_get_key(bookmarks[i],'A/D')
        view='/XYZ 0 ' if i%2 else '/FitH '
        assert kind=='array' and destination.startswith(f'[{page.xref} 0 R{view}'),destination
        assert abs(float(destination.split(view)[1].rstrip(']').split()[0])-page.rect.height)<.01
        if i%2:
            assert destination.endswith(' 1]')
        jumps=[link for link in page.get_links() if link['kind']==pdf.LINK_GOTO]
        for link in jumps:
            assert link['page']%2==i%2,link
            assert 0<=link['to'].y<doc[link['page']].rect.height,link
        if i>=2:
            # Office buttons should land on the homepage map at the same device width.
            home=i%2
            destinations=sorted({round(a['to'].y) for a in doc[home].get_links()
                                 if a.get('page')==home and a['to'].y>0})
            # Page order is popular services, office map, then desktop highlights.
            assert len(destinations)==(2 if home else 3),destinations
            map_y=destinations[1]
            assert any(a['page']==home and abs(a['to'].y-map_y)<1 for a in jumps)
            assert any(a['page']==i and a['to'].y>0 for a in jumps)
        assert any(link.get('page')==(i+2)%4 for link in page.get_links())
        assert any(link.get('uri','').endswith('/application-tracking') for link in page.get_links())
        if i<2:
            offsets=sorted(set(round(link['to'].y) for link in page.get_links() if link.get('page')==i+2))
            assert len(offsets)==3 and offsets[0]==0,offsets
            benefit_links=[l for l in page.get_links() if l.get('page')==i+2]
            assert len(benefit_links)==4
            assert all(l['from'].y1/.75<=(844 if i else 900) for l in benefit_links)
            assert 'Eligibility, preparation and application' in json.dumps(screen)
            assert any(link.get('uri','').endswith('/pages/notices') for link in page.get_links())
        if i>=2:
            assert '১ / ৩' in json.dumps(screen,ensure_ascii=False)
            assert len([l for l in page.get_links() if l.get('page')==i])>=4
        assert abs(page.rect.width*4/3-screen['w'])<1
        assert abs(page.rect.height*4/3-screen['h'])<9
        assert len(page.get_text())>1000 and len(page.get_fonts())>0
        assert 'English' in page.get_text()
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    t=browser.new_page()
    t.evaluate("""()=>{
      const stats={text:0,vector:0,image:0,nodes:0};
      window.result=new Promise((resolve,reject)=>{
        function node(type){
          stats.nodes++;
          return {type,children:[],appendChild(n){this.children.push(n)},resize(w,h){
             if(!(isFinite(w)&&isFinite(h)&&w>0&&h>0))throw Error('Invalid size');
             this.width=w;this.height=h
          },set characters(s){stats.text++;this.width=s.length*this.fontSize*.53;this.height=this.fontSize*1.45}};
        }
        window.figma={
          createPage:()=>node('PAGE'),createRectangle:()=>node('RECTANGLE'),
          createFrame:()=>node('FRAME'),createText:()=>node('TEXT'),
          listAvailableFontsAsync:async()=>['Regular','Medium','SemiBold','Bold'].map(style=>({fontName:{style,family:'Noto Sans Bengali'}})),
          setCurrentPageAsync:async p=>{window.page=p},loadFontAsync:async()=>{},
          createImage:bytes=>{
            if(!(bytes.startsWith('iVBOR')||bytes.startsWith('/9j/')))throw Error('Unsupported photo');
            return {hash:String(++stats.image)}
          },
          base64Decode:x=>x,
          createNodeFromSvg:svg=>{
            const doc=new DOMParser().parseFromString(svg,'image/svg+xml');
            if(doc.querySelector('parsererror'))throw Error('Malformed SVG');
            stats.vector++;return node('SVG')
          },
          viewport:{scrollAndZoomIntoView:()=>{}},
          closePlugin:message=>{
            if(!message.startsWith('Four editable')){reject(Error(message));return}
            function check(n){
              if(!isFinite(n.x)||!isFinite(n.y))throw Error(n.name+' position');
              for(const f of n.fills||[])if(f.type==='SOLID' && ![f.color.r,f.color.g,f.color.b,f.opacity].every(c=>Number.isFinite(c)&&c>=0&&c<=1))throw Error(n.name+' colour');
              n.children.forEach(check)
            }
            try{window.page.children.forEach(check);resolve({...stats,frames:window.page.children.length})}catch(e){reject(e)}
          }
        }
      })
    }""")
    t.add_script_tag(content=script)
    result=t.evaluate('window.result')
    print(result,flush=True)
    assert result['text']>350 and result['vector']>150 and result['frames']==4
    browser.close()
