/* ==========================================================================
   SERVICE WORKER — AYAM POTONG JOSJIS & BU IMAM (PWA v8.3 + OFFLINE PAGE)
   - App Shell, offline.html & gambar lokal dicache agar tetap bisa dibuka saat offline
   - Saat HP pembeli tanpa internet, halaman offline.html otomatis tampil dengan
     alamat lengkap & nomor telepon kedua lapak (tetap ada opsi buka katalog tersimpan)
   - Firebase Realtime Database & Gemini API SELALU ambil langsung dari jaringan
     agar harga terbaru, status BUKA/TUTUP/LIBUR, struk, & maintenance 100% live
   ========================================================================== */
const CACHE_NAME = "josjis-dual-pwa-v8.3";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./offline.html",
  "./manifest.json",
  "./css/style.css",
  "./js/data.js",
  "./js/firebase-sync.js",
  "./js/poster-gen.js",
  "./js/chatbot.js",
  "./js/app.js",
  "./images/favicon.png",
  "./images/icon-192.png",
  "./images/icon-512.png",
  "./images/icon-maskable-512.png",
  "./images/apple-touch-icon.png",
  "./images/logo-josjis.png",
  "./images/logo-bu-imam.png",
  "./images/hero-ayam.jpg"
];

const MEDIA_ASSETS = [
  "./images/ayam-karkas.jpg",
  "./images/dada-fillet.jpg",
  "./images/dada-utuh.jpg",
  "./images/paha-ayam.jpg",
  "./images/paha-fillet.jpg",
  "./images/sayap-ayam.jpg",
  "./images/ceker-ayam.jpg",
  "./images/hati-ampela.jpg",
  "./images/kulit-ayam.jpg",
  "./images/tulang-kerongkongan.jpg",
  "./images/kepala-ayam.jpg",
  "./images/usus-ayam.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(CORE_ASSETS);
      //* Pre-cache foto produk secara non-blocking agar instalasi tetap cepat
      await Promise.allSettled(MEDIA_ASSETS.map((url) => cache.add(url)));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  //* 1. Jangan pernah cache Firebase Realtime Database / Google API / WhatsApp / Maps
  if (
    url.hostname.includes("firebasedatabase.app") ||
    url.hostname.includes("firebaseio.com") ||
    url.hostname.includes("generativelanguage.googleapis.com") ||
    url.hostname.includes("maps.google.com") ||
    url.hostname.includes("wa.me") ||
    url.hostname.includes("whatsapp.com")
  ) {
    return;
  }

  const isSameOrigin = url.origin === self.location.origin;

  //* 2. Navigasi halaman (saat buka website / ikon aplikasi):
  //*    - Online: ambil versi terbaru dari jaringan lalu simpan ke cache
  //*    - Offline: langsung tampilkan offline.html (alamat lengkap & telepon kedua lapak),
  //*      kecuali jika pengguna memilih "Buka Katalog Tersimpan" (?catalog=offline)
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return networkRes;
        })
        .catch(() => {
          if (url.searchParams.get("catalog") === "offline") {
            return caches.match("./index.html").then((res) => res || caches.match("./offline.html"));
          }
          return caches.match("./offline.html").then((res) => res || caches.match("./index.html"));
        })
    );
    return;
  }

  //* 3. File kode lokal (JS/CSS/JSON/HTML non-navigasi): Network-First dengan fallback cache
  if (isSameOrigin && /\.(html|js|css|json)$/i.test(url.pathname)) {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return networkRes;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  //* 4. Gambar lokal & aset statis CDN: Cache-First dengan pembaruan latar
  if (isSameOrigin || /\.(woff2?|ttf|css|js|png|jpg|jpeg|webp)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const fetchPromise = fetch(req)
          .then((networkRes) => {
            if (networkRes && (networkRes.status === 200 || networkRes.type === "opaque")) {
              const copy = networkRes.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
            }
            return networkRes;
          })
          .catch(() => cached);

        return cached || fetchPromise;
      })
    );
  }
});
