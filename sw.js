// sw.js
// The service worker: makes the app open and work offline.
//
//   - The app itself (the files below) is cached when the worker installs. The version
//     numbers are added automatically: scripts/build-site.js stamps every file below with
//     a fingerprint of its contents (js/app.js?v=3f9a...) and gives the cache a new name
//     whenever anything changes, so returning visitors always get the new files. There is
//     nothing to bump by hand.
//   - Bible text, Story arcs and other same-origin files are cached the first time they
//     are opened (and all at once by Settings > Offline > Download), so anything you've
//     opened keeps working without a connection.
//   - On localhost everything goes to the network first, so local edits show up at once.
//   - Sign-in, cloud sync and other sites are never touched (cross-origin and non-GET).
const CACHE_NAME = 'code-bible-dev';
const RUNTIME_CACHE = 'code-bible-runtime';
const CACHE_URLS = [
  '.',
  'index.html',
  'manifest.json',
  'css/style.css',
  'js/data.js',
  'js/verse-counts.js',
  'js/packs/01-genesis.js',
  'js/habits.js',
  'js/storage.js',
  'js/games/registry.js',
  'js/games.js',
  'js/games/arcade-engine.js',
  'js/games/layer.js',
  'js/games/wordgames.js',
  'js/games/catchword.js',
  'js/games/creationsort.js',
  'js/games/gardentrail.js',
  'js/games/farmplot.js',
  'js/games/connectdots.js',
  'js/games/sudoku.js',
  'js/games/crossword.js',
  'js/games/slingshot.js',
  'js/games/flappy.js',
  'js/games/runner.js',
  'js/games/frogger.js',
  'js/games/pacman.js',
  'js/games/galaga.js',
  'js/games/towerdefense.js',
  'js/games/nehemiah.js',
  'js/games/commandments.js',
  'js/games/calf.js',
  'js/games/noah.js',
  'js/games/jonah.js',
  'js/games/gideon.js',
  'js/games/saulscamp.js',
  'js/games/swine.js',
  'js/games/stars.js',
  'js/bible.js',
  'js/chapterquiz.js',
  'js/noteformat.js',
  'js/studyhelp.js',
  'js/friends.js',
  'js/shares.js',
  'js/notes.js',
  'js/audio.js',
  'js/story-data.js',
  'js/story-catalog.js',
  'js/story.js',
  'js/cloud.js',
  'js/offline.js',
  'js/feedback.js',
  'js/reminders.js',
  'js/celebrate.js',
  'js/pdf.js',
  'js/sharecard.js',
  'js/tutorial.js',
  'js/plans.js',
  'js/book-info.js',
  'js/search.js',
  'js/crossrefs.js',
  'js/chapter-info.js',
  'js/timeline.js',
  'js/compare.js',
  'js/notebook.js',
  'js/journeys.js',
  'js/app.js'
];

const IS_DEV = ['localhost', '127.0.0.1', '[::1]'].includes(self.location.hostname);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CACHE_URLS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_NAME && k !== RUNTIME_CACHE).map(k => caches.delete(k)));
    // Story arc files get new fingerprints when they change; drop the old copies. Bible text stays.
    const runtime = await caches.open(RUNTIME_CACHE);
    const old = (await runtime.keys()).filter(r => new URL(r.url).pathname.includes('/js/'));
    await Promise.all(old.map(r => runtime.delete(r)));
    await self.clients.claim();
  })());
});

// Same-origin files worth keeping for offline use once they've been opened.
function keepForOffline(url) {
  return /\/(versions|js|css|icons)\//.test(url.pathname) || url.pathname.endsWith('.json');
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) (await caches.open(RUNTIME_CACHE)).put(request, response.clone());
    return response;
  } catch (e) {
    const cached = await caches.match(request);
    if (cached) return cached;
    throw e;
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request, { ignoreVary: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && keepForOffline(new URL(request.url))) (await caches.open(RUNTIME_CACHE)).put(request, response.clone());
  return response;
}

self.addEventListener('fetch', event => {
  // Only handle same-origin GETs. Sign-in and cloud-sync traffic (Supabase) and
  // CDN scripts must go straight to the network and never be cached here.
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  // The list of published Bible versions can change between deploys, so it's checked online first.
  const fresh = IS_DEV || new URL(event.request.url).pathname.endsWith('/available.json');
  event.respondWith(fresh ? networkFirst(event.request) : cacheFirst(event.request));
});
