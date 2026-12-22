// Records use the same Bangla / English names in both search boxes.
const bilingual=(bn,en)=>inEnglish()?en:bn;
const tidy=s=>norm(s).replace(/[’‘'’]/g,"").replace(/[-–_/]+/g," ").replace(/\s+/g," ").trim();
const indexDirectory=()=>services.map((row,order)=>{
 const [,name,desc,,,,tags]=row;
 const titles=[name,english[name]].map(tidy);
 return {row,order,titles,words:tidy([...titles,desc,english[desc],tags].join(' '))};
});
let catalogue,lookUpPlace;
function matching(term,category=-1){
 catalogue??=indexDirectory();
 const query=tidy(term),parts=query.split(' ');
 const score=({titles})=>titles.includes(query)?0:titles.some(title=>title.includes(query))?1:2;
 const matches=catalogue.filter(({row,words})=>(category===-1||row[4]===category)&&parts.every(word=>words.includes(word)))
   .sort((a,b)=>score(a)-score(b)||a.order-b.order).map(x=>x.row)
 // Keep exact matches first and use common phrases when a catalogue title is missing.
 const compact=query.replace(/\s/g,'');
 const age=/বযস্ক|বৃদ্ধ|প্রবীণ|oldage|elderly|senior/.test(compact);
 const tracking=/ট্র্যাক|স্ট্যাটাস|আবেদনেরঅবস্থা|track|status/.test(compact);
 const medical=/চিকিৎসা|হাসপাতাল|treatment|medicalcost|hospitalbill/.test(compact);
 const family=/মাযের|মারজন্য|বাবার|mother|father|parents/.test(compact);
 const add=(...names)=>{
  for(const name of names){
   const row=serviceByName(name);
   if(row&&(category===-1||row[4]===category)&&!matches.includes(row))matches.push(row);
  }
 };
 if(tracking&&!matches.length)add('ভাতার আবেদনের অবস্থা');
 else if(!matches.length&&medical)add('চিকিৎসা সহায়তা','চিকিৎসা সহায়তার আবেদন ফরম');
 else if(!matches.length&&age)add('বয়স্ক ভাতা');
 else if(!matches.length&&family)add('বয়স্ক ভাতা','প্রতিবন্ধী ভাতা','চিকিৎসা সহায়তা');
 if(age&&!tracking&&/আবেদন|appl/.test(query))add('ভাতার অনলাইন আবেদন');
 return matches
}
const directoryLabel=()=>bilingual('সেবা ও তথ্য','Services and information');
const searchPrompt=()=>bilingual('সেবা, ফরম বা এলাকা খুঁজুন','Services, forms or places');
function officeSuggestion(value){
 const q=norm(value).replace(/[’‘]/g,"'");
 if(['office','offices','কার্যালয়','অফিস','যোগাযোগ'].map(norm).includes(q))return 'office';
 if(q.length<3)return '';
 lookUpPlace??=officeSearch();
 const name=q.replace(/(?:\s+(?:office|district|upazila|জেলা|অফিস|উপজেলা))$/,'');
 return name && lookUpPlace(name,-1).length?'office-match':''
}
function choices(term,category=-1,quick=false){
 const rows=matching(term,category);
 const place=category===-1&&term.trim()?officeSuggestion(term):'';
 let html=(quick&&!term.trim()?rows.slice(0,4):rows).map(serviceLink).join('');
 if(place)html=action(place,emblem('map','action')+'<span>'+bilingual('এলাকার কার্যালয় ও ফোন নম্বর','Local offices and phone numbers')+'</span>'+ico('right',19),'choice')+html;
 if(!html) return '<div class="empty">'+bilingual('কিছু পাওয়া যায়নি। অন্য বানান দিয়ে খুঁজুন।','No matches. Try another spelling.')+
  (quick?jump('services',t('সব সেবা')):jump('clear-directory',bilingual('সব দেখুন','Show all')))+
  jump('https://dss.gov.bd/views/search?search='+encodeURIComponent(term.trim()),bilingual('অধিদপ্তরের সাইটে খুঁজুন','Search the DSS website'),'go')+'</div>';
 return html
}
function directory(){
 const categories=[bilingual('সব','All'),...groups.map(t)];
 return `<div class="directory-search">${ico('search',22)}<input type="search" aria-label="${searchPrompt()}" placeholder="${searchPrompt()}" autocomplete="off"></div>
 <div class="categories" role="group" aria-label="${bilingual('বিষয় বাছাই','Choose category')}">${categories.map((name,i)=>`<button type="button" data-group="${i-1}" aria-pressed="false">${name}</button>`).join('')}</div>
 <select class="category-picker" aria-label="${bilingual('বিষয় বাছাই','Choose category')}">${categories.map((name,i)=>`<option value="${i-1}">${i===0?bilingual('সব বিষয়','All categories'):name}</option>`).join('')}</select>
 <div class="spread directory-head"><span role="status"></span>${jump('office',t('কার্যালয় খুঁজুন'))}</div>
 <div class="directory-results"></div>`
}
function setupDirectory(category){
 const input=$('.directory-search input'),picker=$('.category-picker'),results=$('.directory-results'),chips=$('.categories');
 function display(){
  for(const button of chips.children)button.setAttribute('aria-pressed',String(+button.dataset.group===category));
  picker.value=String(category);
  results.innerHTML=choices(input.value,category);
  const count=results.querySelectorAll('.choice').length;
  $('.directory-head span').textContent=bilingual(num(count)+'টি ফলাফল',count+(count===1?' result':' results'));
  results.scrollTop=0;
 }
 input.oninput=display;
 picker.onchange=()=>{category=Number(picker.value);display()};
 chips.onclick=e=>{if(e.target.dataset.group!==undefined){category=+e.target.dataset.group;display()}};
 results.onclick=e=>{if(e.target.closest('[data-do="clear-directory"]')){category=-1;input.value='';display();input.focus()}};
 input.onkeydown=e=>{if(['Enter','ArrowDown'].includes(e.key)){e.preventDefault();results.querySelector('.choice,.jump')?.focus()}};
 display()
}
function shortcuts(){
 const links=[['doc','forms',bilingual('ফরম ও আবেদন','Application forms')],['shield',u.charter,bilingual('সেবা প্রতিশ্রুতি','Citizen’s Charter')],['book',u.rti,bilingual('তথ্য অধিকার','Right to Information')],['list','resources',bilingual('দাপ্তরিক তথ্য','DSS resources')]];
 return '<div class="shortcuts">'+links.map(([k,d,s])=>action(d,ico(k,21)+'<span>'+s+'</span>'+ico(d.startsWith('https:')?'go':'right',16),'resource')).join('')+'</div>'
}
const options=[
 ['simple-view','সহজপাঠ ও স্থির দৃশ্য','Simple reading view'],
 ['large-print','বড় অক্ষর','Larger text'],
 ['contrast','বেশি বৈপরীত্য','Higher contrast'],
 ['mark-links','লিংক চিহ্নিত করুন','Highlight links'],
 ['spacious','লাইনের দূরত্ব বাড়ান','Wider line spacing']
];
function accessibility(){
 return `<div class="access-list">${options.map(([key,bn,en])=>`<button type="button" role="switch" data-setting="${key}" aria-checked="${document.body.classList.contains(key)}">${bilingual(bn,en)}<i aria-hidden="true"></i></button>`).join('')}</div>
 <p class="reader-sample">${bilingual('নমুনা লেখা','Sample text')}<b>${t('বয়স্ক ভাতা')}</b>${t('স্বল্প আয়ের প্রবীণ নাগরিকদের জন্য মাসিক আর্থিক সহায়তা।')}</p>
 <div class="spread reader-actions">${jump('reset-access',bilingual('আগের অবস্থায় ফিরুন','Reset settings'))}${btn('close',bilingual('সম্পন্ন','Done'))}</div>`
}
function applySetting(key,on){
 document.body.classList.toggle(key,on);
 if(key==='simple-view')document.dispatchEvent(new Event('reading-view'));
 savePreference(key,on?'1':'0');
 document.querySelector('[data-setting="'+key+'"]')?.setAttribute('aria-checked',String(on));
 if($('.reading'))syncReading();
}
function accessAction(){
 return action('access',ico('access',22),'access-open',bilingual('সহজপাঠ ও প্রবেশগম্যতা','Reading and accessibility'))
}
function answersPanel(){
 const answers=[
  [bilingual('কারা অগ্রাধিকার পান?','Who gets priority?'),bilingual('বেশি বয়স, কর্মক্ষমতা হারানো, ভূমিহীনতা এবং আর্থিক ও সামাজিক অসহায়ত্ব বাছাইয়ে বিবেচিত হয়।','The committee considers advanced age, inability to work, landlessness, financial hardship and social circumstances.')],
  [bilingual('ভাতার টাকা কীভাবে পাব?','How is the allowance paid?'),bilingual('নির্বাচিত হলে নিজের পছন্দ অনুযায়ী মোবাইল আর্থিক সেবা, এজেন্ট ব্যাংকিং বা ব্যাংক শাখার মাধ্যমে ভাতা পেতে পারেন।','Selected recipients can choose mobile financial services, agent banking or a bank branch.')],
  [bilingual('অনলাইন আবেদন বন্ধ থাকলে?','What if applications are closed?'),bilingual('পরবর্তী সময়সীমা জানতে সরকারি পোর্টাল দেখুন অথবা স্থানীয় সমাজসেবা কার্যালয়ে যোগাযোগ করুন।','Check the official portal for the next application period or contact your local social services office.')]
 ];
 return `<aside class="faq"><h2>${ico('help',24)}${bilingual('সাধারণ প্রশ্ন','Common questions')}</h2>${answers.map(([q,a],i)=>`<details${i===0?' open':''}><summary>${q}${ico('down',19)}</summary><p>${a}</p></details>`).join('')}</aside>`
}
