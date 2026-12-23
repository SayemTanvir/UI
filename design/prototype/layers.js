// Read only layout, paint and text runs. No bitmap of the UI is used.
(section) => {
 const root=section.getBoundingClientRect();
 const color=s=>{
  if(!s||s==='transparent'||s==='none')return null;
  const channels=s.match(/[\d.]+/g)?.map(Number);
  return !channels||channels[3]===0?null:channels.slice(0,3).map(x=>x/255).concat(channels[3]??1)
 };
 const rect=r=>({x:r.x-root.x,y:r.y-root.y,w:r.width,h:r.height});
 const radius=(e,s)=>['TopLeft','TopRight','BottomRight','BottomLeft'].map(k=>{
  const n=s['border'+k+'Radius'];return n.includes('%')?Math.min(e.offsetWidth,e.offsetHeight)/2:parseFloat(n)
 });
 function vector(e){
  const node=e.cloneNode(true);
  const parts=[node,...node.querySelectorAll('*')];
  [e,...e.querySelectorAll('*')].forEach((el,i)=>{
   const s=getComputedStyle(el),copy=parts[i];
   if(s.visibility==='hidden'||s.display==='none'||el.localName==='text'){copy.remove();return}
   for(const k of ['fill','stroke','stroke-width','stroke-linejoin','stroke-linecap','opacity']){
    let raw=s.getPropertyValue(k);
    if(raw.startsWith('rgb('))raw='#'+raw.match(/\d+/g).map(n=>(+n).toString(16).padStart(2,'0')).join('');
    copy.setAttribute(k,raw.replace('px',''))
   }
   copy.removeAttribute('style');copy.removeAttribute('class')
  });
  node.setAttribute('xmlns','http://www.w3.org/2000/svg');
  const box=e.getBoundingClientRect();
  node.setAttribute('width',box.width);node.setAttribute('height',box.height);
  return node.outerHTML
 }
 const names={
   'mast':'Department and navigation','hero':'Find a service','artwork':'Citizen portrait',
   'land':'Harvest landscape','popular':'Popular services','benefit':'Old age allowance',
   'allowance-path':'Eligibility, preparation and application','inline-finder':'Find a local office',
   'highlights':'Ministry photo gallery','news':'Application status and helplines',
   'leaders':'Leadership','allowance':'Allowance and monthly rate','guide-bar':'Section links',
   'information':'Allowance guide','limits':'Age and income','proof':'Preparation checklist',
   'procedure':'How to apply','apply':'Eligibility check and portal','faq':'Common questions',
   'office':'Local support','after-apply':'Track an application','skyline':'DSS skyline'
  };
 function shape(e){
  const r=e.getBoundingClientRect(),s=getComputedStyle(e);
  if(s.visibility==='hidden'||s.display==='none'||parseFloat(s.opacity)===0||e.matches('script,.skip,.disclaimer,.motion,.sr-location,.event-size,details:not([open]) p,template'))return null;
  const name=[...e.classList].map(c=>names[c]).find(Boolean)||e.classList[0]||e.localName;
  if(e instanceof SVGElement){
   const result={...rect(r),name,svg:vector(e),children:[]};
   for(const el of e.querySelectorAll('text:not(.obscured)')){
    const st=getComputedStyle(el);
    result.children.push({...rect(el.getBoundingClientRect()),v:el.textContent,font:parseFloat(st.fontSize)*r.width/450,bold:650,fill:color(st.fill)})
   }
   return result
  }
  const children=[],obj={name,...rect(r),children};
  if(!r.height||!r.width){
   if(s.display!=='contents'&&!e.matches('.map-marker'))return null;
   Object.assign(obj,{x:0,y:0,w:root.width,h:root.height,transparent:true})
  }
  obj.fill=color(s.backgroundColor);
  obj.round=radius(e,s);
  obj.alpha=parseFloat(s.opacity);
  obj.clip=['clip','hidden'].includes(s.overflowX);
  if(e.matches('img')){
    obj.image=e.currentSrc;
    // Preserve the department skyline's CSS tint as a separate image fill.
    if(s.filter!=='none'){
      const canvas=document.createElement('canvas');
      canvas.width=e.naturalWidth;canvas.height=e.naturalHeight;
      const ctx=canvas.getContext('2d');
      ctx.filter=s.filter;ctx.drawImage(e,0,0);
      obj.image=canvas.toDataURL()
    }
    obj.name=e.alt||name;
    obj.stretch=e.matches('.paddy');
    obj.curve=e.matches('.portrait img');
    obj.multiply=e.matches('.paddy')
  }
  const edge=['Top','Right','Bottom','Left'].map(dir=>parseFloat(s['border'+dir+'Width']));
  if(edge.every(n=>n>0)){obj.stroke=color(s.borderTopColor);obj.line=edge[0]}
  else edge.forEach((size,i)=>{
   if(!size)return;
   const clr=color(s['border'+['Top','Right','Bottom','Left'][i]+'Color']);
   if(clr)children.push({name:'Rule',x:obj.x+(i===1?r.width-size:0),y:obj.y+(i===2?r.height-size:0),w:i%2?size:r.width,h:i%2?r.height:size,fill:clr})
  });
  for(const pseudo of ['::before','::after']){
   const st=getComputedStyle(e,pseudo);
   if(st.display==='none')continue;
   if(st.content!=='""' && st.content!=="''")continue;
   const w=parseFloat(st.width),h=parseFloat(st.height);
   if(!(w>0&&h>0))continue;
   const layer={name:name+' ornament',x:obj.x,y:obj.y,w,h,fill:color(st.backgroundColor),stroke:color(st.borderTopColor),line:parseFloat(st.borderTopWidth),round:[w/2,w/2,w/2,w/2]};
   if(e.matches('.flag')){layer.x+=parseFloat(st.marginLeft);layer.y+=(obj.h-h)/2}
   else if(e.matches('.card')){layer.x+=obj.w-w-parseFloat(st.right);layer.y+=obj.h-h-parseFloat(st.bottom)}
   else if(e.matches('.atlas')){layer.x+=(obj.w-w)/2;layer.y+=(obj.h-h)/2}
   else if(e.matches('.map-marker')){layer.x=r.x-root.x-w/2;layer.y=r.y-root.y-h/2}
   else if(e.matches('.event-tag'))layer.y+=(obj.h-h)/2;
   else if(e.matches('.current'))layer.y+=obj.h-h;
   else if(e.matches('.allowance-path li')){
    // Use short separate stitches so a dash is editable even in the native file.
    const start=obj.x+obj.w-parseFloat(st.right)-w;
    for(let k=0;k<w;k+=10)children.push({name:'Stitch',x:start+k,y:obj.y+parseFloat(st.top),w:Math.min(6,w-k),h:2,fill:color(st.borderTopColor)});
    continue
   }
   else if(e.matches('.steps li')){layer.x+=parseFloat(st.left);layer.y+=parseFloat(st.top);layer.w=2;layer.fill=color(st.borderLeftColor)}
   else continue;
   children.push(layer)
  }
  const addLine=(v,box,placeholder=false)=>{
   if(!v.trim()||!box.width)return;
   children.push({...rect(box),v:v.trim(),underline:s.textDecorationLine.includes('underline'),font:parseFloat(s.fontSize),bold:Number(s.fontWeight),fill:color(placeholder?'rgb(82,105,99)':s.color)})
  };
  if(e.matches('input'))addLine(e.value||e.placeholder,r,!e.value);
  for(const child of e.childNodes){
   if(child.nodeType===1){
    const part=shape(child);
    if(part?.transparent)children.push(...part.children);
    else if(part)children.push(part);
    continue
   }
   if(child.nodeType!==3||!child.data.trim())continue;
   const range=document.createRange(),lines=[];
   for(const {index,segment} of new Intl.Segmenter('bn',{granularity:'grapheme'}).segment(child.data)){
    if(!segment.trim())continue;
    range.setStart(child,index);range.setEnd(child,index+segment.length);
    const box=range.getBoundingClientRect();
    if(!box.height)continue;
    let line=lines.at(-1);
    if(!line||Math.abs(line.y-box.y)>3){line={start:index,y:box.y};lines.push(line)}
    line.end=index+segment.length
   }
   for(const l of lines){
    range.setStart(child,l.start);range.setEnd(child,l.end);
    addLine(child.data.slice(l.start,l.end),range.getBoundingClientRect())
   }
  }
  if(!children.length&&!obj.fill&&!obj.stroke&&!obj.image)return null;
  return obj
 }
 return shape(section)
}
