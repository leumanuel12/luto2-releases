// Screenshot lightbox: click or press Enter on any phone screenshot to see it
// larger, still inside its phone frame. Escape, the close button or a click
// outside the phone closes it, and focus goes back to the screenshot.

const dialog = document.getElementById('lightbox');
const large = dialog.querySelector('img');
const closeButton = dialog.querySelector('.lightbox-close');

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

let opener = null;

function open(img) {
  opener = img;
  large.src = img.currentSrc || img.src;
  large.alt = describe(img);
  dialog.showModal();
}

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
  if (event.target === dialog) {
    dialog.close();
  }
});

dialog.addEventListener('close', () => {
  opener?.focus({ preventScroll: true });
  opener = null;
});
