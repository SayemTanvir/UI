// Figma Desktop development plugin. No network requests or existing-layer changes.
export async function placeDSSLayouts(figma,data) {
  const family='Noto Sans Bengali';
  const fonts=await figma.listAvailableFontsAsync();
  const faces=[];
  for (const style of ['Regular','Medium','SemiBold','Bold']) {
    const found=fonts.find(f=>f.fontName.family===family && f.fontName.style.replace(/ /g,'').toLowerCase()===style.toLowerCase());
    if(!found)throw new Error('Install Noto Sans Bengali '+style+' and try again.');
    await figma.loadFontAsync(found.fontName);
    faces.push(found.fontName);
  }
  const hashes={};
  for(const key of Object.keys(data.images)){
    hashes[key]=figma.createImage(figma.base64Decode(data.images[key])).hash;
  }
  const page=figma.createPage();
  page.name='DSS  /  Citizen services  ·  22 December';
  await figma.setCurrentPageAsync(page);
  const frames=[];
  const solid=c=>[{type:'SOLID',color:{r:c[0],g:c[1],b:c[2]},opacity:c[3]}];
  const skipped=[];
  const add=(parent,d,px,py)=>{
    let n;
    const w=Math.max(.01,d.w),h=Math.max(.01,d.h);
    if(d.v){
      n=figma.createText();parent.appendChild(n);
      n.fontName=faces[d.bold>=675?3:d.bold>=550?2:d.bold>=475?1:0];
      n.fontSize=d.font;
      n.lineHeight={unit:'PIXELS',value:Math.round(d.font*1.45)};
      n.textAutoResize='WIDTH_AND_HEIGHT';
      n.characters=d.v;n.name=d.v;
      n.fills=solid(d.fill);
      // Fallback font metrics can overestimate Bengali conjuncts. Preserve the
      // type scale even when the editor reports an unusually wide text run.
      if(n.width>w+1)n.fontSize=d.font*Math.max(.97,w/n.width);
      if(d.underline)n.textDecoration='UNDERLINE';
      n.x=d.x-px;n.y=d.y-py+(h-n.height)/2;
      return n;
    }
    if(d.svg){
      try{
        n=figma.createNodeFromSvg(d.svg);
        parent.appendChild(n);
        n.fills=[];n.clipsContent=false;
      }catch(err){skipped.push(d.name);return null}
    }else{
      n=d.children&&d.children.length?figma.createFrame():figma.createRectangle();
      parent.appendChild(n);
      if(n.type==='FRAME')n.clipsContent=!!d.clip;
      n.fills=d.image?[{type:'IMAGE',imageHash:hashes[d.image],scaleMode:d.stretch?'CROP':'FILL',...(d.stretch?{imageTransform:[[1,0,0],[0,1,0]]}:{})}]:d.fill?solid(d.fill):[];
      if(d.multiply)n.blendMode='MULTIPLY';
      if(d.stroke&&d.line){n.strokes=solid(d.stroke);n.strokeWeight=d.line;n.strokeAlign='INSIDE'}
      if(d.alpha!=null)n.opacity=d.alpha;
    }
    n.name=d.name;
    n.resize(w,h);
    n.x=d.x-px;n.y=d.y-py;
    if(!d.svg&&d.round){
      const radii=d.curve?[.53,.55,.42,.19].map(v=>h*v):d.round;
      const props=['topLeftRadius','topRightRadius','bottomRightRadius','bottomLeftRadius'];
      for(let i=0;i<4;i++)n[props[i]]=Math.min(w/2,h/2,radii[i]);
    }
    if(d.children)for(const part of d.children)add(n,part,d.x,d.y);
    return n;
  };
  let left=0;
  for(const screen of data.screens){
    const frame=add(page,screen,0,0);
    frame.fills=solid([1,1,1,1]);frame.clipsContent=true;frame.x=left;frame.y=0;
    frames.push(frame);left+=screen.w+100;
  }
  page.selection=frames;
  figma.viewport.scrollAndZoomIntoView(frames);
  return {frames,skipped};
}
