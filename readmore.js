// "… Read More" for text cut to a few lines, and the popup that shows a whole
// block (a feature card or a version). Without JavaScript nothing is cut.

const dialog = document.getElementById('detail-dialog');
const body = dialog.querySelector('.detail-body');

// Opens the popup after `fill` has put the block's content in it. The content
// must include a heading with id="detail-title", which names the dialog.
export function openDetail(fill) {
  body.replaceChildren();
  fill(body);
  dialog.showModal();
}

// Clicking outside closes the popup. closedby="any" does that natively; this
// covers browsers without it (Safari). The press and the release must both be
// outside, so a text selection that ends on the backdrop doesn't close it.
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (event) => {
    const box = dialog.getBoundingClientRect();
    return (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    );
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (event) => {
    pressedOutside = outside(event);
  });
  dialog.addEventListener('pointerup', (event) => {
    if (pressedOutside && outside(event)) {
      dialog.close();
    }
  });
}

// Cuts `text` to the lines set in CSS (.clamp) and shows `tag` ("… Read More")
// over the end of the last line, only while the text is actually cut. The
// check repeats whenever the text's box changes size: a window resize, or a
// closed version opening.
export function clamp(text, tag) {
  const wrap = document.createElement('div');
  wrap.className = 'clamp-wrap';
  text.replaceWith(wrap);
  wrap.append(text, tag);
  text.classList.add('clamp');
  const check = () => {
    wrap.classList.toggle('is-clamped', text.scrollHeight > text.clientHeight + 1);
  };
  new ResizeObserver(check).observe(text);
  check();
}

// The visible "… Read More" label.
export function readMoreLabel() {
  const label = document.createElement('span');
  label.className = 'read-more-label';
  label.textContent = '… Read More';
  return label;
}
