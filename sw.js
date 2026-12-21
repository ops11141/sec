/* Service worker آمن لقسم الصيانة: بلا تخزين مؤقت للصفحات أو البيانات،
   حتى تصل تحديثات اللوحة فورًا ولا تظهر نسخة قديمة. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.filter(function (k) { return k.indexOf('sec-pwa-') === 0; })
      .map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || req.mode !== 'navigate') return; /* البيانات والخرائط من الشبكة مباشرة */
  event.respondWith(fetch(req).catch(function () {
    return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">' +
      '<title>قسم الصيانة</title><body style="font-family:Tahoma,Arial,sans-serif;text-align:center;padding:48px 20px;background:#04150f;color:#eef6f1">' +
      '<h1>لا يوجد اتصال بالإنترنت</h1><p>تطبيق قسم الصيانة يحتاج إنترنت للخرائط والبيانات.</p>' +
      '<button onclick="location.reload()" style="padding:12px 28px;border-radius:999px;border:0;background:#d4af5f;font-weight:800">إعادة المحاولة</button></body></html>',
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }));
});
