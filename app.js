// Shows version details from releases.json (newest first). The download buttons
// are fixed links in index.html, so they work even if this file fails.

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

// Adds a release's date, size, notes and checksum to a container.
function renderDetails(release, container) {
  container.append(make('p', 'meta', `${formatDate(release.date)} · ${formatSize(release.sizeBytes)}`));
  if (release.notes) {
    container.append(make('p', 'notes', release.notes));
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
    renderDetails(latest, latestEl);

    for (const release of older) {
      const details = make('details');
      details.append(make('summary', undefined, `Version ${release.version} · ${formatDate(release.date)}`));
      const body = make('div', 'latest');
      const link = make('a', undefined, `Download version ${release.version}`);
      link.href = `https://github.com/${repo}/releases/download/${release.tag}/luto2.apk`;
      body.append(link);
      renderDetails(release, body);
      details.append(body);
      olderEl.append(details);
    }
    historyEl.hidden = older.length === 0;
  } catch (error) {
    // The download buttons still work; only the details are missing.
    console.error('Could not load releases.json:', error);
  }
}

loadReleases();
