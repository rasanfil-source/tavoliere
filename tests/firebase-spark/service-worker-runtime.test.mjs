import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../../prototypes/firebase-spark-pwa/public/sw.js', import.meta.url), 'utf8');
const origin = 'https://tavola-comune.web.app';
const sdk = 'https://www.gstatic.com/firebasejs/12.17.0/firebase-auth.js';

function worker({ offline = false, storageFailure = false, navigationPreload,
  names = ['tavola-comune-app-v448', 'tavola-comune-i18n-v1', 'unrelated-cache'] } = {}) {
  const handlers = {};
  const entries = new Map();
  const requests = [];
  const deleted = [], opened = [];
  let claimed = false;
  const key = (request) => new URL(typeof request === 'string' ? request : request.url, origin).href;
  const cache = {
    match: async (request) => entries.get(key(request))?.clone(),
    put: async (request, response) => {
      if (storageFailure) throw new Error('quota');
      entries.set(key(request), response.clone());
    }
  };
  vm.runInNewContext(source, {
    URL, Response,
    self: {
      registration: { navigationPreload },
      location: { origin },
      clients: { claim: async () => { claimed = true; } },
      addEventListener: (name, handler) => { handlers[name] = handler; }
    },
    caches: {
      open: async (name) => { opened.push(name); return cache; },
      keys: async () => names,
      delete: async (name) => { deleted.push(name); }
    },
    fetch: async (request) => {
      requests.push(key(request));
      if (offline) throw new Error('offline');
      return new Response('downloaded');
    }
  });
  return {
    entries, requests, deleted, opened,
    get claimed() { return claimed; },
    async activate() {
      let pending;
      handlers.activate({ waitUntil: (promise) => { pending = promise; } });
      await pending;
    },
    fetch(url, { method = 'GET', mode = 'cors' } = {}) {
      let response;
      handlers.fetch({ request: { url, method, mode }, respondWith: (promise) => { response = promise; }, waitUntil() {} });
      return response;
    }
  };
}

test('SDK versionato scaricato una volta e riutilizzato senza richieste di rete', async () => {
  const sw = worker();
  assert.equal(await (await sw.fetch(sdk)).text(), 'downloaded');
  assert.equal(await (await sw.fetch(sdk)).text(), 'downloaded');
  assert.equal(sw.requests.length, 1);
  await sw.fetch(sdk.replace('12.17.0', '12.18.0'));
  assert.equal(sw.requests.length, 2);
  assert.deepEqual([...new Set(sw.opened)], ['tavola-comune-sdk-12.17.0', 'tavola-comune-sdk-12.18.0']);
});

test('activation retains the current SDK across releases and removes only old SDK versions', async () => {
  const sw = worker({ names: ['tavola-comune-app-old', 'tavola-comune-sdk-12.16.0',
    'tavola-comune-sdk-12.17.0', 'tavola-comune-i18n-v1', 'unrelated'] });
  await sw.activate();
  assert.deepEqual(sw.deleted.sort(), ['tavola-comune-app-old', 'tavola-comune-sdk-12.16.0']);
});

test('Catalan catalog is served from the service worker cache offline', async () => {
  const sw = worker({ offline: true });
  sw.entries.set(origin + '/i18n/ca.json?v=20261017-ca', new Response('{"hello":"Hola"}'));
  const response = await sw.fetch(origin + '/i18n/ca.json?v=20261017-ca');
  assert.equal(await response.text(), '{"hello":"Hola"}');
});

for (const locale of ['it', 'en', 'fr', 'es', 'de', 'ca']) {
  test(`${locale}: catalog is downloaded once; only a new version needs the network`, async () => {
    const sw = worker();
    const url = `${origin}/i18n/${locale}.json?v=first-content-hash`;
    await sw.fetch(url);
    assert.equal(sw.requests.length, 1);
    for (let reopening = 0; reopening < 3; reopening++) await sw.fetch(url);
    assert.equal(sw.requests.length, 1);
    await sw.fetch(url.replace('first-content-hash', 'updated-content-hash'));
    assert.equal(sw.requests.length, 2);
    assert.deepEqual([...new Set(sw.opened)], ['tavola-comune-i18n-v1']);
    await sw.activate();
    assert.ok(!sw.deleted.includes('tavola-comune-i18n-v1'));
  });
}

test('activation completes without SDK downloads; first use caches the SDK', async () => {
  const sw = worker();
  await sw.activate();
  assert.equal(sw.claimed, true);
  assert.equal(sw.entries.size, 0);
  assert.equal(sw.requests.length, 0);
  await sw.fetch(sdk);
  assert.equal(sw.requests.length, 1);
  assert.deepEqual(sw.deleted, ['tavola-comune-app-v448']);
});

test('activation enables supported navigation preload and tolerates enable failures', async () => {
  for (const fail of [false, true]) {
    let enables = 0;
    const sw = worker({ navigationPreload: { enable: async () => {
      enables++;
      if (fail) throw Error('unsupported');
    } } });
    await sw.activate();
    assert.equal(enables, 1);
    assert.equal(sw.claimed, true);
  }
});

test('rete assente e cache piena non impediscono l attivazione', async () => {
  for (const options of [{ offline: true }, { storageFailure: true }]) {
    const sw = worker(options);
    await sw.activate();
    assert.equal(sw.claimed, true);
  }
  const sw = worker({ storageFailure: true });
  assert.equal(await (await sw.fetch(sdk)).text(), 'downloaded');
});

test('il manifest installato copre avvio offline e controllerchange senza confondere le versioni', async () => {
  const sw = worker({ offline: true });
  for (const path of ['/manifest.webmanifest', '/manifest-kitchen.webmanifest']) {
    sw.entries.set(origin + path, new Response(JSON.stringify({ name: path })));
    for (const suffix of ['?v=20261105a', '?v=20261105a&controlled=1']) {
      const response = await sw.fetch(origin + path + suffix);
      assert.deepEqual(await response.json(), { name: path });
    }
    const center = await sw.fetch(origin + path + '?v=20261105a&c=test_center');
    assert.match((await center.json()).start_url, /c=test_center/);
    assert.equal(sw.fetch(origin + path + '?v=other'), undefined);
    assert.equal(sw.fetch(origin + path + '?v=20261105a&t=secret'), undefined);
  }
  assert.equal(sw.requests.length, 0);
  assert.equal(sw.entries.size, 2);
});

test('lo splash versionato usa subito la copia installata anche offline', async () => {
  const sw = worker({ offline: true });
  for (const format of ['webp', 'png']) {
    const splash = `${origin}/icons/app-icon-any-512-v2.${format}`;
    sw.entries.set(splash, new Response('splash'));
    assert.equal(await (await sw.fetch(splash)).text(), 'splash');
  }
  assert.equal(sw.requests.length, 0);
});

test('API di autenticazione, token e dati Firestore restano fuori dalla cache', () => {
  const sw = worker();
  for (const url of [
    'https://identitytoolkit.googleapis.com/v1/accounts:lookup',
    'https://securetoken.googleapis.com/v1/token',
    'https://firestore.googleapis.com/google.firestore.v1.Firestore/Listen/channel',
    'https://www.gstatic.com/firebasejs/latest/firebase-auth.js'
  ]) assert.equal(sw.fetch(url), undefined);
  assert.equal(sw.fetch(sdk, { method: 'POST' }), undefined);
  assert.equal(sw.requests.length, 0);
});

test('SDK conservato disponibile anche offline', async () => {
  const sw = worker({ offline: true });
  sw.entries.set(sdk, new Response('cached SDK'));
  assert.equal(await (await sw.fetch(sdk)).text(), 'cached SDK');
  assert.equal(sw.requests.length, 0);
});
