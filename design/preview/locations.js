// Division and district paths share a projection and matching boundaries.
const num=x=>inEnglish()?String(x):String(x).replace(/[0-9]/g,c=>'০১২৩৪৫৬৭৮৯'[+c]);
const labelPoints=[[218,287],[356,417],[112,225],[129,390],[218,452],[337,178],[104,100],[218,183]];
const districtNames=offices.map((_,i)=>[...new Set(contacts.filter(row=>row[0]===i).map(row=>row[1]))]);
function bdMap(active=true){
 return `<svg viewBox="0 0 450 620" aria-label="${t('বাংলাদেশের আট বিভাগ')}" class="bangladesh" role="${active?'group':'img'}">
 ${officeMap.divisions.map((path,i)=>`<g class="territory zone${i}" ${active?`data-index="${i}" tabindex="0" role="button" aria-label="${t(offices[i][0])} ${t('বিভাগ')}" aria-pressed="false"`:''}><path fill-rule="evenodd" d="${path}"/>${active?`<text x="${labelPoints[i][0]}" y="${labelPoints[i][1]}" text-anchor="middle">${t(offices[i][0])}</text>`:''}</g>`).join('')}
 ${active?'<g class="district-layer" aria-hidden="true" fill-rule="evenodd"></g>':''}</svg>`
}
function finder(popup){
 return `<section class="finder ${popup?'in-panel':'wrap inline-finder'}" aria-label="${t('কার্যালয় খুঁজুন')}">
 <div class="atlas"><div class="map-stage">${bdMap()}<div class="map-marker" aria-hidden="true" hidden>
 <svg width="1" height="1" overflow="visible" fill="none" stroke-linejoin="round"><path stroke="#fff" stroke-width="3.5"/><path stroke="#003c33" stroke-width="1.6"/></svg>
 <span class="map-tag"></span></div></div>
 <span class="orientation" aria-hidden="true"><svg width="21" height="30" viewBox="0 0 21 30"><path d="M10.5 0 L20 27 10.5 22 1 27Z" fill="none" stroke="currentColor"/><path d="M10.5 0 L10.5 22 1 27Z" fill="currentColor"/></svg>${t('উত্তর')}</span>
 <small class="map-credit">BBS · OCHA ROAP / <a href="https://www.geoboundaries.org/api/current/gbOpen/BGD/ADM2/" target="_blank" rel="noopener noreferrer">geoBoundaries</a> · <a href="https://creativecommons.org/licenses/by/3.0/igo/" target="_blank" rel="noopener noreferrer">CC BY 3.0 IGO</a></small>
 </div>
 <div class="location-content">
 ${popup?'':`<div class="map-kicker">${ico('map',19)} ${t('মাঠপর্যায়ের সেবা')}</div><h2>${t('কাছের কার্যালয় খুঁজুন')}</h2>`}
 <p>${t('মানচিত্রে বিভাগ ও জেলা বেছে নিন বা এলাকার নাম লিখুন।')}</p>
 <div class="area-input">${ico('search',21)}<input type="search" aria-label="${t('জেলা বা উপজেলা খুঁজুন')}" placeholder="${t('জেলা বা উপজেলা খুঁজুন')}" autocomplete="off"></div>
 <div class="territory-picks">${offices.map(([s,k],i)=>`<button type="button" class="division" data-index="${i}" aria-pressed="false">${t(s)}</button>`).join('')}</div>
 <div class="districts" hidden></div><div class="found" aria-live="polite"></div>
 <div class="useful-links">${jump(u.city,t('শহর সমাজসেবা কার্যালয়'),'go')}<span class="official-directory"></span></div>
 </div></section>`
}

// The dropdown is the keyboard and touch alternative for small district shapes.
function districtMap(el){
 const map=el.querySelector('.bangladesh'),layer=el.querySelector('.district-layer');
 const pin=el.querySelector('.map-marker'),tag=pin.querySelector('.map-tag');
 const atlas=el.querySelector('.atlas'),stage=pin.parentElement,compass=el.querySelector('.orientation');
 const tiles=el.querySelectorAll('[data-index]'),labels=map.querySelectorAll('.territory text');
 let current=-1,marked='';
 function placeLabel(){
  if(!marked||!stage.clientWidth)return;
  const x=stage.offsetLeft+pin.offsetLeft,y=stage.offsetTop+pin.offsetTop;
  const w=tag.offsetWidth,h=tag.offsetHeight,width=atlas.clientWidth;
  const side=x<width/2?-1:1;
  const space=side<0?x:width-x;
  const gap=Math.min(120,space-w-Math.round(width*.035));
  // Use the margin beside the country. Near a tight edge, bend the leader
  // vertically to keep long names inside the frame and clear of the dot.
  const bounds=layer.querySelector('.chosen').getBBox();
  const edge=stage.offsetLeft+(bounds.x+(side>0?bounds.width:0))*stage.clientWidth/450;
  const tight=gap<Math.max(30,(edge-x)*side+5),dx=gap*side;
  let dy=(y<atlas.clientHeight*.5?1:-1)*Math.min(27,Math.round(gap*.45));
  if(tight){
   const above=stage.offsetTop+bounds.y*stage.clientHeight/620;
   const below=above+bounds.height*stage.clientHeight/620;
   const room=atlas.clientHeight-22;
   const up=Math.min(y-42,above-h/2-6),down=Math.max(y+42,below+h/2+6);
   const useTop=down+h/2>room||(up>h/2&&y>room/2);
   dy=Math.round((useTop?up:down)-y);
  }
  tag.style.left=(dx-(side<0?w:0))+'px';
  tag.style.top=(dy-h/2)+'px';
  const line=tight?`M0 0V${dy}H${side*Math.max(0,gap+4)}`:`M0 0L${Math.abs(dy)*side} ${dy}H${dx+side*4}`;
  pin.querySelectorAll('path').forEach(p=>p.setAttribute('d',line));
  const box=tag.getBoundingClientRect(),link=pin.querySelector('path').getBoundingClientRect();
  const intersects=(a,b)=>a.left<b.right+3&&a.right>b.left-3&&a.top<b.bottom+3&&a.bottom>b.top-3;
  compass.style.visibility=intersects(compass.getBoundingClientRect(),box)?'hidden':'';
  labels.forEach((t,i)=>{
   const rect=t.getBoundingClientRect();
   t.classList.toggle('obscured',i===current||intersects(rect,box)||intersects(rect,link));
  });
 }
 const observer=new ResizeObserver(placeLabel);
 for(const node of [atlas,stage,tag])observer.observe(node);
 return (region,district)=>{
  if(current===region&&marked===district)return;
  if(current!==region){
   tiles.forEach(t=>t.setAttribute('aria-pressed',String(+t.dataset.index===region)));
   layer.innerHTML=(districtNames[region]||[]).map(name=>
    `<path data-district="${name}" d="${officeMap.districts[name].path}"><title>${t(name)}</title></path>`).join('');
   current=region;
  }
  marked=district;
  layer.querySelectorAll('path').forEach(p=>p.classList.toggle('chosen',p.dataset.district===district));
  const division=region>=0?t(offices[region][0]):'';
  map.setAttribute('aria-label',district?`${t(district)} ${t('জেলা')}, ${division} ${t('বিভাগ')}`:
   region<0?t('বাংলাদেশের আট বিভাগ'):inEnglish()?`Districts of ${division} Division`:`${division} বিভাগের জেলাসমূহ`);
  pin.hidden=!district;
  if(district){
   const {x,y}=officeMap.districts[district];
   pin.style.left=(x/450*100)+'%';
   pin.style.top=(y/620*100)+'%';
   tag.textContent=t(district);
   placeLabel();
   if(!reduce.matches)pin.animate([{opacity:0},{opacity:1}],{duration:230,easing:'ease-out'});
  }else{
   tag.textContent='';
   compass.style.visibility='';
   labels.forEach((t,i)=>t.classList.toggle('obscured',i===region));
  }
 }
}

function officeSearch(){
 const aliases={'চট্টগ্রাম':['chattogram'],'কুমিল্লা':['cumilla'],'যশোর':['jashore'],'বগুড়া':['bogura'],'বরিশাল':['barishal'],'কক্সবাজার':['coxs bazar','cox bazar'],'নরসিংদী':['narsingdi']};
 const names=new Map();
 for(const [,d,,,,en] of contacts){
  if(!names.has(d))names.set(d,[d,en,english[d].replace(/’/g,"'"),officeMap.districts[d].name,...(aliases[d]||[])].map(norm));
 }
 const index=contacts.map(row=>{
  const [i,d,up,mail]=row;
  const places=[up,english[up],mail.split('@')[0].replace(/^usso\./,'')].map(norm);
  return {row,places,text:[...names.get(d),...places,norm(offices[i][0]),norm(english[offices[i][0]])].join(' ')};
 });
 return (q,region)=>{
  const words=q.split(/\s+/);
  let items=index.filter(e=>words.every(k=>e.text.includes(k)));
  const district=e=>names.get(e.row[1]).includes(q);
  const exact=items.filter(e=>district(e)||e.places.includes(q));
  if(exact.length)items=exact;
  // A chosen division disambiguates names such as Faridpur (district or upazila).
  if(region>=0&&items.some(e=>e.row[0]===region))items=items.filter(e=>e.row[0]===region);
  const districts=items.filter(district);
  return (districts.length?districts:items).map(e=>e.row);
 };
}

function initFinder(el){
 const input=el.querySelector('input'),result=el.querySelector('.found'),filter=el.querySelector('.districts'),directory=el.querySelector('.official-directory');
 const draw=districtMap(el),search=officeSearch();
 let selected=-1,dist='',limit=4;
 function fill(){
  const q=norm(input.value).replace(/[’‘]/g,"'");
  el.classList.toggle('searching',Boolean(q));
  const items=q?search(q,selected):contacts.filter(([i,d])=>i===selected&&(!dist||d===dist));
  const oneDistrict=items.length&&items.every(row=>row[1]===items[0][1])?items[0][1]:'';
  const region=q?(items.length&&items.every(row=>row[0]===items[0][0])?items[0][0]:-1):selected;
  draw(region,oneDistrict);
  if(selected===-1&&!q){result.innerHTML='';return}
  const contact=([i,d,up,mail,phone])=>`<li><div><b>${up==='সদর'?t(d)+' '+t(up):t(up)}</b><small>${t(d)} · ${t(offices[i][0])} ${t('বিভাগ')}</small></div>
  ${phone?action('tel:'+phone,ico('phone',16)+' '+num(phone),'call'):action(stat+offices[i][1],bilingual('মূল তালিকা','Directory')+ico('go',16),'call directory-route',t(up)+' · '+t(offices[i][0])+' · '+bilingual('মূল তালিকা','Official directory'))}
  ${mail?action('mailto:'+mail,ico('mail',19),'mail',t('ইমেইল করুন')+' '+mail):'<span></span>'}</li>`;
  const count=!contacts[0][4]?bilingual(num(items.length)+'টি কার্যালয়',items.length+(items.length===1?' office':' offices')):inEnglish()?items.length+(items.length===1?' contact':' contacts'):num(items.length)+'টি যোগাযোগ';
  const area=oneDistrict?(inEnglish()?`Map showing ${t(oneDistrict)} District, ${t(offices[region][0])} Division. `:`মানচিত্রে ${oneDistrict} জেলা, ${offices[region][0]} বিভাগ। `):'';
  result.innerHTML=`<div class="resultbar"><span><span class="sr-location">${area}</span>${count}</span><button class="reset" type="button">${t('মুছে ফেলুন')}</button></div>
  ${items.length?`<ul class="results-list">${items.slice(0,limit).map(contact).join('')}</ul>`:`<p>${t('এলাকা খুঁজে পাওয়া যায়নি। অন্য বানান চেষ্টা করুন।')}</p>`}
  ${limit<items.length?`<button class="load-more" type="button">${t('আরও দেখুন')} ${ico('down',18)}</button>`:''}
  <small class="source-note">${t('অধিদপ্তরের তালিকা · ১৮ ডিসেম্বর ২০২৬। যাওয়ার আগে ফোনে নিশ্চিত করুন।')}</small>`;
  result.querySelector('.reset').onclick=()=>{input.value='';setRegion(-1);input.focus()};
  const more=result.querySelector('.load-more');
  if(more)more.onclick=()=>{const pos=limit;limit+=8;fill();result.querySelectorAll('li .call')[pos]?.focus()};
 }
 function revealMap(){
  const atlas=el.querySelector('.atlas');
  if(atlas.getBoundingClientRect().top<0||el.closest('dialog')?.scrollTop>0){
   atlas.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'nearest'});
  }
 }
 function setRegion(n,district='',state={}){
  selected=n;dist=district;limit=state.limit||4;
  input.value=state.query||'';
  filter.hidden=n===-1||Boolean(input.value.trim());
  directory.hidden=Boolean(input.value.trim());
  filter.innerHTML='';directory.innerHTML='';
  if(n!==-1){
   filter.innerHTML=`<label>${t(offices[n][0])} ${t('বিভাগ')}<select aria-label="${t('জেলা বাছাই করুন')}"><option value="">${t('সব জেলা')}</option>${districtNames[n].map(v=>`<option value="${v}">${t(v)}</option>`).join('')}</select></label>`;
   const select=filter.querySelector('select');
   select.value=dist;
   select.onchange=()=>{dist=select.value;limit=4;fill();if(dist)revealMap()};
   directory.innerHTML=jump(stat+offices[n][1],t('মূল তালিকা'),'go');
  }
  fill()
 }
 el.querySelectorAll('[data-index]').forEach(t=>{
  t.onclick=()=>{
   const n=+t.dataset.index;
   setRegion(!input.value&&selected===n?-1:n);
   if(selected>=0)revealMap()
  };
  if(t.tagName.toLowerCase()==='g')t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t.onclick()}}
 });
 el.querySelector('.district-layer').onclick=e=>{
  const name=e.target.closest('[data-district]')?.dataset.district;
  if(name)setRegion(officeMap.districts[name].division,name);
 };
 input.oninput=()=>{
  dist='';limit=4;
  const searching=Boolean(norm(input.value));
  filter.hidden=searching||selected<0;
  if(!searching&&selected>=0){setRegion(selected);return}
  directory.hidden=searching;
  fill();
 };
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();result.querySelector('.call')?.focus()}};
 el.getSelection=()=>({selected,dist,limit,query:input.value});
 return setRegion;
}
