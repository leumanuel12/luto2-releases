// Screenshot lightbox: click or press Enter on any phone screenshot to see it
// larger, still inside its phone frame. Escape, the close button or a click
// outside the phone closes it, and focus goes back to the screenshot.
// While it is open, the previous and next buttons, the left and right arrow
// keys, and a sideways swipe step through the screenshots in the gallery's
// order, wrapping at either end.

const dialog = document.getElementById('lightbox');
const large = dialog.querySelector('img');
const closeButton = dialog.querySelector('.lightbox-close');
const prevStep = dialog.querySelector('.lightbox-prev');
const nextStep = dialog.querySelector('.lightbox-next');
const title = dialog.querySelector('.lightbox-title');
const count = dialog.querySelector('.lightbox-count');

// Hero shots are decorative (empty alt); borrow the description of the same
// screenshot from elsewhere on the page.
const altBySrc = new Map();
const shots = [...document.querySelectorAll('main .phone img')];
for (const img of shots) {
  if (img.alt) {
    altBySrc.set(img.getAttribute('src'), img.alt);
  }
}

function describe(img) {
  return img.alt || altBySrc.get(img.getAttribute('src')) || 'App screenshot';
}

// Every screenshot on the page also appears in the gallery, so its order is
// the browsing order for the arrow keys.
const sequence = [...document.querySelectorAll('#gallery .phone img')];

let opener = null;
let position = -1;

function show(img) {
  large.src = img.currentSrc || img.src;
  position = sequence.findIndex((item) => item.getAttribute('src') === img.getAttribute('src'));
  large.alt = describe(img);
  // The caption under the phone repeats the gallery's title for this shot.
  const match = sequence[position];
  title.textContent = match?.closest('li')?.querySelector('span')?.textContent ?? '';
  count.textContent = position >= 0 ? position + 1 + ' of ' + sequence.length : '';
}

function open(img) {
  opener = img;
  show(img);
  dialog.showModal();
  // Focus the dialog itself rather than its first button, so no button shows
  // a focus ring until the visitor tabs to it.
  dialog.focus();
}

function step(direction) {
  if (position < 0 || sequence.length < 2) {
    return;
  }
  const next = sequence[(position + direction + sequence.length) % sequence.length];
  show(next);
  // Closing from the gallery returns focus to the screenshot last shown,
  // which also scrolls the strip to it.
  if (opener?.closest('#gallery')) {
    opener = next;
  }
}

prevStep.addEventListener('click', () => {
  step(-1);
});
nextStep.addEventListener('click', () => {
  step(1);
});

// A sideways swipe on a touch screen steps too; mostly vertical moves do not.
let swipeStart = null;
let swiped = false;
dialog.addEventListener('pointerdown', (event) => {
  swipeStart = event.pointerType === 'touch' ? { x: event.clientX, y: event.clientY } : null;
});
dialog.addEventListener('pointerup', (event) => {
  if (!swipeStart) {
    return;
  }
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    // The click that follows a swipe must not close the lightbox.
    swiped = true;
    step(dx < 0 ? 1 : -1);
  }
});

// Listen on the whole document: a click on the enlarged image can leave focus
// outside the dialog, and the arrows should still work while it is open.
document.addEventListener('keydown', (event) => {
  if (!dialog.open || event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  }
});

for (const img of shots) {
  img.tabIndex = 0;
  img.setAttribute('role', 'button');
  img.setAttribute('aria-haspopup', 'dialog');
  img.setAttribute('aria-label', 'Enlarge screenshot: ' + describe(img));
  img.addEventListener('click', () => {
    open(img);
  });
  img.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      open(img);
    }
  });
}

closeButton.addEventListener('click', () => {
  dialog.close();
});

// A click on the backdrop lands on the dialog itself, not on its contents.
dialog.addEventListener('click', (event) => {
  if (swiped) {
    swiped = false;
    return;
  }
  if (event.target === dialog) {
    dialog.close();
  }
});

dialog.addEventListener('close', () => {
  const target = opener;
  const inGallery = target?.closest('#gallery');
  opener = null;
  position = -1;
  // After Escape the browser refocuses the original opener once this handler
  // ends, so focus the screenshot last shown on the next frame instead.
  requestAnimationFrame(() => {
    target?.focus({ preventScroll: !inGallery });
  });
});
