"""Use the same DOM as the four competition screens to emit native Figma layers."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,zipfile
import pymupdf as pdf
import subprocess,sys

base=Path(__file__).resolve().parents[1]
dst=base/'output/Design-files'
dst.mkdir(exist_ok=True)
for name in ['board.py','static_figma.py']:
    subprocess.run([sys.executable,str(base/'scripts'/name)],check=True)
names=['01-Home-Desktop','02-Home-Mobile','03-Allowance-Desktop','04-Allowance-Mobile']
with pdf.open(base/'output/pdf/DSS-Citizen-Services.pdf') as pages:
    for i,page in enumerate(pages):
        w=(1440,390)[i%2]
        svg=page.get_svg_image(matrix=pdf.Matrix(w/page.rect.width,w/page.rect.width),text_as_path=True)
        (dst/(names[i]+'.svg')).write_text(svg,encoding='utf8')
art={}
screens=[]
def layers(node):
    yield node
    for child in node.get('children',[]):
        yield from layers(child)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    tab=browser.new_page(viewport={'width':4150,'height':4300})
    tab.goto((base/'tmp/board/submission.html').as_uri())
    tab.evaluate('document.fonts.ready')
    for n,sheet in enumerate(tab.locator('.submission-screen').all()):
        screen=sheet.evaluate((base/'design/prototype/layers.js').read_text('utf8'))
        screen['name']=names[n]
        screens.append(screen)
        parts=list(layers(screen))
        for layer in parts:
            if 'image' in layer:
                src=layer['image']
                assert src.startswith('data:image')
                layer['image']=art.setdefault(src.split(',')[1],str(len(art)))
        texts=[x['v'] for x in parts if 'v' in x]
        assert len(texts)>40 and len([x for x in parts if 'svg' in x])>10
        print(names[n],len(parts),'layers',len(texts),'text runs')
    browser.close()
data={'screens':screens,'images':{v:k for k,v in art.items()}}
plugin=(base/'design/prototype/import-river.js').read_text(encoding='utf8').replace('export async function','async function')
plugin+="""
placeDSSLayouts(figma,design).then(({skipped})=>{
  figma.closePlugin(skipped.length?'Four layouts added. Review '+skipped.length+' unsupported icons.':'Four editable DSS layouts added');
}).catch(e=>figma.closePlugin('Import stopped. '+String(e.message || e)));
"""
(dst/'code.js').write_text("const design = "+json.dumps(data,ensure_ascii=False,separators=(',',':'))+";\n"+plugin,encoding='utf8')
(dst/'README.txt').write_text("""DSS citizen services | 22 December 2026

The four-page PDF is the visual reference. Open DSS-Interactive.html in Chrome or Edge for the working interactions. The numbers, dates and programme information in the prototype are snapshots.

Separate importer for Figma Desktop

If you already imported the separate .fig file, you can skip this method. This backup lets you add the same four frames directly to another file using a local plugin.

1. Extract this ZIP. Open Figma Desktop and a design with room for one new page.
2. In Plugins > Development > New plugin, create a Figma Design plugin without a UI using JavaScript. Choose an empty folder. Figma will assign a plugin ID.
3. Replace the new plugin's starter code.js with the supplied code.js. Keep its generated manifest.json. If needed, use Plugins > Development > Import plugin from manifest to select this manifest.
4. Run the plugin from Plugins > Development once. It adds one new page with four frames. It requires Noto Sans Bengali in Regular, Medium, SemiBold and Bold.
5. Compare the result to the PDF. Inspect text alignment, rounded photo crops, map and symbols. The importer constructs native text lines, vectors, shapes, frames and separate image fills. Text wrapping and decorative details may vary in Figma. It has been tested locally with a simulated Figma API, not in Figma Desktop.
6. Keep the original draft until you confirm the new page. For the contest, link directly to the updated page, with anyone who has the link allowed to view it. Check the link while signed out.

The four SVGs are alternative visual references with text outlined. Use the importer for editable lettering. The website and ZIP are separate from the requested PDF and Figma link. No sharing permissions have been changed.
""",encoding='utf8')
(dst/'MAP-LICENSE.txt').write_bytes((base/'design/assets/MAP-LICENSE.txt').read_bytes())
with zipfile.ZipFile(base/'output/DSS-Design-files.zip','w',zipfile.ZIP_DEFLATED) as z:
    for name in [*(n+'.svg' for n in names),'code.js','README.txt','MAP-LICENSE.txt']:
        z.write(dst/name,name)
