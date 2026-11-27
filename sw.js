// Service worker QReily Studio — membuat aplikasi bisa dipakai offline.
// Ubah VERSION setiap kali kamu memperbarui file agar pengguna dapat versi baru.
const VERSION = 'qreily-v2';
const LOCAL = ["./", "./index.html", "./manifest.webmanifest", "./assets/logo/qreily-logo-light.svg", "./assets/logo/qreily-logo.svg", "./assets/logo/qreily-mark.svg", "./assets/pwa/icon-maskable-512.png", "./assets/pwa/icon-192.png", "./assets/pwa/apple-touch-icon.png", "./assets/pwa/icon-512.png", "./assets/icons/whatsapp.svg", "./assets/icons/gform.svg", "./assets/icons/text.svg", "./assets/icons/vcard.svg", "./assets/icons/location.svg", "./assets/icons/app-icon.svg", "./assets/icons/feat-logo.svg", "./assets/icons/feat-fast.svg", "./assets/icons/feat-pattern.svg", "./assets/icons/feat-hd.svg", "./assets/icons/sms.svg", "./assets/icons/url.svg", "./assets/icons/feat-shape.svg", "./assets/icons/email.svg", "./assets/icons/wifi.svg", "./assets/icons/feat-frame.svg", "./assets/icons/gdrive.svg", "./assets/icons/feat-eye.svg", "./assets/icons/phone.svg", "./assets/icons/sosmed.svg", "./assets/icons/feat-color.svg", "./assets/banner/banner-1.svg", "./assets/banner/banner-3.svg", "./assets/banner/banner-2.svg"];
const REMOTE = [
  'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js',
  'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js',
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(LOCAL);
    // Pustaka & font dari internet: disimpan saat pertama kali online (gagal pun tidak masalah)
    await Promise.all(REMOTE.map(async u => {
      try { await c.put(u, await fetch(u, {mode: 'no-cors'})); } catch (_) {}
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req, {ignoreSearch: true});
    const net = fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }          // offline-first
    const res = await net;
    if (res) return res;
    if (req.mode === 'navigate') return cache.match('./index.html');
    return new Response('', {status: 504});
  })());
});
