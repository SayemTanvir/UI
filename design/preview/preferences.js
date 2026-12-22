'use strict';
// Set preferences before first paint. The local preview also works with storage disabled.
const root=document.documentElement;
function readPreference(name){
 try{return localStorage.getItem('dss.'+name)}catch{return null}
}
function savePreference(name,value){
 try{localStorage.setItem('dss.'+name,value)}catch{}
}
root.lang=readPreference('language')==='en'?'en':'bn';
const inEnglish=()=>root.lang==='en';
const t=text=>inEnglish()?(english[text]??text):text;
const isDark=()=>root.dataset.theme==='dark';
function applyTheme(dark){
 root.dataset.theme=dark?'dark':'light';
 document.querySelector('meta[name="theme-color"]').content=dark?'#091b1a':'#004d40';
}
applyTheme(readPreference('theme')==='dark');

function syncTheme(){
 const toggle=document.querySelector('[data-do="theme"]');
 toggle.setAttribute('aria-pressed',String(isDark()));
 toggle.setAttribute('aria-label',t('ডার্ক মোড'));
 toggle.title=t(isDark()?'লাইট মোড':'ডার্ক মোড');
}
function preferenceControls(){
 const label=inEnglish()?'বাংলা':'English';
 return `<div class="preferences">
 <button type="button" data-do="theme" class="theme-switch" title="${t(isDark()?'লাইট মোড':'ডার্ক মোড')}" aria-label="${t('ডার্ক মোড')}" aria-pressed="${isDark()}">
 <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
 <path class="moon" d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>
 <g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.4 1.4m12.8 12.8 1.4 1.4M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></g>
 </svg></button>
 <button type="button" class="language-switch" data-do="language" lang="${inEnglish()?'bn':'en'}" aria-label="${label}">${ico('globe',16)}<span>${label}</span></button>
 </div>`;
}
function toggleTheme(){
 applyTheme(!isDark());
 savePreference('theme',root.dataset.theme);
 syncTheme();
}
function toggleLanguage(){
 const prepared=[...document.querySelectorAll('.proof input')].map(el=>el.checked);
 const photo=Number(document.querySelector('.event-thumbs [aria-pressed=true]')?.dataset.photo||0);
 const query=document.querySelector('#query')?.value||'';
 const finderState=document.querySelector('.inline-finder')?.getSelection();
 root.lang=inEnglish()?'bn':'en';
 savePreference('language',root.lang);
 renderPage({photo,query,finderState});
 if(prepared.length){
  document.querySelectorAll('.proof input').forEach((el,i)=>el.checked=prepared[i]);
  document.querySelector('.proof').dispatchEvent(new Event('change'));
 }
 document.querySelector('[data-do="language"]').focus({preventScroll:true});
}
