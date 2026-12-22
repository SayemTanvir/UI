// Repeated diamonds and eight-petal flowers inspired by stitched textiles.
function stitchedFlower(){
 const petal='<path d="M0-8 -6-18 0-33 6-18Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M0-13 -2.5-19 0-26 2.5-19Z" fill="currentColor"/><path d="M0-37 -3-42 0-47 3-42Z" fill="currentColor"/>';
 const spray='<path d="M0-28 -3-35 0-41 3-35Z" fill="currentColor"/><path d="M-5-29 0-24 5-29" stroke="currentColor" stroke-width="1.4" fill="none"/>';
 const spokes=Array.from({length:8},(_,i)=>'<g transform="rotate('+i*45+')">'+petal+'<g transform="rotate(22.5)">'+spray+'</g></g>').join('');
 return '<svg class="stitch" viewBox="-53 -53 106 106" aria-hidden="true">'+spokes+'<circle r="5" fill="currentColor"/><circle r="50" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 3"/></svg>'
}
// Bengali line ornament and the rice fields in the masthead.
function sweep(){
 return `<svg class="sweep" viewBox="0 0 260 24" aria-hidden="true"><path d="M3 18 Q109 -6 250 13 M23 19 Q160 3 218 14" fill="none" stroke="#e7a82d" stroke-width="4" stroke-linecap="round"/></svg>`
}
function mandala(){
 const petal=`<path d="M0-44 C-24-57 -24-86 0-112 C24-86 24-57 0-44Z M0-62 Q-11-75 0-98 Q11-75 0-62Z M0-117 Q-25-96 -26-79 Q-29-108 0-131 Q29-108 26-79 Q25-96 0-117Z"/><circle cy="-139" r="3" fill="currentColor"/>`;
 return `<svg class="motif" aria-hidden="true" viewBox="-148 -148 296 296" fill="none" stroke="currentColor" stroke-width="1.6">${Array.from({length:12},(_,i)=>`<g transform="rotate(${i*30})">${petal}</g>`).join('')}<circle r="39"/><circle r="32" stroke-dasharray="3 4"/><circle r="144" stroke-dasharray="2 7"/></svg>`
}
function folkSeal(){
 const petal=`<path d="M0-31 C-13-21 -10-12 0-5 C10-12 13-21 0-31Z"/><path d="M0-23 L0-11" stroke="#f9c254" stroke-width="2.2" stroke-linecap="round"/>`;
 return `<svg class="flower" viewBox="-48 -48 96 96" aria-hidden="true"><circle r="45" fill="#ffcf67" stroke="#fffdf5" stroke-width="5"/><circle r="37.2" stroke-dasharray="1.7 3.8" stroke="#955512" fill="none" stroke-width="1.7"/><g fill="#8e4c13">${Array.from({length:8},(_,i)=>`<g transform="rotate(${i*45})">${petal}</g>`).join('')}</g><circle r="7" fill="#fff5cc"/><circle r="4" fill="#8e4c13"/></svg>`
}
// Rice grows in loose, branching panicles. Each stem bends from its base.
function riceHeads(){
 const grain='<path d="M0 0 C-3.1 2.2 -2.1 7 .6 9.5 C2.8 6.5 2.7 2.3 0 0Z" fill="#efb842" stroke="#876219" stroke-width=".65"/><path d="M.2 1 Q-.8 4 .4 7.6" fill="none" stroke="#fff2b7" stroke-width=".9"/>';
 const sprays=[[5,-82,-66],[14,-85,-57],[23,-83,-44],[31,-78,-32],[38,-71,-18],[42,-63,-7],[44,-55,2]];
 const head=`<path d="M0 0Q-9-38 1-76 C9-98 47-81 44-49" stroke="#856d27" stroke-width="1.35" fill="none"/>
 <path d="M-2-27Q6-67 43-76Q16-64-2-27 M-2-16Q-5-61-32-84Q-10-74-2-16 M0 0Q-13-40-41-47Q-15-45 0 0 M-1 0Q21-39 42-37Q25-42-1 0" fill="#86a269" stroke="#396948" stroke-width=".85"/>
 <path d="M-2-18Q-8-59-27-77 M0-32Q13-63 37-73" fill="none" stroke="#e7edc0" stroke-width=".75"/>
 ${sprays.map(([x,y,a],i)=>`<g transform="translate(${x} ${y})">
 <path d="M0 0q-1 8 4 14" fill="none" stroke="#9e781c" stroke-width=".75"/>
 <g transform="rotate(${a-18})">${grain}</g>
 <g transform="translate(0 3) rotate(${a+12})">${grain}</g>
 ${i<6?`<g transform="translate(1 9) rotate(${a+24})">${grain}</g>`:''}
 ${i<4?`<g transform="translate(3 14) rotate(${a+32})">${grain}</g>`:''}</g>`).join('')}`;
 return `<svg viewBox="0 0 160 110" class="rice-heads" aria-hidden="true">
 ${['translate(110 114) rotate(16) scale(.77)','translate(55 114) rotate(-9) scale(-.76 .76)','translate(76 114) rotate(-7) scale(1.1)','translate(72 114) rotate(10) scale(.77)'].map(t=>`<g transform="${t}"><g class="stalk">${head}</g></g>`).join('')}</svg>`
}
function harvestScene(){
 const bird=`<path d="M1 3 Q11 1 18 11 Q24 2 37 1 Q23 5 18 14 Q12 6 1 3" fill="currentColor"/>`;
 return `<div class="land" aria-hidden="true">${$('#paddy').innerHTML}${riceHeads()}
 <div class="swifts">${[0,1,2,3,4].map(()=>`<svg viewBox="0 0 38 16">${bird}</svg>`).join('')}</div>
 </div>`
}
function syncMotion(){
 const b=$('.motion');if(!b)return;
 const paused=document.body.classList.contains('still');
 const s=paused?t('দৃশ্যের গতি চালু করুন'):t('দৃশ্যের গতি থামান');
 b.title=s;b.setAttribute('aria-label',s);
}
function syncReading(){
 $('.reading').setAttribute('aria-pressed',document.body.classList.contains('large-print'))
}
function leadership(){
 return `<section class="wrap leaders" aria-labelledby="leaders-heading"><div class="title spread">
 <h2 id="leaders-heading">${t('মন্ত্রণালয় ও অধিদপ্তরের নেতৃত্ব')}</h2>
 ${jump('https://msw.gov.bd/',t('সমাজকল্যাণ মন্ত্রণালয়'),'go')}</div>
 <div class="profiles">${members.map(([name,role,href],i)=>`<a class="profile" href="${href}" target="_blank" rel="noopener noreferrer">
 <img alt="${t(name)}" width="86" height="106" src="${faces[i]}">
 <span class="bio"><span class="position">${t(role)}</span><strong>${t(name)}</strong><span>${t('পরিচিতি')} ${ico('go',16)}</span></span></a>`).join('')}</div></section>`
}
