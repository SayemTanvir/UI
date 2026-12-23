const $=sel=>document.querySelector(sel);
const header=$('#header'),main=$('#main'),footer=$('#footer'),modal=$('#dialog'),panel=$('#panel');
const ico=(id,z=20)=>`<span class="ico" style="--z:${z}px" aria-hidden="true">${icons[id]}</span>`;
const action=(d,html,c='',label='')=>{
 const a=label?` aria-label="${label}"`:'';
 if(d.startsWith('https:')||d.startsWith('tel:')||d.startsWith('mailto:'))return `<a class="${c}" href="${d}" ${d.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''}${a}>${html}</a>`;
 if(d==='detail'||d==='home')return `<a href="#${d}" class="${c}" data-do="${d}"${a}>${html}</a>`;
 return `<button type="button" class="${c}" data-do="${d}"${a}>${html}</button>`
};
const jump=(d,s,k='right')=>action(d,s+ico(k,19),'jump');
const btn=(d,s,kind='',before='',after='')=>action(d,(before?ico(before):'')+s+(after?ico(after):''),'btn '+kind);
const brand=()=>action('home',`${$('#seal').innerHTML}<span><b>${t('সমাজসেবা অধিদপ্তর')}</b><small>${t('সমাজকল্যাণ মন্ত্রণালয়')}</small></span>`,'brand');
const navigation=()=>[[t('হোম'),'home'],[t('নাগরিক সেবা'),'services'],[t('কার্যক্রম'),'highlights'],[t('নোটিশ'),u.notice],[t('আমাদের সম্পর্কে'),u.about],[t('যোগাযোগ'),u.contact]];
function siteChrome(inner){
 header.innerHTML=`<div class="strip"><div class="wrap spread">
 ${action(u.gov,`<i class="flag"></i><span class="gov-full">${t('গণপ্রজাতন্ত্রী বাংলাদেশ সরকার')}</span><span class="gov-short">${t('বাংলাদেশ সরকার')}</span>`,'gov')}
 <div class="cluster">${accessAction()}<button class="reading" type="button" data-do="reading" aria-label="${t('বড় অক্ষর')}" aria-pressed="false">${inEnglish()?'A':'অ'}<span>+</span></button>${action(u.complaint,t('অভিযোগ ও প্রতিকার'),'wide complaint')}
 ${action('tel:333',ico('phone',16)+`<span><span class="wide">${t('জাতীয় হেল্পলাইন')} </span>${num(333)}</span>`,'hotline')}${preferenceControls()}</div></div></div>
 <div class="wrap mast spread">${brand()}
 <nav class="wide" aria-label="${t('মূল মেনু')}">${navigation().map(([s,d],i)=>action(d,s+(i===1?ico('down',16):''),i===Number(inner)?'current':'')).join('')}</nav>
 ${btn('office',t('কার্যালয় খুঁজুন'),'wide','map')}
 <div class="narrow navtools">${action('office',ico('map',23),'tool',t('কার্যালয় খুঁজুন'))}${action('menu',ico('menu',24),'tool mint',t('মেনু খুলুন'))}</div>
 </div>`;
 footer.innerHTML=`<div class="skyline" aria-hidden="true">${$("#skyline").innerHTML}</div><div class="wrap"><div class="footrow spread">${brand()}<div class="footlinks">
 ${action(u.about,t('আমাদের সম্পর্কে'))}${action(u.rules,t('আইন ও বিধি'))}${action(u.contact,t('যোগাযোগ'))}${action('resources',bilingual('দাপ্তরিক তথ্য','DSS resources'))}${action(u.feedback,bilingual('মতামত দিন','Feedback'))}</div></div>
 <div class="footrow spread"><span>${t('২০২৬ সমাজসেবা অধিদপ্তর, বাংলাদেশ')}</span>
 <div class="footlinks">${action(u.privacy,t('গোপনীয়তা নীতি'))}${action(u.complaint,t('অভিযোগ ও প্রতিকার'))}</div></div>
 <small class="disclaimer">${t('প্রতিযোগিতার জন্য তৈরি নকশার নমুনা। সরকারি সেবার জন্য সংশ্লিষ্ট সরকারি পোর্টাল ব্যবহার করুন।')}</small></div>`
}
const emblem=(sym,color)=>`<span class="disc ${color}">${ico(sym,34)}</span>`;
function serviceCard([sym,s,body,c,b,d]){
 if(d==='detail'){
  const lead=action(d,emblem(sym,c)+'<span class="benefit-title"><strong>'+t(s)+'</strong><span>'+
   bilingual('মাসে '+t('৭০০ টাকা'),t('৭০০ টাকা')+' a month')+'</span></span><span class="seal-action">'+stitchedFlower()+ico('right',22)+'</span>','card');
  return '<div class="benefit">'+lead+allowanceGuide()+'</div>'
 }
 return action(d,`${stitchedFlower()}<span class="spread">${emblem(sym,c)}${ico('go',22)}</span><strong>${t(s)}</strong><span class="hint">${t(body)}</span>`,'card')
}
function trackingHelp(){
 return `<div class="after-apply"><h3>${ico('clock',23)}${bilingual('ইতিমধ্যে আবেদন করেছেন?','Already applied?')}</h3>
 <p>${bilingual('আবেদনের ট্র্যাকিং আইডি দিয়ে সরকারি পোর্টালে সর্বশেষ অবস্থা দেখুন।','Use your tracking ID to check the latest status on the official portal.')}</p>
 ${jump(u.tracking,trackLabel(),'go')}</div>`
}
const serviceLink=([sym,s,body,c,b,d])=>action(d,emblem(sym,c)+`<span>${t(s)}</span>`+ico(d==='detail'?'right':'go',19),'choice');
function noticeList(){
 return bulletins.map(([date,title,slug],i)=>{
  const heading=bulletins[i-1]?.[0]===date?'':'<div class="notice-day">'+ico('calendar',18)+t(date)+'</div>';
  return heading+action(u.notice+'/'+slug,'<span class="disc">'+ico('doc',22)+'</span><b>'+t(title)+'</b>'+ico('go',21),'notice')
 }).join('')
}
function home({photo=0,query='',finderState}={}){
 main.innerHTML=`<section class="hero">${harvestScene()}<div class="wrap welcome spread">
 <div class="intro"><h1>${t('কোন সেবা')} <span>${t('খুঁজছেন?')}${sweep()}</span></h1>
 <p>${t('ভাতা, উপবৃত্তি ও সামাজিক সহায়তা এক জায়গায়।')}</p>
 <form id="search" role="search" autocomplete="off">
 <div class="searchfield">${ico('search',25)}
 <input type="search" id="query" placeholder="${searchPrompt()}" aria-label="${searchPrompt()}" aria-expanded="false" aria-controls="results" aria-autocomplete="list" role="combobox">
 <button class="btn gold">${t('খুঁজুন')} ${ico("right",21)}</button></div>
 <div id="results" role="listbox" aria-label="${t('সেবার তালিকা')}" hidden></div></form>
 <div class="quick guide-entry">${action('guide',guideAction(),'guide-open')}${jump(u.tracking,trackLabel(),'go')}</div></div>
 <div class="artwork"><div class="sunprint">${mandala()}</div><div class="portrait">${$('#people').innerHTML}</div>${folkSeal()}</div></div>
 <button class="motion" data-do="motion" aria-label="${t('দৃশ্যের গতি থামান')}" title="${t('দৃশ্যের গতি থামান')}"><span></span></button></section>
 <section class="wrap popular"><div class="title spread"><h2>${t('জনপ্রিয় সেবা')}</h2>${jump('services',t('সব সেবা'))}</div>
 <div class="cards">${services.slice(0,4).map(serviceCard).join('')}</div>${shortcuts()}</section>
 ${finder(false)}<div class="wrap updates">${highlights()}<section class="news"><div class="columns">
 <h2>${bilingual('আবেদন ও সহায়তা','Applications and help')}</h2>
 ${trackingHelp()}
 <aside class="help mint"><h3>${ico('headphones',26)}${t('সহায়তা প্রয়োজন?')}</h3>
 ${action('tel:333',ico('phone',21)+t('জাতীয় তথ্য ও সেবা')+`<strong>${num(333)}</strong>`,'phone')}
 ${action('tel:1098',ico('phone',21)+t('শিশু সহায়তা ফোন')+`<strong>${num(1098)}</strong>`,'phone')}
 ${jump('office',t('নিকটস্থ কার্যালয় খুঁজুন'))}</aside>
 <div class="notices-compact">${action('staff-notices',ico('doc',20)+bilingual('দাপ্তরিক নোটিশ','Office notices')+ico('chevron',18))}${jump(u.notice,t('সব নোটিশ'),'go')}</div>
 </div></section></div>${leadership()}`;
 $('.portrait img').alt=t($('#people').content.querySelector('img').alt);
 $('#query').value=query;
 setupSearch();initHighlights(photo);syncMotion();
 const setRegion=initFinder(main.querySelector('.finder'));
 if(finderState)setRegion(finderState.selected,finderState.dist,finderState);
 else if(location.hash.startsWith('#map/')){
  const place=location.hash.slice(5).toLowerCase();
  const row=contacts.find(r=>r[5].toLowerCase()===place);
  if(row)setRegion(row[0],row[1]);
 }
}
function detail(){
 const list=(items,k)=>`<ul class="checks">${items.map(s=>`<li>${ico(k,21)}<span>${s}</span></li>`).join('')}</ul>`;
 const portal=btn(u.portal,t('আবেদন পোর্টালে যান'),'outline','','go');
 main.innerHTML=`<section class="allowance mint"><div class="land" aria-hidden="true">${$("#paddy").innerHTML}</div><div class="wrap">
 <nav class="crumb" aria-label="${t('অবস্থান')}">${action('home',t('হোম'))}${ico('chevron',15)}${action('services',t('নাগরিক সেবা'))}${ico('chevron',15)}${t('বয়স্ক ভাতা')}</nav>
 <div class="spread summary"><div class="lead">${emblem('elder','main-symbol')}<div><h1>${t('বয়স্ক ভাতা')}</h1><p>${t('স্বল্প আয়ের প্রবীণ নাগরিকদের জন্য মাসিক আর্থিক সহায়তা।')}</p></div></div>
 <div class="rate spread">${stitchedFlower()}<div>${t('মাসিক ভাতা')}<small>${t('২০২৬–২৭ অর্থবছর')}</small></div><b>${t('৭০০ টাকা')}</b></div></div></div></section>
 ${quickNavigation()}
 <div class="wrap information"><aside class="apply">
 <h2 class="web">${t('আবেদনের আগে')}</h2><p class="web">${bilingual('এই যাচাইয়ে নাম বা পরিচয়পত্রের নম্বর দিতে হবে না।','You can check without entering a name or ID number.')}</p>
 ${btn('q1',bilingual('৫ প্রশ্নে যোগ্যতা যাচাই','Check eligibility in 5 questions'),'','list')}${portal}
 <div class="get-support">${action('office',ico('phone',18)+bilingual('স্থানীয় অফিসে কথা বলুন','Contact a local office'))}</div>
 <p class="period">${ico('calendar',18)}<span>${bilingual('আবেদনের সময়সীমা সরকারি পোর্টালে দেখুন।','Check application dates on the official portal.')}</span></p></aside>
 <article><section><h2>${sectionNumber(1)}${t('কারা ভাতা পেতে পারেন?')}</h2>
 <div class="limits">${[['পুরুষের বয়স','৬৫ বছর','বা বেশি'],['নারীর বয়স','৬২ বছর','বা বেশি'],['বার্ষিক গড় আয়','৪৫,০০০ টাকা','বা কম']].map(([label,value,condition],i)=>`<div><span class="limit-label">${ico(['calendar','calendar','wallet'][i],22)}${t(label)}</span><strong>${t(value)}<span>${t(condition)}</span></strong></div>`).join('')}</div>
 ${list([t('বাংলাদেশের নাগরিক ও সংশ্লিষ্ট এলাকার স্থায়ী বাসিন্দা হতে হবে।'),t('জাতীয় পরিচয়পত্র বা জন্মনিবন্ধন নম্বর থাকতে হবে।'),t('স্থানীয় বাছাই কমিটি চূড়ান্তভাবে ভাতাপ্রাপ্তদের নির্বাচন করে।')],'circle')}
 <div class="exclusions">${ico('info',21)}<div><b>${t('যাঁরা এই ভাতা পাবেন না')}</b><p>${t('সরকারি পেনশনভোগী, ভিজিডি কার্ডধারী দুস্থ নারী এবং সরকারি বা বেসরকারি প্রতিষ্ঠান থেকে নিয়মিত আর্থিক অনুদান বা ভাতা পান এমন ব্যক্তি।')}</p></div></div></section>
 ${prepareList()}
 <section class="procedure"><h2>${sectionNumber(3)}${t('কীভাবে আবেদন করবেন?')}</h2>
 <ol class="steps">${[t('আবেদন চলাকালে সরকারি ভাতা পোর্টালে গিয়ে ‘বয়স্ক ভাতা’ বেছে নিন।'),t('পরিচয়পত্র অনুযায়ী ব্যক্তিগত তথ্য ও যোগাযোগের ঠিকানা লিখুন।'),t('সব তথ্য মিলিয়ে দেখে আবেদন জমা দিন। প্রয়োজনে স্থানীয় সমাজসেবা কার্যালয়ে যোগাযোগ করুন।')].map((s,i)=>`<li><span>${ico(['globe','doc','check'][i],18)}</span>${s}</li>`).join('')}</ol>
 ${btn(u.portal,t('আবেদন পোর্টালে যান'),'handset','','go')}${jump(u.info,bilingual('সমাজসেবা অধিদপ্তরের নির্দেশনা','Official DSS guidance'),'go')}
 ${trackingHelp()}</section></article>
 <aside class="office mint"><button data-do="office" class="mini-map" aria-label="${t('বিভাগীয় মানচিত্র খুলুন')}">${bdMap(false)}</button><h3>${ico('map',24)}${t('সরাসরি সহায়তা')}</h3>
 <p>${t('উপজেলা বা শহর সমাজসেবা কার্যালয়ে যোগাযোগ করুন।')}</p>${jump('office',t('কার্যালয় খুঁজুন'))}</aside>
 ${answersPanel()}</div>`;
 setupDetail();
}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u09bc\u200c\u200d]/g,'').trim();
function setupSearch(){
 const f=$('#search'),input=$('#query'),out=$('#results');
 let index=-1;
 function close(){out.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');index=-1}
 function update(){
  index=-1;input.removeAttribute('aria-activedescendant');
  out.innerHTML=choices(input.value,-1,true);
  [...out.querySelectorAll('.choice')].forEach((el,i)=>{el.id='result'+i;el.setAttribute('role','option');el.setAttribute('aria-selected','false')});
  out.hidden=false;input.setAttribute('aria-expanded','true')
 }
 input.oninput=update;input.onfocus=update;input.onclick=update;
 input.onkeydown=e=>{
  if(e.key==='Escape'&&!out.hidden){e.preventDefault();close();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();if(out.hidden)update();
  const items=out.querySelectorAll('.choice');if(!items.length)return;
  index=index===-1?(e.key==='ArrowDown'?0:items.length-1):(items.length+index+(e.key==='ArrowDown'?1:-1))%items.length;
  items.forEach((el,i)=>el.setAttribute('aria-selected',i===index?'true':'false'));
  input.setAttribute('aria-activedescendant',items[index].id);
  items[index].scrollIntoView({block:'nearest'})
 };
 f.onsubmit=e=>{
  e.preventDefault();if(out.hidden)update();
  let items=out.querySelectorAll('.choice');
  if(index>=0||items.length===1){items[Math.max(index,0)].click();close()}
  else if(!input.value.trim()){close();show('services')}
  else if(items.length)items[0].focus()
 };
 f.onfocusout=()=>setTimeout(()=>{if(!f.contains(document.activeElement))close()},40);
 f.onclick=e=>{if(e.target.closest('.choice,.jump'))close()};
}
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
function show(d){
 let title,html='';
 const directoryOpen=d==='services'||d==='resources'||d==='forms';
 const officeTerm=d==='office-match'?($('.directory-search input')||$('#query')).value.trim().replace(/(?:\s+(?:office|district|upazila|জেলা|অফিস|উপজেলা))$/i,''):'';
 if(d==='office-match')d='office';
 const guided=d==='guide'||d.startsWith('guide-');
 if(guided){
  title=guideTitle();html='<div class="guide-body">'+guideContent(d)+'</div>'
 }else if(d==='staff-notices'){
  title=bilingual('দাপ্তরিক নোটিশ','Office notices');
  html='<div class="notice-dialog">'+noticeList()+jump(u.notice,t('সব নোটিশ'),'go')+'</div>'
 }else if(directoryOpen){
  title=directoryLabel();html=directory()
 }else if(d==='access'){
  title=bilingual('সহজপাঠ ও প্রবেশগম্যতা','Reading and accessibility');html=accessibility()
 }else if(d==='menu'){
  title=t('মেনু');html=action('guide',guideTitle()+ico('chevron',18),'choice')+[...navigation(),[bilingual('দাপ্তরিক তথ্য','DSS resources'),'resources'],[bilingual('প্রবেশগম্যতা','Accessibility'),'access'],[t('অভিযোগ ও প্রতিকার'),u.complaint]].map(([t,k])=>action(k,t+ico('chevron',18),'choice')).join('')+btn('office',t('কার্যালয় খুঁজুন'),'','map')
 }else if(d==='office'){
  title=t('কার্যালয় খুঁজুন');
  html=finder(true)
 }else if(/^q[1-5]$/.test(d)){
  title=t('প্রাথমিক যাচাই');const i=Number(d[1])-1;
  html=`<div class="spread status"><b>${t('ধাপ')} ${num(i+1)} / ${num(5)}</b> ${t('বয়স্ক ভাতা')}</div>
  <div class="track"><div id="progress" style="width:${(i+1)*20}%"></div></div>
  <div class="ask"><h3>${t(prompts[i][0])}</h3><p>${t(prompts[i][1])}</p></div>
  <div class="answers">${btn(i===4?'review5':'q'+(i+2),t('হ্যাঁ'))}${btn(i===4?'finish':'review'+(i+1),t('না'),'outline')}</div>
  <div class="spread prev">${action(i===0?'close':'q'+i,ico('arrowleft',18)+(i===0?t('ফিরে যান'):t('আগের ধাপ')),'jump')}${jump('review'+(i+1),t('নিশ্চিত নই'),'help')}</div>`
 }else if(/^review[1-5]$/.test(d)){
  title=t('যাচাইয়ের ফল');html=reviewAnswer(Number(d.slice(-1)))
 }else if(d==='finish'){
  title=t('যাচাইয়ের ফল');
  html=`<div class="outcome">${emblem('circle','action')}
  <h3>${t('প্রাথমিক শর্তগুলো মিলেছে')}</h3>
  <p>${t('আপনার উত্তর অনুযায়ী প্রাথমিক শর্তগুলো মিলেছে। ভাতার জন্য চূড়ান্ত নির্বাচন করবে স্থানীয় বাছাই কমিটি।')}</p>
  ${btn('prepare',bilingual('প্রস্তুতির তালিকা দেখুন','Open preparation checklist'),'','list')}
  ${jump(u.portal,t('আবেদন পোর্টালে যান'),'go')}
  ${action('q1',t('আবার যাচাই করুন'),'jump')}</div>`
 }else return;
 const old=$('#progress')?.style.width||'0%',open=modal.open;
 panel.innerHTML=`<div class="spread dialoghead"><h2 id="popupTitle" tabindex="-1">${title}</h2>${action('close',ico('close',21),'tool',t('বন্ধ করুন'))}</div><div class="contents">${html}</div>`;
 modal.classList.toggle('location-panel',d==='office');
 modal.classList.toggle('directory-panel',directoryOpen);
 if(!open)modal.showModal();
 if(guided)setupGuide();
 if(directoryOpen)setupDirectory(d==='resources'?6:d==='forms'?5:-1);
 if(d==='office'){
  const finderNode=panel.querySelector('.finder');
  initFinder(finderNode);
  if(officeTerm){const q=finderNode.querySelector('input');q.value=officeTerm;q.oninput()}
 }
 const target=$('.guide-body h3')||$('.ask h3')||$('.outcome h3')||$('#popupTitle');
 target.tabIndex=-1;target.focus({preventScroll:true});modal.scrollTop=0;
 if(!reduce.matches){
   if(open)panel.querySelector('.ask,.contents:not(:has(.ask))')?.animate([{transform:'translateY(5px)',opacity:.35},{transform:'none',opacity:1}],{duration:170,easing:'ease-out'});
   const progress=$('#progress');
   if(progress)progress.animate([{width:old},{width:progress.style.width}],{duration:260,easing:'ease-out'})
 }
}
function renderPage(state){
 stopSectionTracking();
 const inner=allowanceRoute()>=0;
 stopHighlights();
 siteChrome(inner);inner?detail():home(state);syncReading();
 $('.skip').textContent=t('মূল অংশে যান');
 document.title=(inner?t('বয়স্ক ভাতা'):t('সমাজসেবা অধিদপ্তর'))+' | '+t('নকশার নমুনা');
}
function route(focus=true){
 if(modal.open)modal.close();
 if($('#photoViewer').open)$('#photoViewer').close();
 renderPage();
 window.scrollTo({top:0,behavior:'instant'});
 if(allowanceRoute()>0)openAllowanceSection(allowanceRoute());
 else if(location.hash==='#highlights')focusHighlights();
 else if(location.hash==='#map'||location.hash.startsWith('#map/')){
  const section=main.querySelector('.inline-finder');
  section.tabIndex=-1;section.focus({preventScroll:true});
  section.scrollIntoView({behavior:'instant',block:'start'});
 }
 else if(focus&&history.state?.returnStep&&$('.allowance-path')){
  const link=document.getElementById(history.state.returnStep);
  if(link){link.focus({preventScroll:true});link.scrollIntoView({block:'center',behavior:'instant'})}
 }
 else if(focus){const h=main.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true})}
}
document.addEventListener('click',e=>{
 const pathLink=e.target.closest('.allowance-path a');
 if(pathLink&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
  history.replaceState({...history.state,returnStep:pathLink.id},'');
  return
 }
 if(e.target.closest('.skip')){e.preventDefault();main.focus();main.scrollIntoView({block:'start'});return}
 const option=e.target.closest('[data-setting]');
 if(option){applySetting(option.dataset.setting,option.getAttribute('aria-checked')!=='true');return}
 const node=e.target.closest('[data-do]');if(!node||e.ctrlKey||e.metaKey||e.shiftKey)return;
 const d=node.dataset.do;e.preventDefault();
 if(d==='close'){modal.close();return}
 if(d==='prepare'||d==='apply-steps'){
  if(modal.open)modal.close();
  openAllowanceSection(d==='prepare'?1:2);return
 }
 if(d==='highlights'){
  if(modal.open)modal.close();
  if(!$('#highlights'))location.hash='highlights';else focusHighlights();
  return
 }
 if(d==='theme'){toggleTheme();return}
 if(d==='language'){toggleLanguage();return}
 if(d==='motion'){document.body.classList.toggle('still');syncMotion();return}
 if(d==='reading'){applySetting('large-print',!document.body.classList.contains('large-print'));return}
 if(d==='reset-access'){for(const [key] of options)applySetting(key,false);return}
 if(d==='home'||d==='detail'){
  if(modal.open)modal.close();
  if((allowanceRoute()>=0)===(d==='detail'))window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});
  else location.hash=d
 }else show(d)
});
modal.onclick=e=>{if(e.target===modal)modal.close()};
modal.addEventListener('close',()=>{guideSelected=[];guidePerson=0;panel.textContent='';const f=$('#query');if(document.activeElement===f)f.blur()});
window.addEventListener('hashchange',()=>{if(location.hash!=='#main')route()});
for(const [key] of options)if(readPreference(key)==='1')document.body.classList.add(key);
route(false);
