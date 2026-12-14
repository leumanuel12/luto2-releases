// "… Read More" for text cut to a few lines, and the popup that shows a whole
// block (a feature card or a version). Without JavaScript nothing is cut.

const dialog = document.getElementById('detail-dialog');
const body = dialog.querySelector('.detail-body');
const steps = dialog.querySelector('.detail-steps');
const count = dialog.querySelector('.detail-count');

// A set of blocks the popup can step through with its arrows (the feature
// cards): how many there are, and how to fill the popup with block `index`.
let series = null;
let position = 0;

function render(fill) {
  body.replaceChildren();
  fill(body);
}

// Opens the popup after `fill` has put the block's content in it. The content
// must include a heading with id="detail-title", which names the dialog.
export function openDetail(fill) {
  series = null;
  steps.hidden = true;
  dialog.classList.remove('is-series');
  render(fill);
  dialog.showModal();
}

// Opens block `index` of a series, with previous and next arrows that wrap
// around at either end. `series` is { length, fill(index, box) }.
export function openSeries(list, index) {
  series = list;
  steps.hidden = list.length < 2;
  dialog.classList.toggle('is-series', list.length > 1);
  show(index);
  dialog.showModal();
}

function show(index) {
  position = index;
  render((box) => {
    series.fill(index, box);
  });
  count.textContent = `${index + 1} of ${series.length}`;
}

function step(direction) {
  if (!series || series.length < 2) {
    return;
  }
  show((position + direction + series.length) % series.length);
}

steps.querySelector('.detail-prev').addEventListener('click', () => {
  step(-1);
});
steps.querySelector('.detail-next').addEventListener('click', () => {
  step(1);
});

// The left and right arrow keys step too, unless focus is in text the
// visitor might be selecting with them.
dialog.addEventListener('keydown', (event) => {
  if (!series || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    return;
  }
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  }
});

// A sideways swipe on a touch screen steps as well; mostly vertical moves
// (scrolling long text) do not.
let swipeStart = null;
dialog.addEventListener('pointerdown', (event) => {
  swipeStart = series && event.pointerType === 'touch' ? { x: event.clientX, y: event.clientY } : null;
});
dialog.addEventListener('pointerup', (event) => {
  if (!swipeStart) {
    return;
  }
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    step(dx < 0 ? 1 : -1);
  }
});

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
  // Only the backdrop counts: the arrows sit outside the box but inside the
  // dialog, and a press on them targets the arrow, not the dialog.
  dialog.addEventListener('pointerdown', (event) => {
    pressedOutside = event.target === dialog && outside(event);
  });
  dialog.addEventListener('pointerup', (event) => {
    if (pressedOutside && outside(event)) {
      dialog.close();
    }
  });
}

// Cuts `text` to the lines set in CSS (.clamp) and shows `tag` ("… Read More")
// over the end of the last line, only while the text is actually cut. The
// check repeats whenever the text's box changes size (a window resize).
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
