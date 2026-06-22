const CACHE_NAME = "work-diary-v3";
const ASSETS = ["./index.html", "./manifest.json", "./icon.svg", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){ return cache.addAll(ASSETS); })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE_NAME; }).map(function(k){ return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

// Network-first: always try to fetch the latest version first, so updates you
// upload to your hosting show up the next time the app is reloaded — no
// uninstall/reinstall needed. Falls back to the cached copy only when offline.
self.addEventListener("fetch", function(event){
  event.respondWith(
    fetch(event.request).then(function(resp){
      var copy = resp.clone();
      caches.open(CACHE_NAME).then(function(cache){
        try{ cache.put(event.request, copy); }catch(e){}
      });
      return resp;
    }).catch(function(){
      return caches.match(event.request);
    })
  );
});
