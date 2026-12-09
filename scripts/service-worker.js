/* Loaded with build-time content revisions. No bulk download or video prefetch. */
const scope = new URL(self.registration.scope).pathname;
const prefix = `youji-${scope.replace(/[^a-z0-9]/gi, '_')}`;
const staticCache = `${prefix}-assets-v1`;
const mediaCache = `${prefix}-media-v1`;
const limits = { [staticCache]: 64 * 1024 * 1024, [mediaCache]: 64 * 1024 * 1024 };
const pending = new Set();
const webkit = /AppleWebKit/.test(self.navigator.userAgent) && !/Chrome\/|Chromium\/|Edg\/|OPR\/|Android/.test(self.navigator.userAgent);
let trimQueue = Promise.resolve();

function keyFor(url) {
  const relative = decodeURIComponent(url.pathname.slice(scope.length)) || 'index.html';
  const revision = REVISIONS[relative];
  if (!revision) return null;
  const key = new URL(url.pathname, self.location.origin);
  key.searchParams.set('__youji_revision', revision);
  return key.href;
}
async function store(cacheName, key, response) {
  if (pending.has(key)) return;
  pending.add(key);
  try {
    const cache = await caches.open(cacheName);
    await cache.put(key, response);
    trimQueue = trimQueue.catch(() => {}).then(async () => {
      const entries = await cache.keys();
      const sizes = await Promise.all(entries.map(async entry => Number((await cache.match(entry))?.headers.get('Content-Length') || 0)));
      let bytes = sizes.reduce((sum, size) => sum + size, 0);
      while (entries.length > 180 || bytes > limits[cacheName]) {
        const entry = entries.shift();
        bytes -= sizes.shift() || 0;
        if (entry) await cache.delete(entry);
      }
    });
    await trimQueue;
  } catch {
    // Storage limits and interrupted media must never interrupt playback.
  } finally { pending.delete(key); }
}
function usable(response) { return response.ok && response.type !== 'opaque'; }
function fetchVersioned(request, key) {
  // File URLs can stay unchanged after compression. A content-versioned network URL
  // prevents the browser/CDN HTTP cache from supplying bytes from an older deploy.
  return fetch(new Request(key, request));
}

async function staticResource(event, key) {
  const cache = await caches.open(staticCache);
  const cached = await cache.match(key);
  if (cached) return cached;
  const response = await fetchVersioned(event.request, key);
  if (usable(response) && response.status === 200) event.waitUntil(store(staticCache, key, response.clone()));
  return response;
}
async function documentResource(event, key) {
  const cache = await caches.open(staticCache);
  const cached = await cache.match(key);
  const network = fetch(event.request).then(response => {
    if (usable(response)) event.waitUntil(store(staticCache, key, response.clone()));
    return response;
  });
  if (!cached) return network;
  let timer;
  try {
    return await Promise.race([network, new Promise(resolve => { timer = setTimeout(() => resolve(cached), 2200); })]);
  } catch { return cached; }
  finally { clearTimeout(timer); event.waitUntil(network.then(() => {}).catch(() => {})); }
}
async function rangeResponse(request, cached) {
  const header = request.headers.get('Range');
  if (!header) return cached;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match) return null;
  const bytes = await cached.arrayBuffer();
  const total = bytes.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0, total - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
  if (start > end || start >= total) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
  const headers = new Headers(cached.headers);
  headers.set('Content-Range', `bytes ${start}-${end}/${total}`);
  headers.set('Content-Length', String(end - start + 1));
  headers.set('Accept-Ranges', 'bytes');
  return new Response(bytes.slice(start, end + 1), { status: 206, headers });
}
async function mediaResource(event, key) {
  const cache = await caches.open(mediaCache);
  const cached = await cache.match(key);
  if (cached) {
    const response = await rangeResponse(event.request, cached);
    if (response) return response;
  }
  const response = await fetchVersioned(event.request, key);
  const size = Number(response.headers.get('Content-Length') || 0);
  const range = /^bytes (\d+)-(\d+)\/(\d+)$/.exec(response.headers.get('Content-Range') || '');
  const completeRange = range && Number(range[1]) === 0 && Number(range[2]) + 1 === Number(range[3]);
  if (usable(response) && size > 0 && size <= 8 * 1024 * 1024 && (response.status === 200 || completeRange)) {
    const headers = new Headers(response.headers);
    headers.delete('Content-Range');
    const complete = new Response(response.clone().body, { status: 200, headers });
    event.waitUntil(store(mediaCache, key, complete));
  }
  return response;
}
self.addEventListener('install', event => { event.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', event => { event.waitUntil(self.clients.claim()); });
self.addEventListener('message', event => {
  if (event.data?.type === 'VERSION') event.ports[0]?.postMessage({ version: BUILD_VERSION });
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(scope) || url.pathname.endsWith('/sw.js')) return;
  // Keep Safari byte ranges in its native media loader and HTTP cache. Cloning
  // streams into Cache API keeps downloads alive after a video is paused/removed,
  // and slicing a cached response reads the entire clip for even a 2-byte probe.
  if (webkit && /\.(?:mp4|webm|mp3|m4a)$/i.test(url.pathname)) return;
  const key = keyFor(url);
  if (!key) return;
  if (/\.(?:mp4|webm|mp3|m4a)$/i.test(url.pathname)) event.respondWith(mediaResource(event, key));
  else if (request.mode === 'navigate' || url.pathname.endsWith('.html')) event.respondWith(documentResource(event, key));
  else event.respondWith(staticResource(event, key));
});
