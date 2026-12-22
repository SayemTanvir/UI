// Illustrate one district search and a partially completed checklist in the exports only.
() => {
  for (const proof of document.querySelectorAll('.proof')) {
    const first=proof.querySelector('input');
    first.checked=true;
    first.dispatchEvent(new Event('change',{bubbles:true}));
    // Board clones do not inherit listeners.
    proof.querySelector('output').textContent=num(1)+' / '+num(proof.querySelectorAll('input').length);
  }
  for (const section of document.querySelectorAll('.inline-finder')) {
    const input = section.querySelector('.area-input input');
    if (!input.oninput) initFinder(section); // The presentation board clones the homepage.
    input.value = 'ভাঙ্গা';
    input.dispatchEvent(new Event('input'));
    if (section.querySelector('.map-tag').textContent !== 'ফরিদপুর') {
      throw new Error('Expected the Bhanga office in Faridpur');
    }
    section.querySelector('.map-marker').getAnimations().forEach(a => a.finish());
  }
}
