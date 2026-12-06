/* aracımkaça yönetim + çalışan paneli — bildirim servis çalışanı */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {} } catch (x) { d = { title: 'aracımkaça', body: e.data ? e.data.text() : '' } }
  e.waitUntil(self.registration.showNotification(d.title || 'aracımkaça', { body: d.body || '', icon: '/assets/app-192.png', badge: '/assets/app-192.png', tag: d.tag || undefined, data: { url: d.url || '/yonetim/' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const u = new URL((e.notification.data && e.notification.data.url) || '/yonetim/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const seg = '/' + (new URL(u).pathname.split('/')[1] || 'yonetim'); for (const c of cs) if (new URL(c.url).pathname.startsWith(seg)) { c.navigate(u).catch(() => {}); return c.focus() } return self.clients.openWindow(u) }));
});
