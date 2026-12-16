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
//
// Two buttons above the player switch between the vertical lifestyle ad
// (9:16, shown first) and the intro (16:9). Switching starts the chosen video from the
// beginning with sound (the click is a user gesture), and the popup changes
// shape through its data-video attribute. "Watch video" replays the one last
// chosen.

const DELAY_MS = 3000;
const STORAGE_KEY = 'luto2.introVideoClosed';

const VIDEOS = {
  ad: {
    src: 'media/luto2-ad.mp4',
    width: 1080,
    height: 1920,
    title: 'Luto2: home cooking',
    credit: 'Music: Eleven Music (ElevenLabs). AI-generated scenes; real app screens.'
  },
  intro: {
    src: 'media/luto2-intro.mp4',
    width: 1280,
    height: 720,
    title: 'Luto2 intro',
    credit: 'Music: Eleven Music (ElevenLabs)'
  }
};

const popup = document.getElementById('video-popup');
const video = popup.querySelector('video');
const closeButton = popup.querySelector('.video-popup-close');
const soundButton = popup.querySelector('.video-popup-sound');
const switchGroup = popup.querySelector('.video-popup-switch');
const switchButtons = switchGroup.querySelectorAll('button[data-video]');
const credit = popup.querySelector('.video-popup-credit');
const watchAgain = document.getElementById('watch-again');

// Loads one of VIDEOS into the player (from the start, not yet playing).
function choose(name) {
  const chosen = VIDEOS[name];
  popup.dataset.video = name;
  for (const button of switchButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.video === name));
  }
  video.pause();
  video.width = chosen.width;
  video.height = chosen.height;
  video.title = chosen.title;
  video.preload = 'auto';
  video.src = chosen.src;
  credit.textContent = chosen.credit;
}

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
  // A switch button starts its own video; don't restart the old one first.
  if (switchGroup.contains(event.target)) {
    return;
  }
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

// The click is a user gesture, so the chosen video starts with sound.
switchGroup.addEventListener('click', event => {
  const button = event.target.closest('button[data-video]');
  if (!button || button.dataset.video === popup.dataset.video) {
    return;
  }
  choose(button.dataset.video);
  soundOn();
  video.play().catch(() => {});
});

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

// Only one video plays at a time: the popup's or one in the Videos section.
for (const player of document.querySelectorAll('video')) {
  player.addEventListener('play', () => {
    for (const other of document.querySelectorAll('video')) {
      if (other !== player && !other.paused) {
        other.pause();
      }
    }
  });
}

if (wasClosed()) {
  watchAgain.hidden = false;
} else {
  setTimeout(open, DELAY_MS);
}
