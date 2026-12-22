// Rotate only while the gallery is visible. A visitor can pause it for the session.
const eventInterval=4000;
let stopHighlights=()=>{}, eventAutoplay;
function focusHighlights(){
 const section=$('#highlights');
 section.scrollIntoView({behavior:'instant',block:'start'});
 section.querySelector('h2').focus({preventScroll:true});
}
function eventArrows(){
 return `<button type="button" class="event-arrow" data-photo="prev" aria-label="${t('আগের ছবি')}">${ico('arrowleft',23)}</button>
 <button type="button" class="event-arrow" data-photo="next" aria-label="${t('পরের ছবি')}">${ico('right',23)}</button>`
}
function eventControls(){
 return `<div class="event-controls"><span class="event-count"></span>
 <button type="button" class="event-toggle" data-photo="toggle">
  <svg viewBox="0 0 48 48" aria-hidden="true">
   <circle class="timer-track" cx="24" cy="24" r="21"/>
   <circle class="timer-elapsed" cx="24" cy="24" r="21" pathLength="100" transform="rotate(-90 24 24)"/>
   <path class="pause-icon" d="M19 17v14m10-14v14" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
   <path class="play-icon" d="M19 15l14 9-14 9z" fill="currentColor"/>
  </svg>
 </button></div>`
}
function caption(item,sizing=false){
 const credit=`${t('ছবি')} · ${t(item.credit)} ${ico('go',15)}`;
 return `<div class="event-tag">${t(item.tag)}</div>
 <h3>${t(item.title)}</h3><p>${t(item.summary)}</p>
 ${sizing?`<span class="event-credit">${credit}</span>`:`<a class="event-credit" target="_blank" rel="noopener noreferrer" href="${item.source}">${credit}</a>`}`
}
function highlights(){
 return `<section id="highlights" class="wrap highlights" aria-labelledby="highlight-title" aria-roledescription="${t('ছবির গ্যালারি')}">
 <div class="spread event-head"><h2 id="highlight-title" tabindex="-1">${t('ছবিতে সমাজকল্যাণ')}</h2>${eventControls()}</div>
 <div class="event-feature">
  <div class="event-stage">
   <button class="event-open" type="button" data-photo="open" aria-label="${t('ছবি বড় করে দেখুন')}" aria-haspopup="dialog">
    <img class="event-main" alt="">
    <span class="event-full" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg></span>
   </button>
   ${eventArrows()}
  </div>
  <div class="event-panel">
   <div class="event-copy">
    <div class="event-info" aria-live="off" aria-atomic="true"></div>
    ${events.map(e=>`<div class="event-size" aria-hidden="true">${caption(e,true)}</div>`).join('')}
   </div>
   <div class="event-thumbs" role="group" aria-label="${t('কার্যক্রমের ছবি বেছে নিন')}">
    ${events.map((e,i)=>`<button type="button" data-photo="${i}" aria-label="${t(e.title)}"><img src="${e.image}" alt="" data-layer="${t(e.title)}"></button>`).join('')}
   </div>
  </div>
 </div>
 </section>`
}
function initHighlights(startPhoto=0){
 const section=$('#highlights'),viewer=$('#photoViewer');
 const feature=section.querySelector('.event-feature'),mainImg=section.querySelector('.event-main');
 const description=section.querySelector('.event-info'),toggle=section.querySelector('.event-toggle');
 const ring=toggle.querySelector('.timer-elapsed'),thumbs=[...feature.querySelectorAll('.event-thumbs button')];
 const eventsScope=new AbortController(),options={signal:eventsScope.signal};
 let current=-1,visible=false,keyboard=false,touching=false;
 let timer=null,hoverTimer=null,startedAt=0,left=eventInterval,progress=null;
 const shouldPlay=()=>!document.body.classList.contains('simple-view')&&(eventAutoplay??!reduce.matches);
 let playing=shouldPlay();
 function setPlayState(){
  const title=playing?t('ছবি বদলানো থামান'):t('স্বয়ংক্রিয়ভাবে ছবি দেখুন');
  toggle.setAttribute('aria-label',title);
  toggle.title=title;
  toggle.classList.toggle('is-paused',!playing)
 }
 function schedule(reset=false){
  if(timer!==null){
   clearTimeout(timer);timer=null;
   left=Math.max(0,left-(performance.now()-startedAt));
   progress?.pause()
  }
  if(reset){
   left=eventInterval;
   progress?.cancel();progress=null
  }
  if(!playing||!visible||keyboard||touching||document.hidden||viewer.open||modal.open||!section.isConnected||document.documentElement.hasAttribute('data-still'))return;
  startedAt=performance.now();
  if(!reduce.matches){
   if(!progress)progress=ring.animate([{strokeDashoffset:'100'},{strokeDashoffset:'0'}],{duration:eventInterval,fill:'forwards'});
   progress.currentTime=eventInterval-left;
   progress.play()
  }
  timer=setTimeout(()=>{timer=null;change(current+1,true)},left)
 }
 function updateImage(img,item,animated){
  img.parentNode.querySelector('.event-old')?.remove();
  if(animated&&img.complete&&img.naturalWidth&&!reduce.matches){
   const old=img.cloneNode(false);
   old.className='event-old';old.alt='';old.setAttribute('aria-hidden','true');
   img.after(old);
   const fade=old.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease-in-out',fill:'forwards'});
   fade.onfinish=fade.oncancel=()=>old.remove()
  }
  img.src=item.image;img.alt=t(item.alt)
 }
 function change(index,automatic=false){
  clearTimeout(hoverTimer);
  const next=(index+events.length)%events.length;
  const animate=current!==-1&&next!==current;
  current=next;
  const item=events[current],counter=num(current+1)+' / '+num(events.length);
  if(animate||!mainImg.hasAttribute('src')){
   updateImage(mainImg,item,animate&&!viewer.open);
   section.querySelector('.event-count').textContent=counter;
   description.setAttribute('aria-live',automatic||viewer.open?'off':'polite');
   description.innerHTML=caption(item);
   if(animate&&!reduce.matches&&!viewer.open){
    description.getAnimations().forEach(a=>a.cancel());
    description.animate([{opacity:.35,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})
   }
   thumbs.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===current)))
  }
  if(viewer.open){
   updateImage(viewer.querySelector('.viewer-main'),item,animate);
   viewer.querySelector('#full-title').textContent=t(item.title);
   viewer.querySelector('.event-count').textContent=counter;
   viewer.querySelector('p').textContent=t(item.tag)+' · '+t(item.summary);
   viewer.querySelector('a').href=item.source
  }
  schedule(true)
 }
 function handle(e){
  const target=e.target.closest('[data-photo]');
  if(!target)return;
  const op=target.dataset.photo;
  if(op==='toggle'){
   eventAutoplay=playing=!playing;
   keyboard=false;setPlayState();schedule();return
  }
  if(op==='close'){viewer.close();return}
  if(op==='open'){
   viewer.innerHTML=`<div class="full-photo"><div class="spread viewer-title">
   <h2 id="full-title" aria-live="polite"></h2><button type="button" class="tool" data-photo="close" aria-label="${t('ছবি বন্ধ করুন')}" autofocus>${ico('close',22)}</button></div>
   <div class="viewer-stage"><img class="viewer-main" alt="">${eventArrows()}</div>
   <p></p><div class="spread viewer-bottom"><a target="_blank" rel="noopener noreferrer">${t('মূল ছবি')} ${ico('go',17)}</a><span class="event-count"></span></div></div>`;
   viewer.showModal();change(current);viewer.scrollTop=0;return
  }
  change(op==='prev'?current-1:op==='next'?current+1:Number(op))
 }
 function keys(e){
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();keyboard=true;
  change(e.key==='Home'?0:e.key==='End'?events.length-1:current+(e.key==='ArrowLeft'?-1:1));
  if(e.target.closest('.event-thumbs'))thumbs[current].focus({preventScroll:true})
 }
 for(const container of [section,viewer]){
  container.onclick=e=>{if(e.target===viewer)viewer.close();else handle(e)};
  container.onkeydown=keys;
  let start=null;
  container.ontouchstart=e=>{
    start=e.touches.length===1&&e.target.closest('.event-open,.viewer-stage img')?e.touches[0]:null;
    if(start){touching=true;schedule()}
  };
  container.ontouchcancel=()=>{start=null;touching=false;schedule()};
  container.ontouchend=e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    start=null;touching=false;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.6){
     if(e.cancelable)e.preventDefault();
     change(current+(dx>0?-1:1))
    }else schedule()
  }
 }
 thumbs.forEach((button,i)=>{
  button.onpointerenter=e=>{
   if(e.pointerType==='touch'||viewer.open||current===i)return;
   clearTimeout(hoverTimer);
   hoverTimer=setTimeout(()=>change(i),90)
  };
  button.onpointerleave=()=>clearTimeout(hoverTimer)
 });
 section.onfocusin=e=>{keyboard=e.target.matches('button:focus-visible,a:focus-visible');schedule()};
 section.onfocusout=e=>{if(!section.contains(e.relatedTarget)){keyboard=false;schedule()}};
 viewer.onclose=()=>{viewer.replaceChildren();touching=false;schedule(true)};
 document.addEventListener('visibilitychange',()=>schedule(),options);
 modal.addEventListener('close',()=>schedule(),options);
 const dialogs=new MutationObserver(()=>schedule());
 dialogs.observe(modal,{attributes:true,attributeFilter:['open']});
 document.addEventListener('reading-view',()=>{playing=shouldPlay();setPlayState();schedule(true)},options);
 reduce.addEventListener('change',()=>{playing=!reduce.matches&&shouldPlay();setPlayState();schedule(true)},options);
 const observer=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting&&entry.intersectionRatio>=.35;schedule()
 },{threshold:[0,.35]});
 observer.observe(feature);
 stopHighlights=()=>{
  eventsScope.abort();dialogs.disconnect();observer.disconnect();
  clearTimeout(timer);clearTimeout(hoverTimer);progress?.cancel();
  viewer.onclick=viewer.onclose=viewer.onkeydown=viewer.ontouchstart=viewer.ontouchcancel=viewer.ontouchend=null;
  viewer.replaceChildren()
 };
 setPlayState();change(startPhoto)
}
