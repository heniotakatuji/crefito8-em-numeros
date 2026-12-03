/* Service worker do app "CREFITO-8 em Números" (GitHub Pages).
   Página: rede primeiro (números do dia), cópia guardada quando não há internet.
   Ícones, manifesto e fontes: cópia guardada primeiro, atualizada em segundo plano. */
const CACHE = "crefito8-em-numeros-v1";
const BASICOS = ["./", "./manifest.webmanifest", "./icones/icone-192.png", "./icones/icone-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(nomes => Promise.all(nomes.filter(n => n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req, { cache: "no-store" })
      .then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put("./", copia)); return r; })
      .catch(() => caches.match("./")));
    return;
  }
  const url = new URL(req.url);
  const fonte = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== location.origin && !fonte) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(req).then(guardada => {
    const rede = fetch(req).then(r => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; })
      .catch(() => guardada);
    return guardada || rede;
  })));
});
