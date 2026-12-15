/* 헬과장 최저가 알림 서비스 워커: 푸시를 받아 알림을 띄우고, 누르면 사이트를 연다 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
/* 홈 화면 앱이 휴대폰에 저장된 예전 파일을 쓰지 않도록, 사이트 파일은 매번 서버에 바뀌었는지 확인하고 받음 (바뀌지 않았으면 저장본 사용) */
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  /* 인터넷이 끊기면 마지막으로 받은 사이트 파일을 보여줌 (앱 오프라인 화면, 2026-12-15) */
  e.respondWith(fetch(r, {cache: 'no-cache'}).then(res => {
    if (res.ok) { const c = res.clone(); caches.open('hg-v1').then(k => k.put(r, c)); }
    return res;
  }).catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || (r.mode === 'navigate' ? caches.match('./', {ignoreSearch: true}) : undefined)).then(m => m || Response.error())));
});
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = {body: e.data && e.data.text()}; }
  e.waitUntil(self.registration.showNotification(d.title || '헬과장 최저가 알림', {
    body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || 'lowprice', data: {url: d.url || './'}
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data.url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(list => {
    for (const c of list) if (c.url.startsWith(self.registration.scope) && 'focus' in c) { c.navigate(url); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
