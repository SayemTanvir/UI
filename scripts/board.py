"""Build a local four-screen presentation for Figma's page capture tool."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
work=root/'tmp/board'
work.mkdir(parents=True,exist_ok=True)
doc=(root/'output/DSS-Interactive.html').read_text(encoding='utf8')
left,rest=doc.split('<style>',1)
css,rest=rest.split('</style>',1)
css=css.replace("font-family:Bangla","font-family:'Noto Sans Bengali'").replace(" Bangla,sans-serif"," 'Noto Sans Bengali',sans-serif")
css=re.sub(r'@media\s*\((max|min)-width:',r'@container (\1-width:',css)
# Keep the embedded font's data URI untouched while converting viewport units.
css=re.sub(r'(?<=\d)vw\b','cqw',css)
css+="""
*{animation:none!important;transition:none!important}
body{background:#e5eee9;display:flex;align-items:start;gap:75px;padding:70px;width:max-content}
.submission-screen{container-type:inline-size;background:#fff;overflow:hidden;position:relative;flex:none}
.disclaimer,.motion,.skip{display:none!important}
"""
rest=rest.replace('route(false);',"""
const screens=[],labels=['01  Home - Desktop','02  Home - Mobile','03  Old age allowance - Desktop','04  Old age allowance - Mobile'];
for(let i=0;i<4;i++){
 const inner=i>=2;
 stopHighlights();siteChrome(inner);inner?detail():home();
 const sheet=document.createElement('div');
 sheet.className='submission-screen';sheet.setAttribute('aria-label',labels[i]);
 sheet.id=labels[i].replaceAll(' ','-');sheet.style.width=(i%2?390:1440)+'px';
 for(const n of [header,main,footer])sheet.append(n.cloneNode(true));
 screens.push(sheet)
}
stopHighlights();document.body.replaceChildren(...screens);
(__MAP_EXAMPLE__)();
document.title='DSS  •  Paddy fields  |  Desktop and mobile'
""".replace('__MAP_EXAMPLE__',(root/'scripts/map_example.js').read_text(encoding='utf8')))
src=left+'<style>'+css+'</style>'+rest
(work/'board.html').write_text(src,encoding="utf8")
(work/'index.html').write_text(src.replace('</head>','<script src="https://mcp.figma.com/mcp/html-to-design/capture.js" async></script></head>'),encoding="utf8")
