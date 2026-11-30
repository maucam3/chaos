// Guarda el juego en el cel para que funcione sin internet.
const CACHE = "chaos-v13";
const ARCHIVOS = ["./", "index.html", "estilo.css", "datos.js", "eventos.js", "motor.js", "tutorial.js", "app.js", "icono.svg", "icono-192.png", "icono-512.png", "icono-maskable.png", "manifest.webmanifest"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Primero intenta internet (para recibir cambios al momento); si no hay, usa lo guardado.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const mismo = new URL(e.request.url).origin === location.origin;
  e.respondWith(
    fetch(e.request, mismo ? { cache: "no-cache" } : undefined).then(r => {
      const copia = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
