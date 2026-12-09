// Screenshot strip: arrow buttons, mouse drag-to-scroll, and arrow states.
// Touch screens keep their native swipe; keyboards can scroll the focused strip.

const gallery = document.getElementById('gallery');
const prevButton = document.getElementById('gallery-prev');
const nextButton = document.getElementById('gallery-next');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// How far one arrow press moves: about two screenshots.
function stepSize() {
  const item = gallery.querySelector('li');
  const gap = parseFloat(getComputedStyle(gallery).columnGap) || 0;
  return item ? (item.offsetWidth + gap) * 2 : gallery.clientWidth * 0.8;
}

// Disables an arrow when the strip is already at that end.
function updateArrows() {
  const maxScroll = gallery.scrollWidth - gallery.clientWidth;
  prevButton.disabled = gallery.scrollLeft <= 2;
  nextButton.disabled = gallery.scrollLeft >= maxScroll - 2;
}

function scrollByStep(direction) {
  gallery.scrollBy({
    left: direction * stepSize(),
    behavior: reduceMotion.matches ? 'auto' : 'smooth',
  });
}

prevButton.addEventListener('click', () => {
  scrollByStep(-1);
});
nextButton.addEventListener('click', () => {
  scrollByStep(1);
});
gallery.addEventListener('scroll', updateArrows, { passive: true });
window.addEventListener('resize', updateArrows);

// Mouse drag: move the strip with the pointer, then let snapping settle it.
let dragStartX = 0;
let dragStartScroll = 0;
let dragging = false;
let moved = false;

gallery.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'mouse' || event.button !== 0) {
    return;
  }
  dragging = true;
  moved = false;
  dragStartX = event.clientX;
  dragStartScroll = gallery.scrollLeft;
});

gallery.addEventListener('pointermove', (event) => {
  if (!dragging) {
    return;
  }
  const distance = event.clientX - dragStartX;
  // Capture the pointer only once it is a real drag: capturing on pointerdown
  // would send every click to the strip instead of the screenshot (lightbox).
  if (!moved && Math.abs(distance) > 4) {
    moved = true;
    gallery.classList.add('is-dragging');
    gallery.setPointerCapture(event.pointerId);
  }
  gallery.scrollLeft = dragStartScroll - distance;
});

function endDrag(event) {
  if (!dragging) {
    return;
  }
  dragging = false;
  gallery.classList.remove('is-dragging');
  if (gallery.hasPointerCapture(event.pointerId)) {
    gallery.releasePointerCapture(event.pointerId);
  }
}

gallery.addEventListener('pointerup', endDrag);
gallery.addEventListener('pointercancel', endDrag);

// A drag should not count as a click on whatever is under the pointer.
gallery.addEventListener(
  'click',
  (event) => {
    if (moved) {
      event.preventDefault();
      event.stopPropagation();
      moved = false;
    }
  },
  true,
);

updateArrows();
