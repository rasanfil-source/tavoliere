const CACHE_PREFIX = 'tavola-comune-app-';
const CACHE_NAME = CACHE_PREFIX + 'v462';
const CATALOG_STORAGE = 'tavola-comune-i18n-v1';
const SDK_CACHE_PREFIX = 'tavola-comune-sdk-';
const SDK_CACHE_NAME = SDK_CACHE_PREFIX + '12.17.0';
const SHELL_ENTRY = '/app.js?v=20261031b';
const HTML_NETWORK_TIMEOUT_MS = 1200;
// Solo file SDK pubblici e immutabili: sono escluse risposte Auth e dati di sessione.
const FIREBASE_SDK = ['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js']
  .map((file) => `https://www.gstatic.com/firebasejs/12.17.0/${file}`);
const APP_SHELL = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/summary-contact-hint.mjs',
  '/html-utils.js',
  '/blessing-view.mjs',
  '/firebase-client.js',
  '/core/firebase-runtime-policy.mjs',
  '/core/personal-calendar-cache.mjs',
  '/center-context.js',
  '/center-settings.js',
  '/refresh-schedule.js',
  '/date-utils.mjs',
  '/diet-utils.mjs',
  '/diet-legend.mjs',
  '/role-policy.mjs',
  '/schedule-utils.mjs',
  '/meal-reminders.mjs',
  '/core/connectivity.mjs',
  '/core/auth-session-policy.mjs',
  '/core/auth-state-machine.mjs',
  '/core/operation-guard.mjs',
  '/core/state-store.mjs',
  '/core/pending-meals.mjs?v=20261103a',
  '/core/pending-meal-journal.mjs?v=20261103a',
  '/core/user-error.mjs',
  '/domain/admin-overview.mjs',
  '/domain/administrator-auth.mjs',
  '/domain/participant-profile.mjs',
  '/i18n/i18n.mjs',
  '/manifest.webmanifest',
  '/manifest-kitchen.webmanifest',
  '/icons/app-icon-any-512-v2.webp',
  '/icons/app-icon-any-512-v2.png',
  '/icons/whatsapp.svg'
];
const LAZY_MODULES = [
  '/summary-matrix-refinements.css',
  '/summary-matrix-view.js',
  '/summary-matrix-model.js',
  '/icons/happyduck.png',
  '/access-links.js',
  '/audit-log.js',
  '/calendar-configuration.js',
  '/admin-center.js',
  '/bootstrap-demo.js',
  '/daily-operations.js',
  '/kitchen-data.js',
  '/kitchen-notes.js',
  '/participant-data.js',
  '/admin-participant-data.js',
  '/reservation-state.mjs',
  '/core/revision.mjs',
  '/domain/center-backup.mjs',
  '/domain/center-restore.mjs',
  '/i18n/it.json',
  '/i18n/en.json',
  '/i18n/fr.json',
  '/i18n/es.json',
  '/i18n/de.json',
  '/i18n/ca.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(precacheInstalledShell());
});

async function precacheInstalledShell() {
  // Separata dalla shell: una release o un cambio Aspetto non riscarica l'SDK.
  // La build locale azzera FIREBASE_SDK perché lo include già nei bundle.
  await Promise.all(FIREBASE_SDK.map(url => sdkCacheFirst(url, SDK_CACHE_NAME))).catch(() => undefined);
  // Scarica soltanto l'URL canonico: gli indirizzi di navigazione possono contenere credenziali.
  const response = await fetch('/index.html', { cache: 'no-cache' });
  if (!response.ok) throw new Error('Offline shell unavailable');
  const html = await response.clone().text();
  const expected = new URL(SHELL_ENTRY, self.location.origin).href;
  const entries = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)];
  if (!entries.some(([, path]) => new URL(path, self.location.origin).href === expected)) {
    throw new Error('Offline shell belongs to another release');
  }
  const cache = await caches.open(CACHE_NAME);
  const resources = APP_SHELL.filter((path) => path !== '/' && path !== '/index.html')
    .map((path) => /\.(?:m?js|css)$/.test(path) && !isBundledAssetPath(path) ? `${path}?v=20261031b` : path);
  // Prima di eliminare la vecchia shell, riusa le risposte con lo stesso hash.
  // L'identità esatta dell'URL garantisce che appartengano allo stesso contenuto;
  // HTML, URL con token, dati Firebase e file senza hash non sono riutilizzati.
  const missing = [];
  await Promise.all(resources.map(async path => {
    const existing = isBundledAssetPath(path)
      ? await caches.match(path).catch(() => undefined)
      : null;
    if (existing?.ok) await cache.put(path, existing);
    else missing.push(path);
  }));
  await cache.addAll(missing);
  // L'HTML viene pubblicato in cache quando tutte le risorse necessarie sono disponibili.
  await cache.put('/index.html', response);
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      // Il precaricamento è facoltativo: la sua assenza non impedisce l'attivazione del worker o la disponibilità della pagina senza rete.
      Promise.resolve().then(() => self.registration?.navigationPreload?.enable())
        .catch(() => undefined),
      caches.keys()
        .then((names) => Promise.all(names
          .filter((name) => (name.startsWith(SDK_CACHE_PREFIX) && name !== SDK_CACHE_NAME) || (
            name.startsWith(CACHE_PREFIX)
            || name.startsWith('tavola-comune-spark-gate-')
          ) && name !== CACHE_NAME)
          .map((name) => caches.delete(name))))
        .then(() => self.clients.claim())
    ])
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'CLEAR_APPLICATION_CACHE') return;
  const purge = caches.keys().then((names) => Promise.all(names
    .filter((name) => name.startsWith(CACHE_PREFIX) || name === CATALOG_STORAGE)
    .map((name) => caches.delete(name))));
  const ready = purge.then(() => precacheInstalledShell().then(() => true, () => false));
  event.waitUntil(ready);
  if (event.ports?.[0]) {
    ready.then((offlineReady) => event.ports[0].postMessage({ ok: true, offlineReady }));
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = new URL(event.notification.data?.url || '/?view=participant', self.location.origin);
  if (event.action === 'disable') {
    targetUrl.searchParams.set('mealReminders', 'off');
  }

  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    .then(async (windowClients) => {
      const existingClient = windowClients.find((client) => (
        new URL(client.url).origin === self.location.origin
      ));
      if (existingClient) {
        await existingClient.navigate(targetUrl.toString());
        return existingClient.focus();
      }
      return self.clients.openWindow(targetUrl.toString());
    }));
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }

  const url = new URL(event.request.url);
  if (url.origin === self.location.origin
      && ['/manifest.webmanifest', '/manifest-kitchen.webmanifest'].includes(url.pathname)) {
    if (/^[a-z0-9][a-z0-9_-]{1,63}$/i.test(url.searchParams.get('c') || '')) {
      event.respondWith(centerManifest(url));
      return;
    }
    // La copia canonica installata corrisponde al manifest di questa versione.
    // controlled indica solo che il worker è attivo. Non memorizzare URL personali.
    if (url.searchParams.get('v') === '20261105a'
        && [...url.searchParams.keys()].every(key => key === 'v' || key === 'controlled')) {
      event.respondWith(sdkCacheFirst(url.pathname));
      return;
    }
    if (url.search) return;
  }
  if (event.request.mode === 'navigate') {
    event.respondWith(networkFirst(event.request, '/index.html', event));
    return;
  }

  if (url.origin === self.location.origin && isBundledAssetPath(url.pathname)) {
    event.respondWith(sdkCacheFirst(event.request));
    return;
  }

  if (url.origin === self.location.origin && /^\/i18n\/(?:it|en|fr|es|de|ca)\.json$/.test(url.pathname)
      && url.searchParams.has('v')) {
    event.respondWith(sdkCacheFirst(event.request, CATALOG_STORAGE));
    return;
  }

  if (url.origin === self.location.origin && isAppResourcePath(url.pathname)) {
    if (url.searchParams.has('v') || /^\/icons\/app-icon-(?:any|maskable)-(?:192|512)-v\d+\.(?:png|webp)$/.test(url.pathname)) {
      event.respondWith(versionedCacheFirst(event.request, url.pathname));
      return;
    }
    event.respondWith(staleWhileRevalidate(event.request, url.pathname, event));
    return;
  }

  if (url.origin === 'https://www.gstatic.com' && /^\/firebasejs\/\d+\.\d+\.\d+\/[^/]+\.js$/.test(url.pathname)) {
    event.respondWith(sdkCacheFirst(event.request, SDK_CACHE_PREFIX + url.pathname.split('/')[2]));
  }
});

async function centerManifest(url) {
  const cache = await caches.open(CACHE_NAME);
  const response = await cache.match(url.pathname) || await fetch(url.pathname);
  const manifest = await response.json();
  const startPath = url.pathname === '/manifest-kitchen.webmanifest' ? '/?view=kitchen' : '/?access=friendly';
  const start = new URL(startPath, self.location.origin);
  start.searchParams.set('c', url.searchParams.get('c'));
  manifest.start_url = start.pathname + start.search;
  // Identità stabile per centro e vista, indipendente dagli identificatori delle risorse.
  manifest.id = manifest.start_url;
  return new Response(JSON.stringify(manifest), {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

function isAppResourcePath(pathname) {
  return APP_SHELL.some((path) => path.split('?')[0] === pathname) || LAZY_MODULES.includes(pathname);
}

function isBundledAssetPath(pathname) {
  return /^\/assets\/[a-zA-Z0-9_-]+-[A-Z0-9]{8}\.(?:js|css)$/.test(pathname);
}

async function sdkCacheFirst(request, cacheName = CACHE_NAME) {
  const cache = await caches.open(cacheName).catch(() => null);
  const cached = await cache?.match(request).catch(() => undefined);
  if (cached) return cached;
  const response = await fetch(request);
  if (response?.ok && cache) {
    // I limiti di archiviazione non impediscono l'uso dell'SDK già scaricato.
    await cache.put(request, response.clone()).catch(() => undefined);
  }
  return response;
}

async function versionedCacheFirst(request, fallbackPath) {
  const cache = await caches.open(CACHE_NAME).catch(() => null);
  const exactMatch = await cache?.match(request).catch(() => undefined);
  if (exactMatch) {
    return exactMatch;
  }

  try {
    const response = await fetch(request);
    if (cache && response && (response.ok || response.type === 'opaque')) {
      await Promise.all([
        cache.put(request, response.clone()),
        cache.put(fallbackPath, response.clone())
      ]).catch(() => undefined);
    }
    return response;
  } catch (error) {
    const fallback = await cache?.match(fallbackPath).catch(() => undefined);
    // HTML e moduli della cache devono appartenere allo stesso insieme coerente di risorse.
    if (fallback?.url && new URL(fallback.url).searchParams.get('v')
        === new URL(request.url || request, self.location.origin).searchParams.get('v')) {
      return fallback;
    }
    throw error;
  }
}

async function networkFirst(request, fallbackPath, event) {
  // Rete e cache vengono consultate in parallelo; l'indisponibilità di Cache Storage non invalida una risposta di rete riuscita.
  const cachePromise = caches.open(CACHE_NAME).catch(() => null);
  const cachedPromise = cachePromise.then((cache) =>
    cache?.match(fallbackPath || '/index.html').catch(() => undefined));
  // Il precaricamento pendente rappresenta già la richiesta di navigazione. fetch viene usato solo se il precaricamento è assente o fallisce.
  const network = Promise.resolve(event?.preloadResponse)
    .catch(() => undefined)
    .then((response) => response || fetch(request, { cache: 'no-cache' }));
  // HTML e APP_SHELL vengono installati atomicamente per l'uso senza rete. La navigazione non sostituisce singolarmente l'HTML in cache e gli URL con token non vengono salvati.
  let timer;
  try {
    const result = await Promise.race([
      network.then((response) => ({ response }), (error) => ({ error })),
      new Promise((resolve) => {
        timer = setTimeout(() => resolve({ timedOut: true }), HTML_NETWORK_TIMEOUT_MS);
      })
    ]);
    if (result.response?.ok) return result.response;
    const cached = await cachedPromise;
    if (cached) return cached;
    // In assenza di una pagina salvata viene conservata la richiesta originale, senza duplicare il download.
    if (result.response) return result.response;
    if (result.error) throw result.error;
    return await network;
  } finally {
    clearTimeout(timer);
  }
}

async function staleWhileRevalidate(request, cacheKey, event) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(cacheKey);
  const update = fetch(request)
    .then(async (response) => {
      if (response && (response.ok || response.type === 'opaque')) {
        await cache.put(cacheKey, response.clone());
      }
      return response;
    });

  if (cached) {
    event.waitUntil(update.catch(() => undefined));
    return cached;
  }

  return update;
}
