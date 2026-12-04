"use strict";

const CACHE_NAME = "scheda-palestra-v5";
const APP_SHELL = [
  "./index.html",
  "./styles.css",
  "./data.js",
  "./app.js",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./assets/exercises/abductor-1.webp",
  "./assets/exercises/bird-dog-1.webp",
  "./assets/exercises/chest-press-1.webp",
  "./assets/exercises/chest-press-2.webp",
  "./assets/exercises/curl-manubri.gif",
  "./assets/exercises/dead-bug-1.webp",
  "./assets/exercises/dead-bug-2.webp",
  "./assets/exercises/dumbbell-row-1.webp",
  "./assets/exercises/glute-bridge-1.webp",
  "./assets/exercises/glute-bridge-2.webp",
  "./assets/exercises/goblet-squat.gif",
  "./assets/exercises/hyperextension-1.webp",
  "./assets/exercises/hyperextension-2.webp",
  "./assets/exercises/incline-press-1.webp",
  "./assets/exercises/incline-press-2.webp",
  "./assets/exercises/lat-machine-1.webp",
  "./assets/exercises/lateral-raise-1.webp",
  "./assets/exercises/lateral-raise-2.webp",
  "./assets/exercises/leg-curl-1.webp",
  "./assets/exercises/leg-curl-2.webp",
  "./assets/exercises/leg-extension-1.webp",
  "./assets/exercises/leg-press-1.webp",
  "./assets/exercises/plank-1.webp",
  "./assets/exercises/plank-2.webp",
  "./assets/exercises/pulley-basso-1.webp",
  "./assets/exercises/push-down-1.webp",
  "./assets/exercises/push-down-2.webp",
  "./assets/exercises/reverse-lunge-1.webp",
  "./assets/exercises/shoulder-press-1.webp",
  "./assets/exercises/shoulder-press-2.webp"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => {
          if (request.mode === "navigate") {
            return caches.match("./index.html");
          }
          return cached;
        });

      return cached || network;
    })
  );
});
