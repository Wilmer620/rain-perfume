(() => {
  // The existing music player and image viewer replace their labels at runtime.
  // Keep their English companions in sync without changing those interactions.
  const targets = [...document.querySelectorAll('.journal-audio button > span, #photo-caption')];
  if (!targets.length) return;
  fetch('../../rain-season/bilingual-dynamic.json?v=20260912')
    .then(response => { if (!response.ok) throw new Error('Translation resource unavailable'); return response.json(); })
    .then(translations => {
      const update = target => {
        if (target.querySelector('.rain-en')) return;
        const english = translations[target.textContent.trim()];
        if (!english) return;
        const subtitle = document.createElement('span');
        subtitle.className = 'rain-en';
        subtitle.lang = 'en';
        subtitle.textContent = english;
        target.append(subtitle);
      };
      targets.forEach(target => {
        update(target);
        new MutationObserver(() => update(target)).observe(target, {childList:true, characterData:true, subtree:true});
      });
    })
    .catch(() => { /* Chinese controls remain usable if the optional companion cannot load. */ });
})();
