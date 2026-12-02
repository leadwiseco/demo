// Sin conexión: guarda la app, la ruta y todas las imágenes al instalarse. Cambia VERSION en cada publicación.
const VERSION = '20261202044927';
const PRECACHE = ["./","index.html","manifest.json","icono-180.png","icono-192.png","icono-512.png","prospectos/lista.js","prospectos/abogados-galvan-a191df/img/anillo.jpg","prospectos/abogados-galvan-a191df/img/kit0.jpg","prospectos/abogados-galvan-a191df/img/kit1.jpg","prospectos/abogados-galvan-a191df/img/kit2.jpg","prospectos/abogados-galvan-a191df/img/kit3.jpg","prospectos/abogados-galvan-a191df/img/kit4.jpg","prospectos/abogados-galvan-a191df/img/kit5.jpg","prospectos/abogados-galvan-a191df/img/kit6.jpg","prospectos/abogados-galvan-a191df/img/senal.jpg","prospectos/abogados-galvan-a191df/img/lonchera.jpg","prospectos/abogados-galvan-a191df/img/busq0.jpg","prospectos/abogados-galvan-a191df/img/busq1.jpg","prospectos/abogados-galvan-a191df/img/busq2.jpg","prospectos/abogados-galvan-a191df/img/busq3.jpg","prospectos/abogados-galvan-a191df/img/busq4.jpg","prospectos/abogados-galvan-a191df/img/busq5.jpg","prospectos/abogados-galvan-a191df/img/busq6.jpg","prospectos/abogados-galvan-a191df/img/pastel.jpg","prospectos/abogados-galvan-a191df/img/mensajito.jpg","prospectos/abogados-galvan-a191df/img/cepillos.jpg","prospectos/abogados-galvan-a191df/img/dic5.jpg","prospectos/abogados-galvan-a191df/img/fb-portada.jpg","prospectos/abogados-galvan-a191df/img/qr-agenda.svg","prospectos/abogados-galvan-a191df/datos.js","prospectos/panaderia-prueba-2abfd3/img/rosca.jpg","prospectos/panaderia-prueba-2abfd3/img/car1.jpg","prospectos/panaderia-prueba-2abfd3/img/car2.jpg","prospectos/panaderia-prueba-2abfd3/img/car3.jpg","prospectos/panaderia-prueba-2abfd3/img/car4.jpg","prospectos/panaderia-prueba-2abfd3/img/concha.jpg","prospectos/panaderia-prueba-2abfd3/img/mejorantes.jpg","prospectos/panaderia-prueba-2abfd3/img/encuesta.jpg","prospectos/panaderia-prueba-2abfd3/img/masa.jpg","prospectos/panaderia-prueba-2abfd3/img/budin.jpg","prospectos/panaderia-prueba-2abfd3/img/fila.jpg","prospectos/panaderia-prueba-2abfd3/img/qr-agenda.svg","prospectos/panaderia-prueba-2abfd3/datos.js"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const nav = e.request.mode === 'navigate';
  // Con internet: red primero para la página y los datos (siempre lo último); sin internet: lo guardado.
  // Imágenes: lo guardado primero.
  const isImg = /\.(jpe?g|png|svg|webp)$/i.test(new URL(e.request.url).pathname);
  if (isImg) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
    return;
  }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(nav ? 'index.html' : e.request, cp)); }
    return r;
  }).catch(() => caches.match(nav ? 'index.html' : e.request, { ignoreSearch: true })));
});
