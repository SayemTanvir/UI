// The guide suggests directory entries. It never collects identity or contact details.
const guideTitle=()=>bilingual('আমার জন্য কোন সেবা?','Find my services');
const trackLabel=()=>bilingual('আবেদন ট্র্যাক করুন','Track application');
const guideProfiles=[
 ['elder','প্রবীণ ব্যক্তি','Older person',['age','health','residence']],
 ['disability','প্রতিবন্ধী ব্যক্তি','Person with a disability',['disability','study','identity','vocational','health']],
 ['family','শিশু বা কিশোর','Child or teenager',['care','protection','study','health']],
 ['women','সহায়তাপ্রার্থী নারী','Woman seeking support',['widow','health','skills','shelter']],
 ['hand','অন্যান্য','Someone else',['income','health','skills','shelter']]
];
// Use the directory's service names, so reordering the directory cannot change a recommendation.
const guideNeeds={
 age:['wallet','মাসিক ভাতা','Monthly allowance',['বয়স্ক ভাতা']],
 health:['health','চিকিৎসার খরচ','Treatment costs',['চিকিৎসা সহায়তা','হাসপাতাল সমাজসেবা']],
 residence:['office','প্রবীণ নিবাস','Residential care',['শান্তি নিবাস']],
 disability:['wallet','মাসিক ভাতা','Monthly allowance',['প্রতিবন্ধী ভাতা']],
 study:['school','প্রতিবন্ধী শিক্ষার্থীর পড়াশোনা','Education for a student with a disability',['শিক্ষা উপবৃত্তি','জাতীয় বিশেষ শিক্ষা কেন্দ্র']],
 identity:['doc','প্রতিবন্ধিতা নিবন্ধন','Disability registration',['প্রতিবন্ধিতা শনাক্তকরণ','প্রতিবন্ধিতা নিবন্ধনের আবেদন']],
 vocational:['book','কাজের প্রশিক্ষণ','Job training',['প্রতিবন্ধী ব্যক্তিদের প্রশিক্ষণ','শারীরিক প্রতিবন্ধী ব্যক্তিদের বৃত্তিমূলক প্রশিক্ষণ']],
 care:['family','দিনের বেলায় শিশুর যত্ন','Day care',['দিবাকালীন শিশুযত্ন কেন্দ্র']],
 protection:['shield','শিশুর সুরক্ষা','Child protection',['শিশু সুরক্ষা ও হেল্পলাইন ১০৯৮','সমন্বিত শিশু পুনর্বাসন কেন্দ্র']],
 widow:['wallet','বিধবা বা স্বামী নিগৃহীতা ভাতা','Widow or spousal hardship allowance',['বিধবা ও স্বামী নিগৃহীতা ভাতা']],
 skills:['book','দক্ষতা ও প্রশিক্ষণ','Skills and training',['দক্ষতা উন্নয়ন প্রশিক্ষণ','কারিগরি প্রশিক্ষণ কেন্দ্র']],
 shelter:['office','নিরাপদ আশ্রয়','Shelter',['সেফহোম ও সরকারি আশ্রয়কেন্দ্র']],
 income:['wallet','আয় ও জীবিকা','Livelihood support',['পল্লী সমাজসেবা','শহর সমাজসেবা কার্যক্রম']]
};
const serviceByName=name=>services.find(row=>row[1]===name);
const guideBack=(step,label)=>action(step,ico('arrowleft',18)+label,'jump');
let guidePerson=0,guideSelected=[];
function guideContent(stage){
 const start=stage==='guide';
 if(start)guideSelected=[];
 if(stage.startsWith('guide-person-')){
  guidePerson=Number(stage.split('-')[2]);
  guideSelected=[];
 }
 const [symbol,bn,en,needs]=guideProfiles[guidePerson];
 const profile=bilingual(bn,en);
 const progress=i=>'<div class="guide-progress"><span>'+t('ধাপ')+' '+num(i)+' / '+num(2)+'</span><i></i><i class="'+(i===1?'empty-step':'')+'"></i></div>';
 if(start){
  const options=guideProfiles.map(([icon,b,e],i)=>action('guide-person-'+i,emblem(icon,'action')+'<span>'+bilingual(b,e)+'</span>'+ico('chevron',18),'choice')).join('');
  return progress(1)+'<h3>'+bilingual('কার জন্য সেবা খুঁজছেন?','Who needs support?')+'</h3><p>'+
   bilingual('নিজের বা যাঁকে সাহায্য করছেন তাঁর জন্য একটি বেছে নিন।','Choose one option for yourself or the person you’re helping.')+'</p>'+
   '<div class="person-options">'+options+'</div><small>'+ico('shield',18)+bilingual('নাম বা পরিচয়পত্র লাগবে না। উত্তর সংরক্ষণ করা হয় না।','No ID or name needed. Answers are not saved.')+'</small>';
 }
 if(stage!=='guide-results'){
  const options=needs.map(key=>{
   const [icon,b,e]=guideNeeds[key];
   return '<label>'+ico(icon,23)+'<span>'+bilingual(b,e)+'</span><input type="checkbox" value="'+key+'"'+(guideSelected.includes(key)?' checked':'')+'></label>'
  }).join('');
  return progress(2)+'<h3>'+bilingual('কী ধরনের সহায়তা দরকার?','What support is needed?')+'</h3><p>'+profile+' · '+
   bilingual('এক বা একাধিক বেছে নিন।','Select one or more.')+'</p><div class="need-options">'+options+'</div>'+
   '<div class="guide-controls">'+guideBack('guide',t('ফিরে যান'))+btn('guide-results',bilingual('সেবা দেখুন','Show services'),'','','right')+'</div>';
 }
 const matches=guideSelected.map(key=>{
  const [,b,e,names]=guideNeeds[key];
  return '<section class="match-group"><h4>'+bilingual(b,e)+'</h4>'+names.map(name=>serviceLink(serviceByName(name))).join('')+'</section>';
 }).join('');
 return '<h3>'+bilingual('সম্ভাব্য সেবা','Suggested services')+'</h3><p>'+profile+' · '+
  bilingual('বিস্তারিত ও শর্ত জানতে একটি সেবা খুলুন।','Open a service to check its requirements.')+'</p>'+matches+
  '<div class="guide-controls">'+guideBack('guide-edit',bilingual('পছন্দ বদলান','Edit choices'))+jump('office',t('কার্যালয় খুঁজুন'),'map')+'</div>'+
  action('guide',bilingual('শুরু থেকে দেখুন','Start over'),'again');
}
function setupGuide(){
 const choices=$('.need-options');
 if(!choices)return;
 function sync(){
  guideSelected=Array.from(choices.querySelectorAll('input:checked'),input=>input.value);
  $('.guide-controls .btn').disabled=!guideSelected.length;
 }
 choices.onchange=sync;
 sync();
}
function quickNavigation(){
 const links=[
  ['যোগ্যতা','Eligibility','.information article h2'],
  ['নথি','Documents','.proof h2'],
  ['আবেদন','Apply','.procedure h2'],
  ['সাহায্য','Help','.office h3']
 ];
 return '<nav class="page-guide wrap" aria-label="'+bilingual('এই পাতায়','On this page')+'">'+links.map(([bn,en,target])=>
  '<button type="button" data-destination="'+target+'">'+bilingual(bn,en)+'</button>').join('')+'</nav>'
}
function prepareList(){
 const rows=[
  [bilingual('বয়সের প্রমাণ','Proof of age'),bilingual('জাতীয় পরিচয়পত্র, জন্মনিবন্ধন সনদ বা এসএসসি/সমমানের সনদ থেকে যেকোনো একটি।','Any one of a national ID, birth certificate or SSC or equivalent certificate.')],
  [bilingual('পরিচিতি নম্বর','Identification number'),bilingual('জাতীয় পরিচয়পত্র বা জন্মনিবন্ধন নম্বর।','National ID number or birth registration number.')],
  [bilingual('যোগাযোগের তথ্য','Contact information'),bilingual('বর্তমান ঠিকানা ও যোগাযোগের ফোন নম্বর।','Current address and a contact phone number.')]
 ];
 return '<section class="proof"><div class="spread"><h2>'+bilingual('আবেদনের প্রস্তুতি','Prepare to apply')+'</h2><output aria-live="polite"></output></div><p class="proof-intro">'+
  bilingual('যা প্রস্তুত আছে তাতে টিক দিন। এখানে কোনো নম্বর লিখতে হবে না।','Tick each item you have ready. No numbers are entered here.')+'</p>'+
  rows.map(([title,desc])=>'<label><input type="checkbox"><span><b>'+title+'</b>'+desc+'</span></label>').join('')+'</section>'
}
function setupDetail(){
 $('.page-guide').onclick=e=>{
  const destination=e.target.dataset.destination;
  if(!destination)return;
  const el=$(destination);el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start'})
 };
 const progress=$('.proof output');
 const items=[...document.querySelectorAll('.proof input')];
 function update(){
  const done=items.filter(i=>i.checked).length;
  progress.textContent=num(done)+' / '+num(items.length);
  progress.setAttribute('aria-label',bilingual('প্রস্তুত আছে','Items ready'));
 }
 $('.proof').onchange=update;
 update()
}
function reviewAnswer(step){
 const answers=[
  ['আবেদনকারীর বয়স মিলিয়ে নিন','Review the applicant’s age',t(prompts[0][1])+' '+bilingual('জাতীয় পরিচয়পত্র, জন্মনিবন্ধন বা এসএসসি/সমমানের সনদে জন্মতারিখ দেখুন।','Check the birth date on a national ID, birth certificate or SSC or equivalent certificate.')],
  ['বার্ষিক আয় মিলিয়ে নিন','Review annual income',bilingual('আবেদনকারীর নিজের বার্ষিক গড় আয় ৪৫,০০০ টাকা বা কম হতে হবে। সারা বছরের আয় মিলিয়ে নিন।','Average annual income must be Tk 45,000 or less. Check the applicant’s own income for the whole year.')],
  ['স্থায়ী ঠিকানা মিলিয়ে নিন','Review permanent residence',bilingual('আবেদনকারীকে বাংলাদেশের নাগরিক এবং যেখান থেকে আবেদন করবেন সেই এলাকার স্থায়ী বাসিন্দা হতে হবে।','The applicant must be a Bangladeshi citizen and a permanent resident of the area they apply from.')],
  ['পরিচয়পত্রের তথ্য মিলিয়ে নিন','Review identity documents',bilingual('জাতীয় পরিচয়পত্র বা জন্মনিবন্ধন নম্বরের যেকোনো একটি লাগবে। এই যাচাইয়ে কোনো নম্বর লিখতে হবে না।','A national ID or birth registration number is required. This check does not ask for either number.')],
  ['অন্য ভাতা বা অনুদান যাচাই করুন','Review other regular benefits',t(prompts[4][1])+' '+bilingual('সহায়তার ধরন নিয়ে সন্দেহ থাকলে স্থানীয় অফিসে কথা বলুন।','Contact the local office if the type of support is unclear.')]
 ];
 const [bn,en,detail]=answers[step-1];
 return '<div class="outcome">'+emblem('info','amber')+'<h3>'+bilingual(bn,en)+'</h3><p>'+detail+'</p><small>'+
  bilingual('এটি প্রাথমিক যাচাই। চূড়ান্ত সিদ্ধান্ত নেবে স্থানীয় বাছাই কমিটি।','This is only a guide. The local selection committee makes the final decision.')+'</small>'+
  btn('q'+step,bilingual('এই প্রশ্নে ফিরে যান','Return to this question'),'','arrowleft')+jump('office',t('কার্যালয় খুঁজুন'),'map')+'</div>'
}
