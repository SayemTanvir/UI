// Show how one upazila search relates to its district in the static designs.
() => {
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
