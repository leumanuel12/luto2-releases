// Feature cards: each card's text is cut to a few lines with "… Read More",
// and a click anywhere on the card (or Enter on its title) opens the whole
// card in a popup, whether or not its text was cut.

import { clamp, openDetail, readMoreLabel } from './readmore.js';

for (const card of document.querySelectorAll('.feature')) {
  const heading = card.querySelector('h3');
  const text = card.querySelector('p');
  const icon = card.querySelector('.feature-icon');

  // The title becomes the card's button; its ::after covers the whole card.
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'feature-open';
  open.setAttribute('aria-haspopup', 'dialog');
  open.textContent = heading.textContent;
  heading.replaceChildren(open);

  // The label is decoration: screen readers already get the whole text.
  const label = readMoreLabel();
  label.setAttribute('aria-hidden', 'true');
  clamp(text, label);

  open.addEventListener('click', () => {
    openDetail((box) => {
      const art = icon.cloneNode(true);
      const title = document.createElement('h1');
      title.id = 'detail-title';
      title.textContent = open.textContent;
      const full = document.createElement('p');
      full.textContent = text.textContent;
      box.append(art, title, full);
    });
  });
}
