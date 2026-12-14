// Shows version details from releases.json (newest first). The download buttons
// are fixed links in index.html, so they work even if this file fails.

import { clamp, openDetail } from './readmore.js';

const repo = 'leumanuel12/luto2-releases';

const heroMetaEl = document.getElementById('hero-meta');
const latestEl = document.getElementById('latest');
const historyEl = document.getElementById('history');
const olderEl = document.getElementById('older');

// Creates an element with optional class and text, never parsing HTML.
function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (text !== undefined) {
    el.textContent = text;
  }
  return el;
}

// Formats a byte count as megabytes, e.g. "108.5 MB".
function formatSize(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Formats a YYYY-MM-DD date as a readable date.
function formatDate(isoDate) {
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// The download link for a version: the big button for the newest one, a text
// link for earlier ones.
function downloadLink(release, isLatest) {
  if (isLatest) {
    const button = make('a', 'btn btn-yellow', 'Download APK');
    button.href = `https://github.com/${repo}/releases/latest/download/luto2.apk`;
    return button;
  }
  const link = make('a', undefined, `Download version ${release.version}`);
  link.href = `https://github.com/${repo}/releases/download/${release.tag}/luto2.apk`;
  return link;
}

// An "open in a popup" icon: four corners pointing out, built without parsing HTML.
function expandIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'icon');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M14 4h6v6M10 20H4v-6M20 4l-6 6M4 20l6-6');
  svg.append(path);
  return svg;
}

// The whole version in the popup: title, date and size, every note, the
// checksum and its download link.
function openRelease(release, isLatest) {
  openDetail((box) => {
    const title = make('h1', undefined, `Version ${release.version}`);
    title.id = 'detail-title';
    if (isLatest) {
      title.append(make('span', 'badge', 'Latest'));
    }
    box.append(title);
    renderDetails(release, box, { full: true });
    box.append(downloadLink(release, isLatest));
  });
}

// A release's notes as separate points: one per line of its text, blank
// lines skipped.
function notePoints(notes) {
  return (notes ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

// Adds a release's date, size, notes and checksum to a container. Outside the
// popup the notes are cut to a few lines, with "… Read More" opening the
// whole version.
function renderDetails(release, container, { full = false, isLatest = false } = {}) {
  container.append(make('p', 'meta', `${formatDate(release.date)} · ${formatSize(release.sizeBytes)}`));
  const points = notePoints(release.notes);
  if (points.length > 0) {
    const notes = make('ul', 'notes');
    for (const point of points) {
      notes.append(make('li', undefined, point));
    }
    container.append(notes);
    if (!full) {
      const more = make('button', 'read-more-label');
      more.type = 'button';
      more.textContent = '… Read More';
      more.setAttribute('aria-haspopup', 'dialog');
      more.setAttribute('aria-label', `Read More: all of version ${release.version}`);
      more.addEventListener('click', () => {
        openRelease(release, isLatest);
      });
      clamp(notes, more);
    }
  }
  if (release.sha256) {
    container.append(make('p', 'checksum', `SHA-256: ${release.sha256}`));
  }
}

// Loads releases.json and fills in the latest version and the history.
async function loadReleases() {
  try {
    const response = await fetch('releases.json', { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`releases.json answered ${response.status}`);
    }
    const releases = await response.json();
    if (releases.length === 0) {
      return;
    }

    const [latest, ...older] = releases;
    heroMetaEl.textContent = `Free · Android · Version ${latest.version} · ${formatSize(latest.sizeBytes)}`;

    const heading = make('h3', undefined, `Version ${latest.version}`);
    heading.append(make('span', 'badge', 'Latest'));
    latestEl.append(heading);
    renderDetails(latest, latestEl, { isLatest: true });

    // Earlier versions: a scrolling list where opening one closes the others
    // (the shared name), so it never grows past its height.
    // Each version shows its full notes when opened. The popup button sits at
    // the right end of the title row, beside the <details> rather than in its
    // summary, so it never opens or closes the row (and isn't a button nested
    // in the summary's own button).
    for (const release of older) {
      const details = make('details');
      details.setAttribute('name', 'earlier-version');
      details.append(make('summary', undefined, `Version ${release.version} · ${formatDate(release.date)}`));
      const body = make('div', 'latest');
      body.append(downloadLink(release, false));
      renderDetails(release, body, { full: true });
      details.append(body);

      const popup = make('button', 'version-popup');
      popup.type = 'button';
      popup.setAttribute('aria-haspopup', 'dialog');
      popup.setAttribute('aria-label', `Show version ${release.version} in a popup`);
      popup.title = 'Show in a popup';
      popup.append(expandIcon());
      popup.addEventListener('click', () => {
        openRelease(release, false);
      });

      const row = make('div', 'version-row');
      row.append(details, popup);
      olderEl.append(row);
    }
    historyEl.hidden = older.length === 0;
  } catch (error) {
    // The download buttons still work; only the details are missing.
    console.error('Could not load releases.json:', error);
  }
}

// Browsers without <details name> (before Safari 17.2, Firefox 130) would let
// several versions stay open; close the others there by hand.
if (!Object.hasOwn(HTMLDetailsElement.prototype, 'name')) {
  document.addEventListener(
    'toggle',
    (event) => {
      const opened = event.target;
      if (!(opened instanceof HTMLDetailsElement) || !opened.open || !opened.hasAttribute('name')) {
        return;
      }
      for (const other of document.querySelectorAll(`details[name="${CSS.escape(opened.getAttribute('name'))}"]`)) {
        if (other !== opened) {
          other.open = false;
        }
      }
    },
    { capture: true }, // toggle doesn't bubble
  );
}

// Shows the "Total Downloads" count in the hero. The Pages workflow
// (.github/workflows/pages.yml) adds up every release's luto2.apk downloads once
// an hour and publishes the total as downloads.json on this site, so visitors
// never call the GitHub API. If the file is missing or the total is 0, the line
// stays hidden.
const downloadsEl = document.getElementById('hero-downloads');

async function loadDownloads() {
  try {
    const response = await fetch('downloads.json', { cache: 'no-cache' });
    if (!response.ok) {
      return; // Not published yet (or a local preview): keep the line hidden.
    }
    const { total } = await response.json();
    if (!Number.isInteger(total) || total < 1) {
      return;
    }
    document.getElementById('download-count').textContent = total.toLocaleString();
    document.getElementById('download-label').textContent = total === 1 ? 'Total Download' : 'Total Downloads';
    downloadsEl.hidden = false;
  } catch (error) {
    console.warn('Could not load the download count:', error);
  }
}

loadReleases();
loadDownloads();
