/* 고대84 산행기록 - 오프라인용 저장
   화면(index.html 등)을 고쳐 올릴 때만 VERSION 숫자를 하나 올려 주세요. (예: k84-v1 → k84-v2)
   data.js, rules.js, notice.txt(알림장)는 바꿔 올려도 VERSION을 올릴 필요 없어요. 앱이 열 때마다 새로 확인해요. */
const VERSION = 'k84-v32';
const SHELL = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
const DATA = /\/(data|rules)\.js$|\/notice\.txt$/;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  if (DATA.test(url.pathname)) {
    /* 기록: 항상 인터넷에서 먼저, 안 되면 저장된 마지막 기록 */
    const key = new Request(url.origin + url.pathname);
    e.respondWith(fetch(req, { cache: 'no-store' }).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(key, cp)); }
      return r;
    }).catch(() => caches.match(key)));
    return;
  }
  /* 화면: 저장된 것을 먼저, 뒤에서 새로 받아 둠 */
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => {
    const net = fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
