// Feature cards: each card's text is cut to a few lines with "… Read More",
// and a click anywhere on the card (or Enter on its title) opens the whole
// card in a popup, whether or not its text was cut. In the popup, arrows (and
// the arrow keys, or a swipe) step through every card in page order.

import { clamp, openSeries, readMoreLabel } from './readmore.js';

const cards = [...document.querySelectorAll('.feature')].map((card) => {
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

  return { open, text, icon };
});

// Fills the popup with card `index`: its icon, title and full text.
const series = {
  length: cards.length,
  fill(index, box) {
    const card = cards[index];
    const title = document.createElement('h1');
    title.id = 'detail-title';
    title.textContent = card.open.textContent;
    const full = document.createElement('p');
    full.textContent = card.text.textContent;
    box.append(card.icon.cloneNode(true), title, full);
  },
};

cards.forEach((card, index) => {
  card.open.addEventListener('click', () => {
    openSeries(series, index);
  });
});
