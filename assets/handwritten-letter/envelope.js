(() => {
  const letter = document.getElementById('rain-letter');
  const button = letter.querySelector('.letter-envelope');
  const label = button.querySelector('.envelope-action');
  const sheet = document.getElementById('rain-letter-sheet');
  function setOpen(open) {
    letter.dataset.open = String(open);
    button.setAttribute('aria-expanded', String(open));
    sheet.inert = !open;
    sheet.setAttribute('aria-hidden', String(!open));
    label.textContent = open ? '收起信纸' : '轻启信封';
  }
  setOpen(false);
  button.hidden = false;
  button.addEventListener('click', () => setOpen(letter.dataset.open !== 'true'));
})();
