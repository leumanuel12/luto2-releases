// The intro video popup: opens a few seconds after the page loads, large in
// the centre of the screen over a dimmed, blurred page (a modal dialog), and
// stays until the visitor closes it with × or Escape. Closing it keeps it away for the rest of the browser
// session (sessionStorage), so coming back from the Terms page doesn't show it
// again.
//
// It plays with sound. Browsers only allow that once the visitor has clicked,
// tapped or pressed a key on the page; until then it plays muted with a "Tap
// for sound" button, and the visitor's first click or key press anywhere turns
// the sound on.

const DELAY_MS = 3000;
const STORAGE_KEY = 'luto2.introVideoClosed';

const popup = document.getElementById('video-popup');
const video = popup.querySelector('video');
const closeButton = popup.querySelector('.video-popup-close');
const soundButton = popup.querySelector('.video-popup-sound');
const watchAgain = document.getElementById('watch-again');

function wasClosed() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function rememberClosed() {
  try {
    sessionStorage.setItem(STORAGE_KEY, '1');
  } catch {
    // Storage blocked: it simply shows again on the next visit.
  }
}

function soundOn() {
  video.muted = false;
  soundButton.hidden = true;
  stopWaitingForGesture();
}

// The first click, tap or key press anywhere on the page is a user gesture,
// which lets the video play with sound. Closing the popup doesn't count.
function onGesture(event) {
  if (!popup.open || closeButton.contains(event.target) || event.key === 'Escape') {
    return;
  }
  soundOn();
  if (video.paused) {
    video.play().catch(() => {});
  }
}

function waitForGesture() {
  document.addEventListener('pointerdown', onGesture, true);
  document.addEventListener('keydown', onGesture, true);
}

function stopWaitingForGesture() {
  document.removeEventListener('pointerdown', onGesture, true);
  document.removeEventListener('keydown', onGesture, true);
}

async function startPlaying() {
  video.muted = false;
  try {
    await video.play();
    return;
  } catch {
    // Sound refused until the visitor interacts with the page.
  }
  video.muted = true;
  soundButton.hidden = false;
  waitForGesture();
  try {
    await video.play();
  } catch {
    // Autoplay refused altogether (e.g. data saver): the controls still work.
  }
}

function open() {
  // Another popup (a screenshot or feature) is open: wait until it closes.
  if (document.querySelector('dialog:modal')) {
    setTimeout(open, 1000);
    return;
  }
  popup.showModal();
  watchAgain.hidden = true;
  video.preload = 'auto';
  // Visitors who ask for reduced motion start it themselves, with sound.
  if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    startPlaying();
  }
}

soundButton.addEventListener('click', soundOn);

// Turning the sound on with the video's own controls hides the button too.
video.addEventListener('volumechange', () => {
  if (!video.muted) {
    soundButton.hidden = true;
    stopWaitingForGesture();
  }
});

closeButton.addEventListener('click', () => popup.close());

// Closed by ×, or by Escape (the dialog's own cancel).
popup.addEventListener('close', () => {
  video.pause();
  stopWaitingForGesture();
  rememberClosed();
  watchAgain.hidden = false;
});

// The sticky button replays it from the start. Its click is a user gesture,
// so the video plays with sound, even for visitors who ask for reduced motion.
watchAgain.addEventListener('click', () => {
  popup.showModal();
  watchAgain.hidden = true;
  video.preload = 'auto';
  video.currentTime = 0;
  soundOn();
  video.play().catch(() => {});
  closeButton.focus();
});

if (wasClosed()) {
  watchAgain.hidden = false;
} else {
  setTimeout(open, DELAY_MS);
}
