/* Service worker de la demo (mismo esquema que Enzo): funciona sin internet o con mala señal.
   - Página: pide la versión nueva a la red; si tarda más de 2.5 s o falla, abre la copia guardada.
     Lo que llegue de la red se guarda igual para la siguiente vez.
   - Datos e imágenes: la copia guardada al instante (se actualiza en segundo plano).
   VERSION y PRECACHE los escribe publicar.mjs. */
const VERSION = '20261211003309';
const PRECACHE = ["./","index.html","manifest.json","icono-180.png","icono-192.png","icono-512.png","prospectos/lista.js","prospectos/abogados-galvan-a191df/img/anillo.jpg","prospectos/abogados-galvan-a191df/img/kit0.jpg","prospectos/abogados-galvan-a191df/img/kit1.jpg","prospectos/abogados-galvan-a191df/img/kit2.jpg","prospectos/abogados-galvan-a191df/img/kit3.jpg","prospectos/abogados-galvan-a191df/img/kit4.jpg","prospectos/abogados-galvan-a191df/img/kit5.jpg","prospectos/abogados-galvan-a191df/img/kit6.jpg","prospectos/abogados-galvan-a191df/img/senal.jpg","prospectos/abogados-galvan-a191df/img/lonchera.jpg","prospectos/abogados-galvan-a191df/img/busq0.jpg","prospectos/abogados-galvan-a191df/img/busq1.jpg","prospectos/abogados-galvan-a191df/img/busq2.jpg","prospectos/abogados-galvan-a191df/img/busq3.jpg","prospectos/abogados-galvan-a191df/img/busq4.jpg","prospectos/abogados-galvan-a191df/img/busq5.jpg","prospectos/abogados-galvan-a191df/img/busq6.jpg","prospectos/abogados-galvan-a191df/img/pastel.jpg","prospectos/abogados-galvan-a191df/img/mensajito.jpg","prospectos/abogados-galvan-a191df/img/cepillos.jpg","prospectos/abogados-galvan-a191df/img/dic5.jpg","prospectos/abogados-galvan-a191df/img/cover-inicio.jpg","prospectos/abogados-galvan-a191df/img/inicio-1.jpg","prospectos/abogados-galvan-a191df/img/inicio-2.jpg","prospectos/abogados-galvan-a191df/img/inicio-3.jpg","prospectos/abogados-galvan-a191df/img/inicio-4.jpg","prospectos/abogados-galvan-a191df/img/cover-divorcio.jpg","prospectos/abogados-galvan-a191df/img/divorcio-1.jpg","prospectos/abogados-galvan-a191df/img/divorcio-2.jpg","prospectos/abogados-galvan-a191df/img/divorcio-3.jpg","prospectos/abogados-galvan-a191df/img/divorcio-4.jpg","prospectos/abogados-galvan-a191df/img/divorcio-5.jpg","prospectos/abogados-galvan-a191df/img/cover-pension.jpg","prospectos/abogados-galvan-a191df/img/pension-1.jpg","prospectos/abogados-galvan-a191df/img/pension-2.jpg","prospectos/abogados-galvan-a191df/img/pension-3.jpg","prospectos/abogados-galvan-a191df/img/pension-4.jpg","prospectos/abogados-galvan-a191df/img/pension-5.jpg","prospectos/abogados-galvan-a191df/img/pension-6.jpg","prospectos/abogados-galvan-a191df/img/cover-custodia.jpg","prospectos/abogados-galvan-a191df/img/custodia-1.jpg","prospectos/abogados-galvan-a191df/img/custodia-2.jpg","prospectos/abogados-galvan-a191df/img/custodia-3.jpg","prospectos/abogados-galvan-a191df/img/custodia-4.jpg","prospectos/abogados-galvan-a191df/img/custodia-5.jpg","prospectos/abogados-galvan-a191df/img/cover-kit.jpg","prospectos/abogados-galvan-a191df/img/kit-1.jpg","prospectos/abogados-galvan-a191df/img/kit-2.jpg","prospectos/abogados-galvan-a191df/img/kit-3.jpg","prospectos/abogados-galvan-a191df/img/kit-4.jpg","prospectos/abogados-galvan-a191df/img/kit-5.jpg","prospectos/abogados-galvan-a191df/img/kit-6.jpg","prospectos/abogados-galvan-a191df/img/kit-7.jpg","prospectos/abogados-galvan-a191df/img/cover-dudas.jpg","prospectos/abogados-galvan-a191df/img/dudas-1.jpg","prospectos/abogados-galvan-a191df/img/dudas-2.jpg","prospectos/abogados-galvan-a191df/img/dudas-3.jpg","prospectos/abogados-galvan-a191df/img/dudas-4.jpg","prospectos/abogados-galvan-a191df/img/dudas-5.jpg","prospectos/abogados-galvan-a191df/img/dudas-6.jpg","prospectos/abogados-galvan-a191df/img/fb-portada.jpg","prospectos/abogados-galvan-a191df/img/ig01.jpg","prospectos/abogados-galvan-a191df/img/ig02.jpg","prospectos/abogados-galvan-a191df/img/ig03.jpg","prospectos/abogados-galvan-a191df/img/ig04.jpg","prospectos/abogados-galvan-a191df/img/ig05.jpg","prospectos/abogados-galvan-a191df/img/ig06.jpg","prospectos/abogados-galvan-a191df/img/ig07.jpg","prospectos/abogados-galvan-a191df/img/ig08.jpg","prospectos/abogados-galvan-a191df/img/ig09.jpg","prospectos/abogados-galvan-a191df/img/ig10.jpg","prospectos/abogados-galvan-a191df/img/ig11.jpg","prospectos/abogados-galvan-a191df/img/ig12.jpg","prospectos/abogados-galvan-a191df/img/avatar.jpg","prospectos/abogados-galvan-a191df/img/hl-maps.jpg","prospectos/abogados-galvan-a191df/img/hl-clientes.jpg","prospectos/abogados-galvan-a191df/img/hl-web.jpg","prospectos/abogados-galvan-a191df/img/qr-agenda.svg","prospectos/abogados-galvan-a191df/datos.js","prospectos/dental-pacifico-8c373f/img/caries-1.jpg","prospectos/dental-pacifico-8c373f/img/cita-1.jpg","prospectos/dental-pacifico-8c373f/img/cita-2.jpg","prospectos/dental-pacifico-8c373f/img/cita-3.jpg","prospectos/dental-pacifico-8c373f/img/cita-4.jpg","prospectos/dental-pacifico-8c373f/img/cita-5.jpg","prospectos/dental-pacifico-8c373f/img/rosca-1.jpg","prospectos/dental-pacifico-8c373f/img/hilo-1.jpg","prospectos/dental-pacifico-8c373f/img/mitos-1.jpg","prospectos/dental-pacifico-8c373f/img/mitos-2.jpg","prospectos/dental-pacifico-8c373f/img/mitos-3.jpg","prospectos/dental-pacifico-8c373f/img/mitos-4.jpg","prospectos/dental-pacifico-8c373f/img/mitos-5.jpg","prospectos/dental-pacifico-8c373f/img/mapa-1.jpg","prospectos/dental-pacifico-8c373f/img/encias-1.jpg","prospectos/dental-pacifico-8c373f/img/dic-1.jpg","prospectos/dental-pacifico-8c373f/img/urgencia-1.jpg","prospectos/dental-pacifico-8c373f/img/urgencia-2.jpg","prospectos/dental-pacifico-8c373f/img/urgencia-3.jpg","prospectos/dental-pacifico-8c373f/img/urgencia-4.jpg","prospectos/dental-pacifico-8c373f/img/urgencia-5.jpg","prospectos/dental-pacifico-8c373f/img/cepillo-1.jpg","prospectos/dental-pacifico-8c373f/img/bebe-1.jpg","prospectos/dental-pacifico-8c373f/img/resenas-1.jpg","prospectos/dental-pacifico-8c373f/img/cover-inicio.jpg","prospectos/dental-pacifico-8c373f/img/inicio-1.jpg","prospectos/dental-pacifico-8c373f/img/inicio-2.jpg","prospectos/dental-pacifico-8c373f/img/inicio-3.jpg","prospectos/dental-pacifico-8c373f/img/inicio-4.jpg","prospectos/dental-pacifico-8c373f/img/cover-cita.jpg","prospectos/dental-pacifico-8c373f/img/b-cita-1.jpg","prospectos/dental-pacifico-8c373f/img/b-cita-2.jpg","prospectos/dental-pacifico-8c373f/img/b-cita-3.jpg","prospectos/dental-pacifico-8c373f/img/b-cita-4.jpg","prospectos/dental-pacifico-8c373f/img/cover-urgencias.jpg","prospectos/dental-pacifico-8c373f/img/urgencias-1.jpg","prospectos/dental-pacifico-8c373f/img/urgencias-2.jpg","prospectos/dental-pacifico-8c373f/img/urgencias-3.jpg","prospectos/dental-pacifico-8c373f/img/urgencias-4.jpg","prospectos/dental-pacifico-8c373f/img/cover-cuidado.jpg","prospectos/dental-pacifico-8c373f/img/cuidado-1.jpg","prospectos/dental-pacifico-8c373f/img/cuidado-2.jpg","prospectos/dental-pacifico-8c373f/img/cuidado-3.jpg","prospectos/dental-pacifico-8c373f/img/cuidado-4.jpg","prospectos/dental-pacifico-8c373f/img/cover-dudas.jpg","prospectos/dental-pacifico-8c373f/img/dudas-1.jpg","prospectos/dental-pacifico-8c373f/img/dudas-2.jpg","prospectos/dental-pacifico-8c373f/img/dudas-3.jpg","prospectos/dental-pacifico-8c373f/img/dudas-4.jpg","prospectos/dental-pacifico-8c373f/img/dudas-5.jpg","prospectos/dental-pacifico-8c373f/img/mapa.jpg","prospectos/dental-pacifico-8c373f/img/ig01.jpg","prospectos/dental-pacifico-8c373f/img/ig02.jpg","prospectos/dental-pacifico-8c373f/img/ig03.jpg","prospectos/dental-pacifico-8c373f/img/ig04.jpg","prospectos/dental-pacifico-8c373f/img/ig05.jpg","prospectos/dental-pacifico-8c373f/img/ig06.jpg","prospectos/dental-pacifico-8c373f/img/ig07.jpg","prospectos/dental-pacifico-8c373f/img/ig08.jpg","prospectos/dental-pacifico-8c373f/img/ig10.jpg","prospectos/dental-pacifico-8c373f/img/ig11.jpg","prospectos/dental-pacifico-8c373f/img/ig12.jpg","prospectos/dental-pacifico-8c373f/img/avatar.jpg","prospectos/dental-pacifico-8c373f/img/qr-agenda.svg","prospectos/dental-pacifico-8c373f/datos.js","prospectos/panaderia-prueba-2abfd3/img/rosca.jpg","prospectos/panaderia-prueba-2abfd3/img/car1.jpg","prospectos/panaderia-prueba-2abfd3/img/car2.jpg","prospectos/panaderia-prueba-2abfd3/img/car3.jpg","prospectos/panaderia-prueba-2abfd3/img/car4.jpg","prospectos/panaderia-prueba-2abfd3/img/concha.jpg","prospectos/panaderia-prueba-2abfd3/img/mejorantes.jpg","prospectos/panaderia-prueba-2abfd3/img/encuesta.jpg","prospectos/panaderia-prueba-2abfd3/img/masa.jpg","prospectos/panaderia-prueba-2abfd3/img/budin.jpg","prospectos/panaderia-prueba-2abfd3/img/fila.jpg","prospectos/panaderia-prueba-2abfd3/img/qr-agenda.svg","prospectos/panaderia-prueba-2abfd3/datos.js"];
const ESPERA_RED = 2500;

self.addEventListener('install', e => {
  // cache:'reload' = ignorar la caché de 10 min de GitHub Pages al guardar la versión nueva
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const guardada = req => caches.match(req, { ignoreSearch: true })
  .then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : undefined));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;

  // Todo menos la página (datos, imágenes, íconos): la copia guardada al instante; se actualiza en segundo plano.
  // La instalación de cada versión ya guarda todos sus archivos, así que la copia corresponde a la página.
  if (/\.(jpe?g|png|svg|webp)$/i.test(url.pathname)) {   // las imágenes no cambian: no se vuelven a bajar
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
    return;
  }
  if (e.request.mode !== 'navigate') {
    const fresca = fetch(e.request.url, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); }
      return r;
    });
    e.waitUntil(fresca.then(() => {}, () => {}));
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fresca));
    return;
  }

  const red = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request.mode === 'navigate' ? 'index.html' : e.request, copia)); }
    return r;
  });
  e.waitUntil(red.then(() => {}, () => {}));   // que termine de guardarse aunque ya hayamos respondido

  e.respondWith(new Promise(responder => {
    let listo = false;
    const usar = r => { if (!listo && r) { listo = true; responder(r); } };
    const reloj = setTimeout(() => guardada(e.request).then(usar), ESPERA_RED);   // mala señal → copia guardada
    red.then(r => { clearTimeout(reloj); usar(r); })
      .catch(() => {
        clearTimeout(reloj);
        guardada(e.request).then(r => { if (r) usar(r); else if (!listo) { listo = true; responder(Response.error()); } });
      });
  }));
});
