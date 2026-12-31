/* Service worker của Nếp Việt: lưu sẵn toàn bộ app để mở được khi không có mạng.
   Đổi VERSION mỗi lần cập nhật mã để điện thoại tải bản mới. */
const VERSION = 'nepviet-v2';
const SHELL = ["./", "index.html", "manifest.webmanifest", "lunar.js", "data.js", "art.js", "explore.js", "fortune.js", "cards.js", "app.js", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "img/doan-ngo.jpg", "img/giao-thua.jpg", "img/gio-to.jpg", "img/ha-nguyen.jpg", "img/han-thuc.jpg", "img/ong-tao.jpg", "img/pattern.jpg", "img/phat-dan.jpg", "img/ram-thang-gieng.jpg", "img/tet.jpg", "img/thanh-minh.jpg", "img/trung-thu.jpg", "img/via-than-tai.jpg", "img/vu-lan.jpg"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== 'nepviet-fonts').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  /* Font Google: dùng bản đã lưu, đồng thời làm mới ở nền */
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('nepviet-fonts').then(async (c) => {
      const hit = await c.match(req);
      const net = fetch(req).then((r) => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  /* Trang chính: ưu tiên mạng để có bản mới, mất mạng thì dùng bản đã lưu */
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => { caches.open(VERSION).then((c) => c.put('index.html', r.clone())); return r; }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok) caches.open(VERSION).then((c) => c.put(req, r.clone())); return r; })));
});
