/* ==========================================================================
   APP CONTROLLER v5 — AYAM POTONG JOSJIS (100% FIREBASE REALTIME DATABASE)
   - Tanpa LocalStorage & Tanpa XAMPP
   - Resep Makanan Olahan Ayam + Pesan Bahan via WA (Tanpa tanda seru)
   - Status Buka / Tutup / TUTUP LIBUR dari Panel Admin (sinkron ke Footer)
   - Laporan Pendapatan Omzet & Laba Bersih khusus Admin setelah Login
   - Grafik Harga 100% Sinkron Panel Admin & Tampilan Presisi HP
   ========================================================================== */
/* ==========================================================================
   ADMIN BIOMETRIC ENGINE (SIDIK JARI / FACE ID / WINDOWS HELLO — WEBAUTHN)
   - Menggunakan standar resmi browser WebAuthn (PublicKeyCredential)
   - Sidik jari diverifikasi langsung oleh chip keamanan HP/Laptop
   - Metadata perangkat tersinkron dengan Firebase agar bisa dicabut kapan saja
   ========================================================================== */
/* ==========================================================================
   ADMIN AUTH CRYPTO (SHA-256 + SALT — BEKERJA DI HTTPS, LOCALHOST & FILE://)
   ========================================================================== */
const AdminAuthCrypto = {
  _sha256Fallback(ascii) {
    const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = "";
    const words = [];
    const asciiBitLength = ascii.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += "\x80";
    while ((ascii.length % 64) - 56) ascii += "\x00";
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      words[i >> 2] = (words[i >> 2] || 0) | (j << ((3 - (i % 4)) * 8));
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength | 0;
    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] = i < 16 ? w[i] : (
            w[i - 16] +
            (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
            w[i - 7] +
            (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
          ) | 0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return result;
  },

  utf8BytesToBinaryString(str) {
    if (typeof TextEncoder !== "undefined") {
      const bytes = new TextEncoder().encode(str);
      let bin = "";
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return bin;
    }
    return unescape(encodeURIComponent(str));
  },

  async sha256(str) {
    const text = String(str || "");
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== "undefined") {
      try {
        const data = new TextEncoder().encode(text);
        const buf = await window.crypto.subtle.digest("SHA-256", data);
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
      } catch (e) {}
    }
    return this._sha256Fallback(this.utf8BytesToBinaryString(text));
  },

  generateSalt() {
    const arr = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr).map(b => b.toString(16).padStart(2, "0")).join("");
  },

  async hashPassword(password, salt) {
    return this.sha256(`${salt}:${password}`);
  }
};

const AdminBiometric = {
  STORAGE_KEY: "josjis_admin_biometrics_v1",
  AUTO_PROMPT_KEY: "josjis_admin_bio_autoprompt_v1",

  bufToBase64Url(buf) {
    const bytes = new Uint8Array(buf);
    let bin = "";
    for (let i = 0; i < bytes.byteLength; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },

  base64UrlToBuf(str) {
    const pad = "=".repeat((4 - (str.length % 4)) % 4);
    const b64 = (str + pad).replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  },

  detectDeviceLabel() {
    const ua = navigator.userAgent || "";
    if (/Android/i.test(ua)) return "HP Android Admin";
    if (/iPhone/i.test(ua)) return "iPhone Admin";
    if (/iPad/i.test(ua)) return "iPad Admin";
    if (/Windows/i.test(ua)) return "Laptop Windows Admin";
    if (/Macintosh|Mac OS/i.test(ua)) return "MacBook Admin";
    return "Perangkat Admin";
  },

  getLocalCredentials() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(x => x && x.id) : [];
    } catch (e) {
      return [];
    }
  },

  saveLocalCredentials(arr) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(Array.isArray(arr) ? arr : []));
    } catch (e) {}
  },

  isAutoPromptEnabled() {
    try {
      return localStorage.getItem(this.AUTO_PROMPT_KEY) === "true";
    } catch (e) {
      return false;
    }
  },

  setAutoPromptEnabled(val) {
    try {
      localStorage.setItem(this.AUTO_PROMPT_KEY, val ? "true" : "false");
    } catch (e) {}
  },

  async checkSupport() {
    if (!window.isSecureContext) {
      return {
        supported: false,
        reason: "Halaman belum dibuka melalui HTTPS atau localhost. Buka lewat link website (GitHub Pages / HTTPS) agar sensor sidik jari aktif."
      };
    }
    if (typeof window.PublicKeyCredential === "undefined" || !navigator.credentials) {
      return {
        supported: false,
        reason: "Browser ini belum mendukung fitur sidik jari (WebAuthn). Gunakan Chrome, Edge, atau Safari versi terbaru."
      };
    }
    try {
      const avail = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      if (!avail) {
        return {
          supported: false,
          reason: "Sensor sidik jari / kunci layar biometrik belum aktif di perangkat ini. Pastikan Sidik Jari / Face ID / Windows Hello sudah diaktifkan di pengaturan perangkat."
        };
      }
      return { supported: true, reason: "" };
    } catch (e) {
      return {
        supported: false,
        reason: "Tidak dapat memeriksa sensor sidik jari perangkat ini."
      };
    }
  },

  async register(deviceName) {
    const check = await this.checkSupport();
    if (!check.supported) throw new Error(check.reason);

    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const userId = new Uint8Array(16);
    crypto.getRandomValues(userId);

    const cleanName = (deviceName || "").trim() || this.detectDeviceLabel();
    const existing = this.getLocalCredentials();
    const excludeCredentials = existing.map(c => ({
      id: this.base64UrlToBuf(c.id),
      type: "public-key",
      transports: ["internal"]
    }));

    const cred = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: "Panel Admin Ayam Potong JOSJIS" },
        user: {
          id: userId,
          name: `${App.getAdminUsername()}_${Date.now()}`,
          displayName: `${App.getAdminUsername()} (${cleanName})`
        },
        pubKeyCredParams: [
          { type: "public-key", alg: -7 },
          { type: "public-key", alg: -257 }
        ],
        excludeCredentials,
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required",
          residentKey: "preferred"
        },
        timeout: 60000,
        attestation: "none"
      }
    });

    if (!cred || !cred.rawId) {
      throw new Error("Pendaftaran sidik jari dibatalkan.");
    }

    const credId = this.bufToBase64Url(cred.rawId);
    const record = {
      id: credId,
      deviceName: cleanName,
      registeredAt: App.formatNowWIB(),
      host: window.location.hostname || "localhost",
      username: App.getAdminUsername()
    };

    const next = [record, ...existing.filter(x => x.id !== credId)];
    this.saveLocalCredentials(next);
    return record;
  },

  async verify(allowedIds = null) {
    const check = await this.checkSupport();
    if (!check.supported) throw new Error(check.reason);

    let localCreds = this.getLocalCredentials();
    if (Array.isArray(allowedIds)) {
      const allowedSet = new Set(allowedIds);
      localCreds = localCreds.filter(c => allowedSet.has(c.id));
    }
    if (!localCreds.length) {
      throw new Error("Belum ada sidik jari aktif yang terdaftar di perangkat ini.");
    }

    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);

    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: localCreds.map(c => ({
          id: this.base64UrlToBuf(c.id),
          type: "public-key",
          transports: ["internal"]
        })),
        userVerification: "required",
        timeout: 60000
      }
    });

    if (!assertion || !assertion.rawId) {
      throw new Error("Verifikasi sidik jari gagal atau dibatalkan.");
    }
    const matchedId = this.bufToBase64Url(assertion.rawId);
    return localCreds.find(c => c.id === matchedId) || localCreds[0];
  }
};

/* ==========================================================================
   PWA MANAGER — REGISTRASI SERVICE WORKER & INSTALL APLIKASI (ANDROID & iOS)
   ========================================================================== */
const PWAManager = {
  deferredPrompt: null,
  DISMISS_KEY: "josjis_pwa_banner_dismissed_v2",

  isStandalone() {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
    );
  },

  isIOS() {
    const ua = navigator.userAgent || "";
    return /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  },

  isDismissed() {
    try {
      const ts = Number(localStorage.getItem(this.DISMISS_KEY) || 0);
      //* Jika ditutup, tidak munculkan banner atas selama 12 jam (tombol di navbar, hero & pop-up tetap tersedia)
      return ts > 0 && (Date.now() - ts) < 12 * 60 * 60 * 1000;
    } catch (e) {
      return false;
    }
  },

  markDismissed() {
    try {
      localStorage.setItem(this.DISMISS_KEY, String(Date.now()));
    } catch (e) {}
  },

  syncNetworkBanner() {
    const bar = document.getElementById("offlineNoticeBanner");
    if (bar) bar.classList.toggle("show", navigator.onLine === false);
  },

  init() {
    this.registerServiceWorker();
    this.syncNetworkBanner();
    window.addEventListener("offline", () => {
      this.syncNetworkBanner();
      if (typeof App !== "undefined") {
        App.showToast("Koneksi internet terputus. Info alamat & telepon kedua lapak tetap tersedia di halaman Offline.", "info");
      }
    });
    window.addEventListener("online", () => {
      this.syncNetworkBanner();
      if (typeof App !== "undefined") {
        App.showToast("Koneksi internet tersambung kembali. Memuat harga terbaru...", "ok");
        App.refreshFromFirebase(false);
      }
    });

    if (this.isStandalone()) {
      this.hideInstallUI();
      return;
    }

    //* Langsung tampilkan indikator & tombol Install Aplikasi sejak awal agar semua pengunjung tahu website bisa diinstal
    this.showInstallUI(this.isIOS(), false);

    //* Android / Chrome / Edge Desktop native 1-klik install prompt
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.showInstallUI(false, true);
    });

    window.addEventListener("appinstalled", () => {
      this.deferredPrompt = null;
      this.hideInstallUI();
      if (typeof App !== "undefined") {
        App.closeModal("iosInstallModal");
        App.showToast("Aplikasi Ayam Potong JOSJIS berhasil dipasang di layar utama HP Anda.");
      }
    });
  },

  registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    const okOrigin =
      window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    if (!okOrigin) return;

    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./service-worker.js", { scope: "./" })
        .then((reg) => {
          reg.addEventListener("updatefound", () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                newWorker.postMessage({ type: "SKIP_WAITING" });
              }
            });
          });
        })
        .catch(() => {});
    });
  },

  showInstallUI(isIosMode = false, nativeReady = false) {
    if (this.isStandalone()) return;
    const navBtn = document.getElementById("navInstallPwaBtn");
    const navLbl = document.getElementById("navInstallPwaLabel");
    const heroBtn = document.getElementById("heroInstallPwaBtn");
    const branchPromo = document.getElementById("branchPwaPromo");
    const branchBtn = document.getElementById("branchPwaInstallBtn");
    const banner = document.getElementById("pwaInstallBanner");
    const subTxt = document.getElementById("pwaInstallSubText");
    const actBtn = document.getElementById("pwaBannerActionBtn");
    const directBox = document.getElementById("pwaDirectReadyBox");

    if (navBtn) navBtn.style.display = "inline-flex";
    if (navLbl) navLbl.textContent = window.innerWidth <= 860 ? "App" : "Install App";
    if (heroBtn) heroBtn.style.display = "inline-flex";
    if (branchPromo) branchPromo.style.display = "flex";
    if (directBox) directBox.style.display = nativeReady ? "block" : "none";

    if (nativeReady) {
      if (subTxt) subTxt.textContent = "Siap dipasang 1 klik langsung ke layar utama HP Anda — cek harga ayam harian jadi super cepat!";
      if (actBtn) actBtn.innerHTML = '<i class="fa-solid fa-download"></i> Install Sekarang';
      if (branchBtn) branchBtn.innerHTML = '<i class="fa-solid fa-download"></i> Install Sekarang (1 Klik)';
    } else if (isIosMode) {
      if (subTxt) subTxt.textContent = "Bisa dipasang di layar utama iPhone tanpa App Store. Klik tombol untuk melihat panduan 3 langkah.";
      if (actBtn) actBtn.innerHTML = '<i class="fa-solid fa-arrow-up-from-bracket"></i> Cara Pasang iPhone';
      if (branchBtn) branchBtn.innerHTML = '<i class="fa-solid fa-mobile-screen-button"></i> Cara Pasang di iPhone';
    } else {
      if (subTxt) subTxt.textContent = "Simpan ke layar utama Android & iPhone (tanpa Play Store) agar buka katalog harga cukup 1 sentuhan.";
      if (actBtn) actBtn.innerHTML = '<i class="fa-solid fa-download"></i> Install Aplikasi';
      if (branchBtn) branchBtn.innerHTML = '<i class="fa-solid fa-download"></i> Install Aplikasi HP';
    }

    if (banner) {
      banner.classList.toggle("show", !this.isDismissed());
    }
  },

  hideInstallUI() {
    const navBtn = document.getElementById("navInstallPwaBtn");
    const heroBtn = document.getElementById("heroInstallPwaBtn");
    const branchPromo = document.getElementById("branchPwaPromo");
    const banner = document.getElementById("pwaInstallBanner");
    if (navBtn) navBtn.style.display = "none";
    if (heroBtn) heroBtn.style.display = "none";
    if (branchPromo) branchPromo.style.display = "none";
    if (banner) banner.classList.remove("show");
  },

  async triggerNativePrompt() {
    if (!this.deferredPrompt) return false;
    try {
      this.deferredPrompt.prompt();
      const choice = await this.deferredPrompt.userChoice;
      if (choice && choice.outcome === "accepted") {
        this.hideInstallUI();
        App.closeModal("iosInstallModal");
      }
      this.deferredPrompt = null;
      return true;
    } catch (e) {
      return false;
    }
  },

  async promptInstall() {
    if (this.isStandalone()) {
      App.showToast("Aplikasi Ayam JOSJIS sudah terpasang dan aktif di HP Anda.", "info");
      return;
    }

    //* Jika browser mendukung prompt install langsung (Android Chrome / Edge), langsung jalankan 1 klik!
    if (this.deferredPrompt) {
      const triggered = await this.triggerNativePrompt();
      if (triggered) return;
    }

    //* Jika tidak (mis. iPhone Safari, Mi Browser, atau dibuka dari dalam WhatsApp), tampilkan panduan visual Android/iPhone
    App.switchPwaGuideTab(this.isIOS() ? "ios" : "android");
    App.openModal("iosInstallModal");
  }
};

const App = {
  activeBranch: "ayah", //* "ayah" (JOSJIS No. 121 - Lengkap) | "mbah" (Bu Imam No. 97 - Khusus Telepon)
  hasChosenBranch: false,
  branches: { ayah: null, mbah: null },
  carts: { ayah: [], mbah: [] },
  state: null,
  isAdmin: false,
  selectedCategory: "Semua",
  selectedRecipeCategory: "Semua",
  currentDetailProductId: null,
  currentRecipeId: null,
  reviewRating: 5,
  reviewFilter: 0,
  receiptFilter: "all",
  receiptEditorItems: [],
  cart: [],
  lastKnownIncomingReceiptCount: null,
  tickerPaused: false,
  marketChart: null,
  revenueChart: null,
  _waLockUntil: 0,
  _lastWaOpenAt: 0,

  //* Cek apakah lapak yang sedang aktif adalah mode Khusus Telepon (Lapak Mbah)
  isPhoneOnlyBranch() {
    return this.activeBranch === "mbah" || Boolean(this.state?.store?.phoneOnly);
  },

  //* Ambil link tel: murni untuk panggilan 1-klik tanpa lewat ruang chat
  getTelHref(storeObj = null) {
    const st = storeObj || this.state?.store || DEFAULT_STORE;
    const raw = String(st.phoneDisplay || st.waNumber || "081231502778").replace(/[^0-9+]/g, "");
    return `tel:${raw}`;
  },

  isStoreClosedNow() {
    return this.getOperationalStatus().code !== "open";
  },

  //* Kunci Chat WA & Telepon saat Maintenance ATAU saat Lapak Tutup / Tutup Libur (waktu istirahat penjual)
  isContactBlocked() {
    return this.isPurchaseBlocked() || this.isStoreClosedNow();
  },

  notifyContactBlocked() {
    if (this.isPurchaseBlocked()) {
      return this.notifyMaintenanceBlocked();
    }
    const op = this.getOperationalStatus();
    const hours = this.state?.store?.hours || "06.00 – 11.00 WIB";
    const msg = op.code === "holiday"
      ? "Mohon maaf, lapak sedang TUTUP LIBUR. Chat WA & Telepon sementara dinonaktifkan untuk menghormati waktu istirahat penjual."
      : `Mohon maaf, lapak sedang TUTUP (waktu istirahat penjual). Chat WA & Telepon aktif kembali saat jam buka (${hours}).`;
    this.showToast(msg, "err");
    return msg;
  },

  //* Terapkan penguncian visual & blokir tautan tel: pada semua tombol Chat WA & Telepon saat lapak tutup
  applyContactLockUI() {
    const closedNow = this.isStoreClosedNow();
    const contactLocked = this.isContactBlocked();
    const telHref = this.getTelHref();

    document.querySelectorAll(".js-contact-btn").forEach(el => {
      el.classList.toggle("closed-locked", contactLocked);
      el.setAttribute("aria-disabled", contactLocked ? "true" : "false");
    });

    document.querySelectorAll(".js-call-link").forEach(a => {
      a.setAttribute("href", contactLocked ? "#lapak-tutup" : telHref);
    });
    const locTel = document.getElementById("locTelLink");
    if (locTel) {
      locTel.setAttribute("href", contactLocked ? "#lapak-tutup" : telHref);
    }

    const op = this.getOperationalStatus();
    const hours = this.state?.store?.hours || "06.00 – 11.00 WIB";
    const alertHtml = op.code === "holiday"
      ? `<strong>Lapak Sedang Tutup Libur:</strong> Layanan Chat WA &amp; Telepon sementara dinonaktifkan agar tidak mengganggu waktu istirahat penjual.`
      : `<strong>Lapak Sedang Tutup:</strong> Layanan Chat WA &amp; Telepon sementara dinonaktifkan agar tidak mengganggu waktu istirahat penjual. Aktif kembali saat jam buka (${hours}).`;

    ["detClosedAlert", "cartClosedAlert"].forEach(id => {
      const box = document.getElementById(id);
      if (box) box.classList.toggle("show", closedNow);
    });
    ["detClosedAlertText", "cartClosedAlertText"].forEach(id => {
      const txt = document.getElementById(id);
      if (txt) txt.innerHTML = alertHtml;
    });
  },

  handleCallLinkClick(e) {
    if (this.isContactBlocked()) {
      if (e) e.preventDefault();
      this.notifyContactBlocked();
      return false;
    }
    return true;
  },

  copyActivePhone() {
    if (this.isContactBlocked()) {
      this.notifyContactBlocked();
      return;
    }
    const raw = String(this.state?.store?.phoneDisplay || "").replace(/[^0-9+]/g, "");
    if (navigator.clipboard && raw) {
      navigator.clipboard.writeText(raw).catch(() => {});
    }
    this.showToast(`Nomor telepon ${this.state?.store?.phoneDisplay || raw} berhasil disalin.`, "info");
  },

  async init() {
    //* Siapkan state awal kedua lapak agar tampilan & pop-up pilih lapak langsung instan
    this.branches.ayah = FirebaseDB.createInitialState("ayah");
    this.branches.mbah = FirebaseDB.createInitialState("mbah");
    FirebaseDB.setActiveBranch(this.activeBranch);
    this.state = this.branches[this.activeBranch];
    this.cart = this.carts[this.activeBranch];

    this.populateSelects();
    this.startClock();
    PWAManager.init();
    this.setupMobileNavHighlight();
    this.renderAll();
    this.initMarketChart();

    //* Opsi A: Tampilkan pop-up Pilih Lapak (Pak Yadi vs Bu Imam) saat web pertama dibuka
    this.openBranchSelector(true);

    //* Ambil data terbaru kedua lapak secara paralel dari Firebase Realtime Database
    await this.refreshFromFirebase(false);

    //* Sinkron otomatis tiap 25 detik untuk pengunjung (berhenti sejenak saat Admin sedang mengedit modal)
    setInterval(() => {
      const adminOpen = document.getElementById("adminPanelModal")?.classList.contains("open");
      if (!adminOpen) this.refreshFromFirebase(false);
    }, 25000);

    //* Cek otomatis Struk Masuk terbaru tiap 12 detik khusus saat Admin login di Lapak Ayah
    setInterval(() => {
      if (this.isAdmin && !this.isPhoneOnlyBranch()) this.refreshReceiptsLive(false);
    }, 12000);
  },

  async refreshFromFirebase(showNotif = false) {
    try {
      const all = await FirebaseDB.loadAllBranches();
      if (all.ayah) this.branches.ayah = all.ayah;
      if (all.mbah) this.branches.mbah = all.mbah;
      this.state = this.branches[this.activeBranch];
      this.populateSelects();
      this.renderAll();
      this.updateMarketChart();
      this.updateBranchSelectorCards();
      this.saveOfflineContactsSnapshot();
      if (this.isAdmin && document.getElementById("adminPanelModal")?.classList.contains("open")) {
        this.renderAdminPanel();
      }
      if (showNotif) this.showToast("Data terbaru kedua lapak berhasil dimuat dari Firebase.", "info");
    } catch (err) {
      if (showNotif) this.showToast("Gagal terhubung ke Firebase: " + err.message, "err");
    }
  },

  // =========================================================================
  // OPSI A: POP-UP PILIH LAPAK & SWITCHER LAPAK (AYAH NO. 121 <-> MBAH NO. 97)
  // =========================================================================
  getOperationalStatusForStore(storeObj) {
    const s = storeObj || DEFAULT_STORE;
    const mode = s.openStatusMode || "auto";
    if (mode === "holiday") {
      return { code: "holiday", label: "TUTUP LIBUR", badgeClass: "badge badge-red", detail: s.holidayNote || "Lapak sedang tutup libur hari ini." };
    }
    if (mode === "open") {
      return { code: "open", label: "BUKA", badgeClass: "badge badge-green", detail: s.hours };
    }
    if (mode === "closed") {
      return { code: "closed", label: "TUTUP", badgeClass: "badge badge-red", detail: "Lapak sedang tutup sementara." };
    }
    const now = new Date();
    const curMin = now.getHours() * 60 + now.getMinutes();
    const openMin = this.parseTimeToMinutes(s.openHour, 6 * 60);
    const closeMin = this.parseTimeToMinutes(s.closeHour, 11 * 60);
    const isOpen = curMin >= openMin && curMin < closeMin;
    return {
      code: isOpen ? "open" : "closed",
      label: isOpen ? "BUKA" : "TUTUP",
      badgeClass: isOpen ? "badge badge-green" : "badge badge-red",
      detail: s.hours
    };
  },

  updateBranchSelectorCards() {
    const sAyah = this.branches.ayah?.store || DEFAULT_STORE;
    const sMbah = this.branches.mbah?.store || DEFAULT_STORE_MBAH;
    const opAyah = this.getOperationalStatusForStore(sAyah);
    const opMbah = this.getOperationalStatusForStore(sMbah);

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const fmtPhone = (st) => {
      const ow = (st.ownerName || "").trim();
      return (!ow || (st.phoneDisplay || "").toLowerCase().includes(ow.toLowerCase())) ? st.phoneDisplay : `${st.phoneDisplay} (${ow})`;
    };

    setTxt("pickNameAyah", sAyah.name);
    setTxt("pickAddrAyah", sAyah.address);
    setTxt("pickPhoneAyah", fmtPhone(sAyah));
    const stA = document.getElementById("pickStatusAyah");
    if (stA) { stA.textContent = opAyah.label; stA.className = opAyah.badgeClass; }
    const logoA = document.getElementById("pickLogoAyah");
    if (logoA && sAyah.logoImage) logoA.src = sAyah.logoImage;

    setTxt("pickNameMbah", sMbah.name);
    setTxt("pickAddrMbah", sMbah.address);
    setTxt("pickPhoneMbah", fmtPhone(sMbah));
    const stM = document.getElementById("pickStatusMbah");
    if (stM) { stM.textContent = opMbah.label; stM.className = opMbah.badgeClass; }
    const logoM = document.getElementById("pickLogoMbah");
    if (logoM && sMbah.logoImage) logoM.src = sMbah.logoImage;

    document.getElementById("branchCardAyah")?.classList.toggle("is-active", this.hasChosenBranch && this.activeBranch === "ayah");
    document.getElementById("branchCardMbah")?.classList.toggle("is-active", this.hasChosenBranch && this.activeBranch === "mbah");
  },

  openBranchSelector(isInitial = false) {
    this.updateBranchSelectorCards();
    const closeBtn = document.getElementById("branchPickerCloseBtn");
    if (closeBtn) closeBtn.style.display = isInitial ? "none" : "inline-flex";
    this.openModal("branchSelectorModal");
  },

  selectBranch(branchKey) {
    const key = branchKey === "mbah" ? "mbah" : "ayah";
    //* Simpan referensi keranjang cabang sebelumnya
    this.carts[this.activeBranch] = this.cart;
    this.activeBranch = key;
    this.hasChosenBranch = true;
    FirebaseDB.setActiveBranch(key);
    this.state = this.branches[key];
    this.cart = this.carts[key];
    this._lastOpCode = null;
    this.selectedCategory = "Semua";
    document.querySelectorAll("#categoryFilterPills .pill").forEach((el, idx) => el.classList.toggle("active", idx === 0));

    this.populateSelects();
    this.renderAll();
    this.updateMarketChart();
    this.closeModal("branchSelectorModal");

    const label = key === "mbah"
      ? `${this.state.store.name} (Lapak Mbah • Khusus Telepon Langsung)`
      : `${this.state.store.name} (Lapak Pak Yadi • Fitur Lengkap)`;
    this.showToast(`Aktif: ${label}`, "info");
  },

  switchAdminBranch(branchKey) {
    if (!this.isAdmin) return;
    const key = branchKey === "mbah" ? "mbah" : "ayah";
    this.carts[this.activeBranch] = this.cart;
    this.activeBranch = key;
    this.hasChosenBranch = true;
    FirebaseDB.setActiveBranch(key);
    this.state = this.branches[key];
    this.cart = this.carts[key];
    this._lastOpCode = null;

    //* Jika pindah ke Mbah saat berada di tab Struk atau Ulasan, arahkan otomatis ke tab Harga & Status
    if (key === "mbah") {
      const activeReceipt = document.getElementById("admTab_receipts")?.style.display !== "none";
      const activeReview = document.getElementById("admTab_reviews")?.style.display !== "none";
      if (activeReceipt || activeReview) {
        this.switchAdminTab("prices", document.getElementById("admTabBtn_prices"));
      }
    }

    this.populateSelects();
    this.renderAll();
    this.updateMarketChart();
    this.renderAdminPanel();
    this.showToast(
      key === "mbah"
        ? "Panel Admin beralih ke Lapak Mbah (Ayam Potong Bu Imam • No. 97)."
        : "Panel Admin beralih ke Lapak Ayah (Ayam Potong JOSJIS • No. 121).",
      "info"
    );
  },

  async persistToFirebase(successMsg = null) {
    try {
      await FirebaseDB.saveState(this.state);
      const stEl = document.getElementById("adminFirebaseStatus");
      if (stEl) {
        const jam = new Date().toLocaleTimeString("id-ID");
        stEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> Data tersimpan di Firebase (${jam} WIB)`;
      }
      if (successMsg) this.showToast(successMsg);
      return true;
    } catch (err) {
      this.showToast("Gagal menyimpan ke Firebase: " + err.message, "err");
      return false;
    }
  },

  fmtRp(n) {
    return "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
  },

  showToast(msg, type = "ok") {
    const stack = document.getElementById("toastStack");
    if (!stack) return;
    const el = document.createElement("div");
    el.className = "toast";
    if (type === "err") el.style.borderLeftColor = "#f43f5e";
    if (type === "info") el.style.borderLeftColor = "#38bdf8";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  },

  // =========================================================================
  // STATUS BUKA / TUTUP / TUTUP LIBUR (OTOMATIS SINKRON KE NAVBAR, HERO, LOKASI & FOOTER)
  // =========================================================================
  parseTimeToMinutes(hhmm, fallbackMin) {
    if (!hhmm || typeof hhmm !== "string" || !hhmm.includes(":")) return fallbackMin;
    const parts = hhmm.split(":");
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) || 0;
    if (isNaN(h)) return fallbackMin;
    return h * 60 + m;
  },

  getOperationalStatus() {
    const s = this.state?.store || DEFAULT_STORE;
    const mode = s.openStatusMode || "auto";

    if (mode === "holiday") {
      return {
        code: "holiday",
        label: "TUTUP LIBUR",
        badgeClass: "badge badge-red",
        detail: s.holidayNote || "Lapak sedang tutup libur hari ini."
      };
    }
    if (mode === "open") {
      return {
        code: "open",
        label: "BUKA",
        badgeClass: "badge badge-green",
        detail: s.hours
      };
    }
    if (mode === "closed") {
      return {
        code: "closed",
        label: "TUTUP",
        badgeClass: "badge badge-red",
        detail: "Lapak sedang tutup sementara."
      };
    }

    // Mode Otomatis berdasarkan openHour & closeHour
    const now = new Date();
    const curMin = now.getHours() * 60 + now.getMinutes();
    const openMin = this.parseTimeToMinutes(s.openHour, 5 * 60);
    const closeMin = this.parseTimeToMinutes(s.closeHour, 12 * 60);
    const isOpen = curMin >= openMin && curMin < closeMin;
    return {
      code: isOpen ? "open" : "closed",
      label: isOpen ? "BUKA" : "TUTUP",
      badgeClass: isOpen ? "badge badge-green" : "badge badge-red",
      detail: s.hours
    };
  },

  formatShortHour(hhmm, fallbackStr) {
    if (!hhmm || typeof hhmm !== "string" || !hhmm.includes(":")) return fallbackStr;
    const [hStr, mStr] = hhmm.split(":");
    const h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10) || 0;
    if (isNaN(h)) return fallbackStr;
    return m === 0 ? String(h) : `${h}.${String(m).padStart(2, "0")}`;
  },

  isProductAvailableNow(prod) {
    if (!prod) return false;
    const mode = this.state?.store?.stockAutoMode || "auto_close";
    if (mode === "auto_close") {
      const op = this.getOperationalStatus();
      if (op.code !== "open") return false;
    }
    return prod.available !== false;
  },

  applyOperationalStatusUI() {
    const s = this.state.store;
    const op = this.getOperationalStatus();

    // 1. Navbar & Mobile Clock Status Badges
    ["clockStatus", "mobileClockStatus", "footerStatusBadge"].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = op.label;
        el.className = op.badgeClass;
      }
    });

    // 2. Banner Tutup Libur & Banner Waktu Istirahat Penjual di bagian atas
    const hBanner = document.getElementById("holidayBanner");
    const hBannerTxt = document.getElementById("holidayBannerText");
    if (hBanner) {
      hBanner.classList.toggle("show", op.code === "holiday");
    }
    if (hBannerTxt) {
      const baseNote = s.holidayNote || "Lapak sedang tutup libur hari ini.";
      hBannerTxt.textContent = `${baseNote} • Layanan Chat WA & Telepon sementara dinonaktifkan untuk waktu istirahat penjual.`;
    }

    const cBanner = document.getElementById("closedRestBanner");
    const cBannerTxt = document.getElementById("closedRestBannerText");
    if (cBanner) {
      cBanner.classList.toggle("show", op.code === "closed");
    }
    if (cBannerTxt) {
      cBannerTxt.textContent = `Mohon maaf, lapak sedang tutup (waktu istirahat penjual). Layanan Chat WA & Telepon sementara dinonaktifkan hingga jam buka (${s.hours || "06.00 – 11.00 WIB"}).`;
    }

    // 3. Hero status badge (Gambar 3)
    const heroStatusBadge = document.getElementById("heroStatusBadge");
    if (heroStatusBadge) {
      const openShort = this.formatShortHour(s.openHour, "6");
      const closeShort = this.formatShortHour(s.closeHour, "11");
      const lapakDisp = (s.lapakName || s.name || "Ayam Potong").replace(/^lapak\s+/i, "").trim();
      if (op.code === "holiday") {
        heroStatusBadge.className = "badge badge-red";
        heroStatusBadge.innerHTML = `<i class="fa-solid fa-calendar-xmark"></i> TUTUP LIBUR — ${s.holidayNote}`;
      } else if (op.code === "open") {
        heroStatusBadge.className = "badge badge-green";
        heroStatusBadge.innerHTML = `<i class="fa-solid fa-circle-check"></i> Lapak ${lapakDisp} buka setiap hari mulai jam ${openShort} - ${closeShort} WIB`;
      } else {
        heroStatusBadge.className = "badge badge-red";
        heroStatusBadge.innerHTML = `<i class="fa-solid fa-clock"></i> Lapak ${lapakDisp} buka setiap hari mulai jam ${openShort} - ${closeShort} WIB`;
      }
    }

    // Jika status buka/tutup berubah dan mode stok otomatis aktif, langsung perbarui kartu produk & poster
    if (this._lastOpCode && this._lastOpCode !== op.code && (s.stockAutoMode || "auto_close") === "auto_close") {
      this._lastOpCode = op.code;
      this.renderGallery();
      if (this.state?.store?.posterTheme && PricePosterEngine.THEMES[this.state.store.posterTheme]) {
      PricePosterEngine.theme = this.state.store.posterTheme;
    }
    PricePosterEngine.renderAllPosters();
    } else {
      this._lastOpCode = op.code;
    }

    // 4. Location Status Badge
    const locBadge = document.getElementById("locStatusBadge");
    if (locBadge) {
      locBadge.className = op.badgeClass;
      locBadge.innerHTML = op.code === "holiday"
        ? `<i class="fa-solid fa-calendar-xmark"></i> TUTUP LIBUR`
        : op.code === "open"
          ? `<i class="fa-solid fa-circle-check"></i> Lapak Buka Sekarang`
          : `<i class="fa-solid fa-clock"></i> Lapak Sedang Tutup`;
    }

    // 5. FOOTER PALING BAWAH — SELALU IKUT TERGANTI JIKA JAM BUKA/TUTUP ATAU LIBUR BERUBAH
    const footerHours = document.getElementById("footerHoursInfo");
    if (footerHours) {
      if (op.code === "holiday") {
        footerHours.style.color = "#fb7185";
        footerHours.textContent = `STATUS: TUTUP LIBUR (${s.holidayNote}) • Jam Normal: ${s.hours}`;
      } else {
        footerHours.style.color = "var(--accent-gold)";
        footerHours.textContent = `Jam Operasional: ${s.hours} • Status Saat Ini: ${op.label}`;
      }
    }

    //* Sinkronkan penguncian tombol Chat WA & Telepon otomatis sesuai status buka/tutup
    this.applyContactLockUI();
  },

  // =========================================================================
  // MAINTENANCE MODE / WEB DALAM PERBAIKAN (HIDUP / MATI DARI PANEL ADMIN)
  // =========================================================================
  isMaintenanceActive() {
    return Boolean(this.state?.store?.maintenanceEnabled);
  },

  isPurchaseBlocked() {
    return this.isMaintenanceActive() && !this.isAdmin;
  },

  notifyMaintenanceBlocked() {
    const msg = this.state?.store?.maintenanceMessage || "Website sedang dalam perbaikan. Pemesanan sementara dinonaktifkan.";
    this.showToast("Web dalam perbaikan: pemesanan sementara dinonaktifkan.", "err");
    return msg;
  },

  applyMaintenanceUI() {
    const s = this.state?.store || DEFAULT_STORE;
    const active = Boolean(s.maintenanceEnabled);
    const mode = s.maintenanceMode || "catalog_only";
    const msg = s.maintenanceMessage || DEFAULT_STORE.maintenanceMessage;
    const est = s.maintenanceEstimate || "Segera kembali normal";

    // 1. Top Maintenance Banner
    const banner = document.getElementById("maintenanceBanner");
    const bannerTxt = document.getElementById("maintenanceBannerText");
    const bannerAdminBtn = document.getElementById("maintBannerAdminBtn");
    if (banner) {
      banner.classList.toggle("show", active);
    }
    if (bannerTxt) {
      const modeLabel = mode === "full_lock" ? "[Mode Kunci Penuh — Hanya Admin Dapat Melihat Web]" : "";
      bannerTxt.textContent = `${msg} ${est ? "(Estimasi: " + est + ")" : ""} ${this.isAdmin && mode === "full_lock" ? modeLabel : ""}`.trim();
    }
    if (bannerAdminBtn) {
      bannerAdminBtn.style.display = (active && this.isAdmin) ? "inline-flex" : "none";
    }

    // 2. Full-Screen Maintenance Lock Overlay (Blocks non-admin visitors when mode === "full_lock")
    const overlay = document.getElementById("maintenanceOverlay");
    const showFullLock = active && mode === "full_lock" && !this.isAdmin;
    if (overlay) {
      overlay.classList.toggle("open", showFullLock);
    }
    document.body.style.overflow = showFullLock ? "hidden" : "";
    const ovMsg = document.getElementById("maintOverlayMessage");
    const ovEst = document.getElementById("maintOverlayEstimate");
    const ovStore = document.getElementById("maintOverlayStore");
    if (ovMsg) ovMsg.textContent = msg;
    if (ovEst) ovEst.textContent = est;
    if (ovStore) ovStore.textContent = s.name || "Ayam Potong JOSJIS";

    // 3. Visually lock all order/buy/review buttons for non-admin visitors when Maintenance is active
    const lockOrderUI = active && !this.isAdmin;
    document.querySelectorAll(".js-order-btn").forEach(btn => {
      btn.classList.toggle("maintenance-locked", lockOrderUI);
    });

    const detAlert = document.getElementById("detMaintenanceAlert");
    if (detAlert) {
      detAlert.classList.toggle("show", lockOrderUI);
    }

    // 4. Update Admin Tab Badge & Card
    const tabBadge = document.getElementById("admMaintTabBadge");
    if (tabBadge) {
      tabBadge.textContent = active ? "ON" : "OFF";
      tabBadge.className = active ? "badge badge-red" : "badge badge-green";
    }
    this.applyContactLockUI();
  },

  renderMaintenanceAdminUI() {
    const s = this.state.store;
    const active = Boolean(s.maintenanceEnabled);
    const mode = s.maintenanceMode || "catalog_only";

    const card = document.getElementById("admMaintStatusCard");
    const badge = document.getElementById("admMaintStatusBadge");
    const desc = document.getElementById("admMaintStatusDesc");
    const qBtn = document.getElementById("admMaintQuickToggleBtn");

    if (card) card.classList.toggle("is-active", active);
    if (badge) {
      badge.textContent = active
        ? (mode === "full_lock" ? "AKTIF (KUNCI PENUH)" : "AKTIF (TIDAK BISA BELI)")
        : "NONAKTIF (WEB NORMAL)";
      badge.className = active ? "badge badge-red" : "badge badge-green";
    }
    if (desc) {
      desc.textContent = active
        ? (mode === "full_lock"
            ? "Pengunjung tidak dapat mengakses isi web dan hanya melihat layar Web Dalam Perbaikan."
            : "Pengunjung tetap dapat mengakses web & melihat harga, tetapi tombol beli/WA dan ulasan dinonaktifkan.")
        : "Website berjalan normal. Pelanggan dapat mengakses katalog dan memesan via WhatsApp.";
    }
    if (qBtn) {
      if (active) {
        qBtn.className = "btn btn-wa";
        qBtn.innerHTML = '<i class="fa-solid fa-power-off"></i> Matikan Maintenance';
      } else {
        qBtn.className = "btn btn-danger";
        qBtn.innerHTML = '<i class="fa-solid fa-power-off"></i> Hidupkan Maintenance';
      }
    }

    const selEn = document.getElementById("setMaintEnabled");
    const selMd = document.getElementById("setMaintMode");
    const inpMsg = document.getElementById("setMaintMessage");
    const inpEst = document.getElementById("setMaintEstimate");
    if (selEn) selEn.value = active ? "true" : "false";
    if (selMd) selMd.value = mode;
    if (inpMsg) inpMsg.value = s.maintenanceMessage || DEFAULT_STORE.maintenanceMessage;
    if (inpEst) inpEst.value = s.maintenanceEstimate || "Segera kembali normal";
  },

  async toggleMaintenanceQuick() {
    if (!this.isAdmin) return;
    const nextState = !Boolean(this.state.store.maintenanceEnabled);
    this.state.store.maintenanceEnabled = nextState;
    const selMd = document.getElementById("setMaintMode");
    if (selMd) this.state.store.maintenanceMode = selMd.value;
    let ok = false;
    try {
      await FirebaseDB.patchStore({ maintenanceEnabled: this.state.store.maintenanceEnabled, maintenanceMode: this.state.store.maintenanceMode });
      this.showToast(nextState ? "Mode Maintenance DIHIDUPKAN dan tersimpan ke Firebase." : "Mode Maintenance DIMATIKAN. Website kembali normal.");
      ok = true;
    } catch (err) {
      this.showToast("Gagal menyimpan ke Firebase: " + err.message, "err");
    }
    if (ok) {
      this.applyMaintenanceUI();
      this.renderMaintenanceAdminUI();
    }
  },

  async saveMaintenanceSettings(e) {
    e.preventDefault();
    if (!this.isAdmin) return;
    this.state.store.maintenanceEnabled = document.getElementById("setMaintEnabled").value === "true";
    this.state.store.maintenanceMode = document.getElementById("setMaintMode").value;
    this.state.store.maintenanceMessage = document.getElementById("setMaintMessage").value.trim() || DEFAULT_STORE.maintenanceMessage;
    this.state.store.maintenanceEstimate = document.getElementById("setMaintEstimate").value.trim() || "Segera kembali normal";

    const ok = await this.persistToFirebase(
      this.state.store.maintenanceEnabled
        ? "Pengaturan Maintenance (AKTIF) disimpan ke Firebase."
        : "Pengaturan Maintenance (NONAKTIF) disimpan ke Firebase."
    );
    if (ok) {
      this.applyMaintenanceUI();
      this.renderMaintenanceAdminUI();
    }
  },

  startClock() {
    const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const update = () => {
      const now = new Date();
      const pad = n => String(n).padStart(2, "0");
      const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())} WIB`;
      const dateStr = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
      ["clockTime", "mobileClockTime"].forEach(id => { const e = document.getElementById(id); if (e) e.textContent = timeStr; });
      ["clockDate", "mobileClockDate"].forEach(id => { const e = document.getElementById(id); if (e) e.textContent = dateStr; });
      if (this.state) this.applyOperationalStatusUI();
    };
    update();
    setInterval(update, 1000);
  },

  setupMobileNavHighlight() {
    const links = document.querySelectorAll("#mobileBottomNav a");
    links.forEach(a => {
      a.addEventListener("click", () => {
        links.forEach(l => l.classList.remove("active"));
        a.classList.add("active");
      });
    });
  },

  // =========================================================================
  // IHSG TICKER & GRAFIK HARGA — 100% SINKRON PANEL ADMIN & FIREBASE
  // =========================================================================
  renderTicker() {
    const track = document.getElementById("ihsgTrack");
    if (!track) return;

    const items = this.state.products.map(p => `
      <span class="tick-chip mono">
        <span class="tick-code">${p.code}</span>
        <span>${this.fmtRp(p.price)}/kg</span>
      </span>
    `).join("");
    track.innerHTML = items + items;

    const idxEl = document.getElementById("ihsgIndexBadge");
    if (idxEl) {
      idxEl.textContent = "HARGA HARI INI";
    }
  },

  setTickerDir(dir) {
    const track = document.getElementById("ihsgTrack");
    if (!track) return;
    track.classList.remove("dir-alternate", "dir-rtl", "dir-ltr");
    track.classList.add(dir === "rtl" ? "dir-rtl" : dir === "ltr" ? "dir-ltr" : "dir-alternate");
    ["tDirAlt", "tDirRtl", "tDirLtr"].forEach(id => document.getElementById(id)?.classList.remove("active"));
    document.getElementById(dir === "rtl" ? "tDirRtl" : dir === "ltr" ? "tDirLtr" : "tDirAlt")?.classList.add("active");
  },

  toggleTickerPause() {
    this.tickerPaused = !this.tickerPaused;
    document.getElementById("ihsgTrack")?.classList.toggle("paused", this.tickerPaused);
    const btn = document.getElementById("tPause");
    if (btn) btn.innerHTML = this.tickerPaused ? '<i class="fa-solid fa-play"></i>' : '<i class="fa-solid fa-pause"></i>';
  },

  initMarketChart() {
    const ctx = document.getElementById("ihsgChartCanvas");
    if (!ctx || typeof Chart === "undefined") return;
    this.marketChart = new Chart(ctx, {
      type: "line",
      data: {
        labels: [],
        datasets: [{
          label: "Harga Admin (Rp/kg)",
          data: [],
          borderColor: "#10b981",
          backgroundColor: "rgba(16, 185, 129, 0.14)",
          borderWidth: 2.8,
          tension: 0.32,
          fill: true,
          pointRadius: 4.5,
          pointHoverRadius: 6,
          pointBackgroundColor: "#f59e0b",
          pointBorderColor: "#14161b",
          pointBorderWidth: 1.5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => "Harga: Rp " + Math.round(context.parsed.y).toLocaleString("id-ID") + " / kg"
            }
          }
        },
        scales: {
          x: {
            ticks: { color: "#9ca3af", font: { size: 10 }, maxRotation: 0 },
            grid: { color: "rgba(156,163,175,0.08)" }
          },
          y: {
            ticks: {
              color: "#9ca3af",
              font: { size: 10 },
              callback: v => window.innerWidth < 520
                ? "Rp " + (v / 1000).toFixed(0) + "rb"
                : "Rp " + Math.round(v).toLocaleString("id-ID")
            },
            grid: { color: "rgba(156,163,175,0.08)" }
          }
        }
      }
    });
    this.updateMarketChart();
  },

  updateMarketChart() {
    const sel = document.getElementById("chartProductSelect");
    if (!sel || !this.marketChart) return;
    const prod = this.state.products.find(p => p.id === sel.value) || this.state.products[0];
    if (!prod) return;

    const hist = Array.isArray(prod.priceHistory) && prod.priceHistory.length
      ? prod.priceHistory
      : [{ label: "Hari Ini", price: prod.price }];

    const prices = hist.map(h => Number(h.price));
    prices[prices.length - 1] = Number(prod.price);
    const labels = hist.map(h => h.label);

    const minVal = Math.min(...prices);
    const maxVal = Math.max(...prices);
    const pad = Math.max(1000, Math.round((maxVal - minVal) * 0.25 / 500) * 500);

    this.marketChart.data.labels = labels;
    this.marketChart.data.datasets[0].data = prices;
    this.marketChart.data.datasets[0].borderColor = "#10b981";
    this.marketChart.data.datasets[0].backgroundColor = "rgba(16,185,129,0.14)";
    this.marketChart.options.scales.y.suggestedMin = Math.max(0, minVal - pad);
    this.marketChart.options.scales.y.suggestedMax = maxVal + pad;
    this.marketChart.update();

    const st = document.getElementById("chartLiveStatus");
    if (st) {
      st.innerHTML = `${prod.code}: <span style="color:var(--accent-gold);">${this.fmtRp(prod.price)}/kg</span>`;
    }
  },

  // =========================================================================
  // RENDER ALL SECTIONS
  // =========================================================================
  populateSelects() {
    const chartSel = document.getElementById("chartProductSelect");
    const prevVal = chartSel?.value;
    if (chartSel) {
      chartSel.innerHTML = this.state.products.map(p => `<option value="${p.id}">${p.name} (${p.code})</option>`).join("");
      if (prevVal && this.state.products.some(p => p.id === prevVal)) chartSel.value = prevVal;
    }
    const revSel = document.getElementById("revProduct");
    if (revSel) {
      revSel.innerHTML = this.state.products.map(p => `<option value="${p.name}">${p.name}</option>`).join("");
    }
  },

  renderAll() {
    this.renderStoreInfo();
    this.applyBranchModeUI();
    this.applyOperationalStatusUI();
    this.applyMaintenanceUI();
    this.renderTicker();
    this.renderGallery();
    this.renderCartUI();
    this.renderRecipes();
    this.renderReviews();
    this.updateAdminButtonUI();
    this.updateReceiptBadges();
    this.updateBranchSelectorCards();
    PricePosterEngine.renderAllPosters();
  },

  renderStoreInfo() {
    const s = this.state.store;
    const isMbah = this.isPhoneOnlyBranch();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set("navStoreName", s.name.toUpperCase());
    set("locStoreName", s.name);
    set("locLapakSub", `Nama Lapak: ${s.lapakName || s.name} (Khusus Ayam Potong Horen)`);
    set("locAddress", s.address);
    const ownerStr = typeof s.ownerName === "string" ? s.ownerName.trim() : (isMbah ? "Bu Imam" : "Pak Yadi");
    const phoneLabel = (!ownerStr || (s.phoneDisplay || "").toLowerCase().includes(ownerStr.toLowerCase()))
      ? s.phoneDisplay
      : `${s.phoneDisplay} (${ownerStr})`;
    set("locPhone", phoneLabel);
    set("locHours", s.hours);
    set("locEmail", s.email || "");
    set("footerStoreName", s.name);
    set("footerStoreInfo", `${s.lapakName || s.name} • ${s.address} • ${isMbah ? "Telp" : "WA"}: ${phoneLabel}`);
    set(
      "heroOverlayDesc",
      isMbah
        ? `Khusus Telepon Langsung ${phoneLabel} (tidak menerima chat WA). Jika telepon belum terangkat, nomor Anda tercatat untuk ditelepon balik.`
        : `Pesan via WhatsApp ${phoneLabel} lalu ambil langsung di lapak — mohon maaf tidak menerima pengiriman.`
    );

    const heroImg = document.getElementById("heroMainImg");
    if (heroImg && s.heroImage) heroImg.src = s.heroImage;

    const logoSrc = s.logoImage || (isMbah ? "images/logo-bu-imam.png" : "images/logo-josjis.png");
    document.querySelectorAll(".brand-logo-img").forEach(imgEl => {
      if (imgEl.getAttribute("src") !== logoSrc) imgEl.src = logoSrc;
    });
    const fav = document.getElementById("siteFavicon");
    if (fav && s.logoImage && s.logoImage.startsWith("data:")) {
      fav.href = s.logoImage;
    }
    if (typeof PricePosterEngine !== "undefined" && PricePosterEngine.loadedSrc !== logoSrc) {
      PricePosterEngine.logoImg = null;
      PricePosterEngine.loadedSrc = logoSrc;
    }

    const safeTelHref = this.isContactBlocked() ? "#lapak-tutup" : this.getTelHref(s);
    const tel = document.getElementById("locTelLink");
    if (tel) tel.setAttribute("href", safeTelHref);
    document.querySelectorAll(".js-call-link").forEach(a => a.setAttribute("href", safeTelHref));

    const mLink = document.getElementById("locMapsLink");
    if (mLink && s.mapsLink) mLink.href = s.mapsLink;
    const mIframe = document.getElementById("locMapsIframe");
    if (mIframe && s.mapsEmbed && mIframe.getAttribute("src") !== s.mapsEmbed) {
      mIframe.src = s.mapsEmbed;
    }
  },

  //* Menyesuaikan tampilan antara Mode Lapak Ayah (Lengkap + WA) & Mode Lapak Mbah (Khusus Telepon Langsung)
  applyBranchModeUI() {
    const isMbah = this.isPhoneOnlyBranch();
    const s = this.state.store;
    const ownerStr = (s.ownerName || (isMbah ? "Bu Imam" : "Pak Yadi")).trim();
    const phoneDisp = s.phoneDisplay || (isMbah ? "0812-3150-2778" : "0857-3225-2033");
    const phoneWithOwner = ownerStr ? `${phoneDisp} (${ownerStr})` : phoneDisp;
    const show = (id, cond, displayMode = "block") => {
      const el = document.getElementById(id);
      if (el) el.style.display = cond ? displayMode : "none";
    };

    //* 1. Navbar switcher pill & buttons
    const navBranchBtn = document.getElementById("navBranchBtn");
    const navBranchLabel = document.getElementById("navBranchLabel");
    if (navBranchBtn) navBranchBtn.classList.toggle("is-mbah", isMbah);
    if (navBranchLabel) navBranchLabel.textContent = isMbah ? `Lapak: ${ownerStr || "Mbah"}` : `Lapak: ${ownerStr || "Pak Yadi"}`;

    show("navWaBtn", !isMbah, "inline-flex");
    show("navCallBtn", isMbah, "inline-flex");
    show("mobNavUlasan", !isMbah, "flex");

    const navCartLabel = document.getElementById("navCartLabel");
    const navCartIcon = document.getElementById("navCartIcon");
    if (navCartLabel) navCartLabel.textContent = isMbah ? "Hitung" : "Keranjang";
    if (navCartIcon) navCartIcon.className = isMbah ? "fa-solid fa-calculator" : "fa-solid fa-cart-shopping";

    //* 2. Top Notice Bar
    const noticeEl = document.getElementById("priceNoticeText");
    if (noticeEl) {
      noticeEl.innerHTML = isMbah
        ? `<strong>Khusus Lapak Mbah (${phoneDisp}):</strong> Pemesanan hanya lewat <strong>Telepon Langsung</strong> atau datang ke lapak • <strong>Mohon maaf tidak menerima chat WA &amp; tidak menerima pengiriman.</strong>`
        : `<strong>Info Lapak:</strong> Harga sewaktu-waktu bisa berubah mengikuti harga pasar • <strong>Mohon maaf tidak menerima pengiriman</strong> (pembeli datang langsung ke lapak).`;
    }

    //* 3. Hero section
    const heroTitle = document.getElementById("heroTitleHtml");
    const heroTag = document.getElementById("heroTagline");
    const heroOvTitle = document.getElementById("heroOverlayTitle");
    if (heroTitle) heroTitle.innerHTML = isMbah ? `LAPAK <span>${(ownerStr || "BU IMAM").toUpperCase()}</span>` : `DAGING <span>AYAM</span>`;
    if (heroTag) {
      heroTag.innerHTML = isMbah
        ? `Jual daging ayam potong horen segar pilihan langsung dari <strong>${s.name}</strong> (Gg. XVI No. 97). Lihat harga terbaru di bawah, lalu <strong>telepon langsung</strong> untuk memesan atau datang langsung ke lapak (tidak melayani chat WhatsApp).`
        : `Jual daging ayam potong horen segar pilihan langsung dari lapak <strong>${s.name} (${s.lapakName || s.name})</strong>. Klik tiap foto potongan ayam untuk melihat deskripsi, manfaat kesehatan, kandungan gizi lengkap, resep masakan, dan pesan langsung via WhatsApp dengan harga terbaru.`;
    }
    if (heroOvTitle) {
      heroOvTitle.textContent = isMbah
        ? `${s.name} — Segar, Halal & Pesan Langsung via Telepon`
        : `${s.name} — Segar, Higienis & Harga Transparan`;
    }
    show("heroWaBtn", !isMbah, "inline-flex");
    show("heroCallBtn", isMbah, "inline-flex");
    show("heroPosterLink", !isMbah, "inline-flex");
    show("heroOverlayCallBtn", isMbah, "inline-flex");
    const heroOvCall = document.getElementById("heroOverlayCallBtn");
    if (heroOvCall) heroOvCall.innerHTML = `<i class="fa-solid fa-phone"></i> ${phoneDisp}`;

    //* 4. Produk section subtitle
    const prodSub = document.getElementById("produkSectionSub");
    if (prodSub) {
      prodSub.innerHTML = isMbah
        ? `Klik foto untuk melihat <strong>Deskripsi &amp; Gizi</strong>, tekan <strong>Telepon</strong> untuk langsung menghubungi ${ownerStr}, atau <strong>+ Hitung</strong> untuk menghitung perkiraan belanja Anda.`
        : `Klik foto potongan ayam untuk melihat <strong>Deskripsi, Manfaat Kesehatan, Kandungan Gizi per 100g</strong>, dan langsung pesan via WhatsApp.`;
    }

    //* 5. Poster WA & Ulasan section (sembunyikan di mode Mbah agar bersih & bebas pesan tak terbaca)
    show("poster-wa", !isMbah, "flex");
    show("ulasan", !isMbah, "block");
    document.getElementById("grafikPosterGrid")?.classList.toggle("single-col", isMbah);

    //* 6. Lokasi section
    const locSub = document.getElementById("locSectionSub");
    if (locSub) {
      locSub.textContent = isMbah
        ? `Kunjungi langsung lapak ${s.name} di Ngagelrejo atau tekan tombol Telepon Langsung untuk memesan (tidak menerima chat WhatsApp).`
        : `Kunjungi langsung lapak kami di Ngagelrejo atau hubungi WhatsApp resmi untuk pemesanan cepat dengan harga terbaru.`;
    }
    show("mbahCallHighlightBanner", isMbah, "flex");
    const mbahBigPhone = document.getElementById("mbahBigPhoneDisplay");
    if (mbahBigPhone) mbahBigPhone.textContent = phoneWithOwner;

    const locPhoneLabel = document.getElementById("locPhoneLabel");
    if (locPhoneLabel) locPhoneLabel.textContent = isMbah ? "Nomor Telepon Langsung (Tanpa Chat WA):" : "Nomor Telepon / WhatsApp:";
    show("locEmailRow", Boolean((s.email || "").trim()), "flex");
    show("locWaBtn", !isMbah, "inline-flex");
    show("locCopyPhoneBtn", isMbah, "inline-flex");
    const locTel = document.getElementById("locTelLink");
    const locTelTxt = document.getElementById("locTelBtnText");
    if (locTel) {
      locTel.className = isMbah ? "btn btn-call js-order-btn js-contact-btn js-call-link" : "btn btn-gold js-order-btn js-contact-btn js-call-link";
    }
    if (locTelTxt) locTelTxt.textContent = isMbah ? "Telepon Langsung" : "Telepon";

    //* 7. Product Detail Modal
    show("detBuyerFieldsWrap", !isMbah, "grid");
    show("detCallDirectBtn", isMbah, "inline-flex");
    show("detBuyWABtn", !isMbah, "inline-flex");
    show("detShareCardBtn", !isMbah, "inline-flex");
    const detAddTxt = document.getElementById("detAddCartText");
    if (detAddTxt) detAddTxt.textContent = isMbah ? "+ Masukkan Daftar Hitung" : "+ Masukkan Keranjang";
    const detPickupNote = document.getElementById("detPickupNoteText");
    if (detPickupNote) {
      detPickupNote.innerHTML = isMbah
        ? `<strong>Khusus Telepon Langsung &amp; Ambil di Lapak:</strong> 1 klik tombol hijau langsung menelepon ${ownerStr} (${phoneDisp}) tanpa lewat chat WA.`
        : `<strong>Ambil Langsung di Lapak:</strong> Mohon maaf kami tidak menerima pengiriman.`;
    }

    //* 8. Sticky Cart / Estimator Bar & Modal
    const ctaLabel = document.getElementById("shopeeCartCtaLabel");
    const ctaIcon = document.getElementById("shopeeCartCtaIcon");
    if (ctaLabel) ctaLabel.textContent = isMbah ? "Lihat & Telepon" : "Checkout";
    if (ctaIcon) ctaIcon.className = isMbah ? "fa-solid fa-phone" : "fa-solid fa-bag-shopping";

    const cartTitle = document.getElementById("cartModalTitle");
    const cartIcon = document.getElementById("cartModalIcon");
    if (cartTitle) cartTitle.textContent = isMbah ? "Catatan & Hitung Belanja (Lapak Mbah)" : "Keranjang Belanja Ayam";
    if (cartIcon) cartIcon.className = isMbah ? "fa-solid fa-calculator" : "fa-solid fa-cart-shopping";

    show("cartMbahPhoneTip", isMbah, "flex");
    const tipNum = document.getElementById("cartMbahPhoneTipNum");
    if (tipNum) tipNum.textContent = phoneDisp;
    show("cartCheckoutBtn", !isMbah, "inline-flex");
    show("cartCallDirectBtn", isMbah, "inline-flex");
    const callDirTxt = document.getElementById("cartCallDirectText");
    if (callDirTxt) callDirTxt.textContent = `Telepon ${ownerStr} (${phoneDisp})`;

    //* 9. Floating buttons (Lapak Ayah: FiqBot + WA | Lapak Mbah: Floating Telepon Langsung)
    show("floatingStackAyah", !isMbah, "flex");
    show("floatingCallMbah", isMbah, "flex");
    if (isMbah && typeof FiqBotAI !== "undefined" && FiqBotAI.isOpen) {
      FiqBotAI.toggle();
    }
  },

  // =========================================================================
  // GALERI PRODUK & DETAIL MODAL
  // =========================================================================
  filterCategory(cat, btn) {
    this.selectedCategory = cat;
    document.querySelectorAll("#categoryFilterPills .pill").forEach(p => p.classList.remove("active"));
    if (btn) btn.classList.add("active");
    this.renderGallery();
  },

  renderGallery() {
    const grid = document.getElementById("productGalleryGrid");
    if (!grid) return;

    const list = this.state.products.filter(p => this.selectedCategory === "Semua" || p.category === this.selectedCategory);
    grid.innerHTML = list.map(p => {
      const isAvail = this.isProductAvailableNow(p);
      const statusBadge = isAvail
        ? `<span class="badge badge-green">Tersedia</span>`
        : `<span class="badge badge-red">Habis</span>`;

      const inCartKg = (this.cart || [])
        .filter(c => c.productId === p.id)
        .reduce((sum, c) => sum + (Number(c.qty) || 0), 0);

      const isMbah = this.isPhoneOnlyBranch();
      const telHref = this.getTelHref();
      const inCartBadge = inCartKg > 0
        ? `<div class="cart-in-pill mono"><i class="fa-solid ${isMbah ? "fa-calculator" : "fa-cart-shopping"}"></i> ${isMbah ? "Di Daftar Hitung" : "Di Keranjang"}: ${inCartKg} kg</div>`
        : "";

      const addBtnHtml = isAvail
        ? (isMbah
            ? `<a href="${telHref}" class="btn btn-call btn-sm js-order-btn js-contact-btn js-call-link" onclick="event.stopPropagation(); return App.handleCallLinkClick(event);">
                 <i class="fa-solid fa-phone"></i> Telepon
               </a>
               <button type="button" class="btn btn-gold btn-sm js-order-btn" onclick="event.stopPropagation(); App.quickAddToCart('${p.id}')">
                 <i class="fa-solid fa-plus"></i> Hitung
               </button>`
            : `<button type="button" class="btn btn-gold btn-sm js-order-btn" onclick="event.stopPropagation(); App.quickAddToCart('${p.id}')">
                 <i class="fa-solid fa-cart-plus"></i> + Keranjang
               </button>`)
        : `<button type="button" class="btn btn-ghost btn-sm" disabled style="opacity:0.5; cursor:not-allowed;" onclick="event.stopPropagation();">
             Stok Habis
           </button>`;

      return `
        <article class="cut-card" onclick="App.openProductDetail('${p.id}')">
          <div class="cut-img-box">
            <img src="${p.image}" alt="${p.name}" loading="lazy" />
            <div class="cut-hover-pill">
              <div class="cut-hover-circle">
                <i class="fa-solid fa-eye"></i>
                <span>Lihat Detail<br>& Gizi</span>
              </div>
            </div>
          </div>
          <div class="cut-meta">
            <div class="cut-top-line">
              <h3 class="cut-title">${p.name}</h3>
              <span class="cut-weight mono">${p.packageWeight}</span>
            </div>
            <div style="font-size:0.75rem; color:var(--text-muted);">
              Protein ${p.nutritionPer100g.protein} / 100g • Klik foto untuk gizi & rincian
            </div>
            ${inCartBadge}
            <div class="cut-price-row">
              <div class="cut-price mono">${this.fmtRp(p.price)}<small style="font-size:0.7rem; color:var(--text-muted);"> /kg</small></div>
              ${statusBadge}
            </div>
            <div class="cut-card-actions">
              ${addBtnHtml}
            </div>
          </div>
        </article>
      `;
    }).join("");
    this.applyMaintenanceUI();
  },

  openProductDetail(productId) {
    const p = this.state.products.find(x => x.id === productId);
    if (!p) return;
    this.currentDetailProductId = p.id;

    document.getElementById("detImg").src = p.image;
    document.getElementById("detCodeBadge").textContent = p.code;
    document.getElementById("detCategoryLabel").textContent = `Kategori: ${p.category}`;
    document.getElementById("detWeight").textContent = p.packageWeight;
    document.getElementById("detCodeText").textContent = p.code;
    document.getElementById("detCatText").textContent = p.category;
    document.getElementById("detHalalText").textContent = p.halal;

    const stEl = document.getElementById("detStockText");
    const isAvailNow = this.isProductAvailableNow(p);
    stEl.textContent = isAvailNow ? "TERSEDIA" : "HABIS";
    stEl.style.color = isAvailNow ? "#34d399" : "#fb7185";

    document.getElementById("detTitle").textContent = p.name;
    document.getElementById("detPrice").textContent = this.fmtRp(p.price);

    document.getElementById("detOrderQty").value = 1;
    const bNameInp = document.getElementById("detBuyerName");
    const bWaInp = document.getElementById("detBuyerWa");
    if (bNameInp) bNameInp.value = "";
    if (bWaInp) bWaInp.value = "";
    this.updateDetailSubtotal();

    document.getElementById("detDescription").textContent = p.description;
    document.getElementById("detBenefitsList").innerHTML = p.benefits.map(b => `
      <div class="benefit-item">
        <strong>${b.title}</strong>
        <p>${b.text}</p>
      </div>
    `).join("");

    document.getElementById("detNutriName").textContent = p.name;
    const n = p.nutritionPer100g;
    const nutriCards = [
      ["Energi / Kalori", n.kalori],
      ["Protein", n.protein],
      ["Lemak Total", n.lemak],
      ["Lemak Jenuh", n.lemakJenuh],
      ["Kolesterol", n.kolesterol],
      ["Karbohidrat", n.karbohidrat]
    ];
    document.getElementById("detNutritionGrid").innerHTML = nutriCards.map(([k, v]) => `
      <div class="nutri-card">
        <div class="nutri-label">${k}</div>
        <div class="nutri-val mono">${v}</div>
      </div>
    `).join("") + `
      <div class="nutri-card" style="grid-column:1 / -1;">
        <div class="nutri-label">Vitamin & Mineral Unggulan (per 100g)</div>
        <div style="font-size:0.9rem; font-weight:800; color:var(--accent-green); margin-top:3px;">${n.mineralUtama}</div>
      </div>
    `;

    this.switchDetailTab("desc");
    this.openModal("productDetailModal");
  },

  switchDetailTab(tab) {
    document.getElementById("tabBtnDesc").classList.toggle("active", tab === "desc");
    document.getElementById("tabBtnNutri").classList.toggle("active", tab === "nutri");
    document.getElementById("detTabDesc").style.display = tab === "desc" ? "block" : "none";
    document.getElementById("detTabNutri").style.display = tab === "nutri" ? "block" : "none";
  },

  updateDetailSubtotal() {
    const p = this.state.products.find(x => x.id === this.currentDetailProductId);
    if (!p) return;
    const qty = Math.max(0.5, Number(document.getElementById("detOrderQty")?.value) || 1);
    document.getElementById("detEstTotal").textContent = this.fmtRp(p.price * qty);
  },

  stepDetailQty(delta) {
    const inp = document.getElementById("detOrderQty");
    if (!inp) return;
    const cur = Number(inp.value) || 1;
    const next = Math.max(0.5, Math.round((cur + delta) * 10) / 10);
    inp.value = next;
    this.updateDetailSubtotal();
  },

  // =========================================================================
  // SISTEM KERANJANG BELANJA MULTI-ITEM ALA SHOPEE (OTOMATIS HITUNG HARGA)
  // =========================================================================
  addItemToCartInternal(productId, qty = 1, cut = "Sesuai Standar") {
    if (this.isPurchaseBlocked()) {
      this.notifyMaintenanceBlocked();
      return false;
    }
    const p = this.state.products.find(x => x.id === productId);
    if (!p) return false;
    if (!this.isProductAvailableNow(p)) {
      this.showToast(`Maaf, ${p.name} sedang habis saat ini.`, "err");
      return false;
    }

    const cleanQty = Math.max(0.5, Math.round((Number(qty) || 1) * 10) / 10);
    const cleanCut = cut || "Sesuai Standar";
    const key = `${p.id}__${cleanCut}`;

    const existing = this.cart.find(item => item.key === key);
    if (existing) {
      existing.qty = Math.round((existing.qty + cleanQty) * 10) / 10;
      existing.selected = true;
    } else {
      this.cart.push({
        key,
        productId: p.id,
        qty: cleanQty,
        cut: cleanCut,
        selected: true
      });
    }

    this.renderGallery();
    this.renderCartUI();
    return true;
  },

  quickAddToCart(productId) {
    const p = this.state.products.find(x => x.id === productId);
    if (!p) return;
    if (this.addItemToCartInternal(productId, 1, "Sesuai Standar")) {
      this.showToast(`${p.name} (1 kg) masuk ke ${this.isPhoneOnlyBranch() ? "daftar hitung" : "keranjang"}.`);
    }
  },

  addDetailToCart() {
    const p = this.state.products.find(x => x.id === this.currentDetailProductId);
    if (!p) return;
    const qty = Math.max(0.5, Number(document.getElementById("detOrderQty")?.value) || 1);
    const cut = document.getElementById("detOrderCut")?.value || "Sesuai Standar";
    if (this.addItemToCartInternal(p.id, qty, cut)) {
      this.closeModal("productDetailModal");
      this.showToast(`${p.name} (${qty} kg • ${cut}) masuk ke ${this.isPhoneOnlyBranch() ? "daftar hitung" : "keranjang"}.`);
    }
  },

  getResolvedCartItems() {
    return (this.cart || []).map(item => {
      const p = this.state.products.find(x => x.id === item.productId);
      if (!p) return null;
      const isAvail = this.isProductAvailableNow(p);
      const qty = Math.max(0.5, Number(item.qty) || 1);
      const subtotal = Math.round(p.price * qty);
      return {
        ...item,
        product: p,
        isAvail,
        qty,
        price: p.price,
        subtotal
      };
    }).filter(Boolean);
  },

  stepCartItemQty(key, delta) {
    const item = this.cart.find(x => x.key === key);
    if (!item) return;
    item.qty = Math.max(0.5, Math.round((item.qty + delta) * 10) / 10);
    this.renderGallery();
    this.renderCartUI();
  },

  updateCartItemQty(key, rawVal) {
    const item = this.cart.find(x => x.key === key);
    if (!item) return;
    const val = Number(rawVal);
    item.qty = !isNaN(val) && val >= 0.5 ? Math.round(val * 10) / 10 : 0.5;
    this.renderGallery();
    this.renderCartUI();
  },

  updateCartItemCut(key, newCut) {
    const item = this.cart.find(x => x.key === key);
    if (!item) return;
    const targetCut = newCut || "Sesuai Standar";
    const newKey = `${item.productId}__${targetCut}`;
    const duplicate = this.cart.find(x => x.key === newKey && x !== item);
    if (duplicate) {
      duplicate.qty = Math.round((duplicate.qty + item.qty) * 10) / 10;
      duplicate.selected = duplicate.selected || item.selected;
      this.cart = this.cart.filter(x => x !== item); this.carts[this.activeBranch] = this.cart;
    } else {
      item.cut = targetCut;
      item.key = newKey;
    }
    this.renderCartUI();
  },

  toggleCartItemSelect(key, checked) {
    const item = this.cart.find(x => x.key === key);
    if (!item) return;
    item.selected = Boolean(checked);
    this.renderCartUI();
  },

  toggleSelectAllCart(checked) {
    this.cart.forEach(item => {
      const p = this.state.products.find(x => x.id === item.productId);
      if (p && this.isProductAvailableNow(p)) {
        item.selected = Boolean(checked);
      } else {
        item.selected = false;
      }
    });
    this.renderCartUI();
  },

  removeCartItem(key) {
    this.cart = this.cart.filter(x => x.key !== key); this.carts[this.activeBranch] = this.cart;
    this.renderGallery();
    this.renderCartUI();
  },

  removeSelectedCartItems() {
    const before = this.cart.length;
    this.cart = this.cart.filter(x => !x.selected); this.carts[this.activeBranch] = this.cart;
    if (this.cart.length < before) {
      this.renderGallery();
      this.renderCartUI();
      this.showToast("Item terpilih dihapus dari keranjang.", "info");
    }
  },

  openCartModal() {
    this.renderCartUI();
    this.openModal("cartModal");
  },

  continueShoppingFromCart() {
    this.closeModal("cartModal");
    document.getElementById("produk")?.scrollIntoView({ behavior: "smooth" });
  },

  renderCartUI() {
    const resolved = this.getResolvedCartItems();
    const totalTypes = resolved.length;
    const activeSelected = resolved.filter(x => x.selected && x.isAvail);
    const selectedTypesCount = activeSelected.length;
    const selectedTotalKg = Math.round(activeSelected.reduce((s, x) => s + x.qty, 0) * 10) / 10;
    const selectedTotalPrice = activeSelected.reduce((s, x) => s + x.subtotal, 0);

    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setTxt("navCartBadge", totalTypes);
    setTxt("shopeeCartCount", selectedTypesCount);
    setTxt("shopeeCartBtnCount", selectedTypesCount);
    setTxt("shopeeCartSummary", `${selectedTypesCount} Dipilih dari ${totalTypes} Produk • ${selectedTotalKg} kg`);
    setTxt("shopeeCartTotal", this.fmtRp(selectedTotalPrice));

    const bar = document.getElementById("shopeeCartBar");
    if (bar) {
      bar.classList.toggle("show", totalTypes > 0);
    }

    setTxt("cartModalHeaderBadge", `${totalTypes} Produk`);
    setTxt("cartTotalTypesCount", totalTypes);
    setTxt("cartSelectedCount", selectedTypesCount);
    setTxt("cartSelectedWeight", `${selectedTotalKg} kg`);
    setTxt("cartTotalPrice", this.fmtRp(selectedTotalPrice));
    setTxt("cartCheckoutBtnCount", selectedTypesCount);

    const toolbar = document.getElementById("cartToolbar");
    const buyerSec = document.getElementById("cartBuyerSection");
    const footer = document.getElementById("cartModalFooter");
    const listWrap = document.getElementById("cartItemsList");
    const selectAllChk = document.getElementById("cartSelectAllChk");

    if (!listWrap) return;

    if (!totalTypes) {
      if (toolbar) toolbar.style.display = "none";
      if (buyerSec) buyerSec.style.display = "none";
      if (footer) footer.style.display = "none";
      listWrap.innerHTML = `
        <div style="text-align:center; padding:34px 16px;">
          <i class="fa-solid fa-cart-arrow-down" style="font-size:2.4rem; color:var(--text-soft); margin-bottom:10px;"></i>
          <h4 style="font-size:1rem; font-weight:800; margin-bottom:5px;">Keranjang Belanja Masih Kosong</h4>
          <p style="font-size:0.83rem; color:var(--text-muted); margin-bottom:14px;">Pilih berbagai potongan daging ayam horen segar terlebih dahulu untuk checkout sekaligus.</p>
          <button type="button" class="btn btn-gold btn-sm" onclick="App.continueShoppingFromCart()">
            <i class="fa-solid fa-drumstick-bite"></i> Pilih Potongan Ayam
          </button>
        </div>
      `;
      return;
    }

    const isMbah = this.isPhoneOnlyBranch();
    if (toolbar) toolbar.style.display = "flex";
    if (buyerSec) buyerSec.style.display = isMbah ? "none" : "block";
    if (footer) footer.style.display = "flex";

    const availItems = resolved.filter(x => x.isAvail);
    if (selectAllChk) {
      selectAllChk.checked = availItems.length > 0 && availItems.every(x => x.selected);
    }

    const cuts = ["Sesuai Standar", "Potong 4", "Potong 8", "Potong 12", "Fillet / Tanpa Tulang"];
    listWrap.innerHTML = resolved.map(item => {
      const p = item.product;
      const isChecked = item.selected && item.isAvail;
      const cutOpts = cuts.map(c => `<option value="${c}" ${c === item.cut ? "selected" : ""}>${c}</option>`).join("");
      const stockTag = item.isAvail
        ? `<span class="badge badge-green" style="font-size:0.65rem; padding:2px 8px;">Tersedia</span>`
        : `<span class="badge badge-red" style="font-size:0.65rem; padding:2px 8px;">Stok Habis</span>`;

      return `
        <div class="cart-item-card ${isChecked ? "is-selected" : ""}">
          <input type="checkbox" class="cart-item-chk" ${isChecked ? "checked" : ""} ${!item.isAvail ? "disabled" : ""} onchange="App.toggleCartItemSelect('${item.key}', this.checked)" />
          <img src="${p.image}" alt="${p.name}" class="cart-item-thumb" />
          <div class="cart-item-body">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
              <div>
                <div style="font-weight:800; font-size:0.92rem; line-height:1.25;">${p.name}</div>
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-top:3px;">
                  <span class="mono" style="font-size:0.78rem; color:var(--accent-gold); font-weight:700;">${this.fmtRp(item.price)} / kg</span>
                  ${stockTag}
                </div>
              </div>
              <button type="button" class="btn btn-danger btn-sm" style="padding:4px 8px; min-height:30px;" onclick="App.removeCartItem('${item.key}')" title="Hapus dari keranjang">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>

            <div class="cart-item-controls">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <div class="qty-stepper" style="width:124px;">
                  <button type="button" class="qty-step-btn" onclick="App.stepCartItemQty('${item.key}', -0.5)">−</button>
                  <input type="number" class="form-control mono" value="${item.qty}" min="0.5" step="0.5" onchange="App.updateCartItemQty('${item.key}', this.value)" />
                  <button type="button" class="qty-step-btn" onclick="App.stepCartItemQty('${item.key}', 0.5)">+</button>
                </div>
                <select class="form-control" style="width:auto; padding:6px 10px; font-size:0.78rem;" onchange="App.updateCartItemCut('${item.key}', this.value)">
                  ${cutOpts}
                </select>
              </div>
              <div style="text-align:right;">
                <div style="font-size:0.68rem; color:var(--text-muted);">Subtotal (${item.qty} kg)</div>
                <strong class="mono" style="font-size:0.96rem; color:var(--accent-gold);">${this.fmtRp(item.subtotal)}</strong>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    this.applyMaintenanceUI();
  },

  //* Mencegah WhatsApp salah mendeteksi angka harga jutaan / kode INV sebagai tautan nomor telepon hijau
  safeWaNumberText(str) {
    return String(str || "").replace(/([0-9])([.-])([0-9])/g, "$1\u200B$2$3");
  },

  //* Helper terpusat untuk membuka WhatsApp bersih (anti klik ganda & anti menumpuk 2 pesan dalam 1 chat)
  openCleanWhatsApp(waNumber, msg = "") {
    const cleanPhone = String(waNumber || "").replace(/[^0-9]/g, "");
    const cleanMsg = String(msg || "").trim();
    const url = cleanMsg
      ? `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(cleanMsg)}`
      : `https://api.whatsapp.com/send?phone=${cleanPhone}`;

    if (cleanMsg && navigator.clipboard) {
      navigator.clipboard.writeText(cleanMsg).catch(() => {});
    }

    const now = Date.now();
    const recentlyOpened = this._lastWaOpenAt && (now - this._lastWaOpenAt < 180000);
    this._lastWaOpenAt = now;

    window.open(url, "josjis_wa_window");
    if (recentlyOpened && cleanMsg) {
      setTimeout(() => {
        this.showToast("Tips WA: Jika masih ada sisa teks lama di kolom chat WA, hapus dulu agar pesan tidak menumpuk.", "info");
      }, 900);
    }
  },

  buildCartCheckoutWAText(selectedItems, receiptNo, buyerNameRaw = "", noteRaw = "") {
    const today = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const lapakLabel = PricePosterEngine.getLapakAddressLine(this.state.store).split("•")[0].trim();
    const safeInv = this.safeWaNumberText(receiptNo);
    const buyerLine = buyerNameRaw ? `• Nama Pembeli: *${buyerNameRaw}*\n` : "";
    const noteLine = noteRaw ? `• Catatan: ${noteRaw}\n` : "";

    const lines = selectedItems.map((it, idx) =>
      `${idx + 1}. *${it.product.name}* (${it.product.code})\n   ${it.qty} kg x ${this.safeWaNumberText(this.fmtRp(it.price))}/kg • ${it.cut} = *${this.safeWaNumberText(this.fmtRp(it.subtotal))}*`
    ).join("\n");

    const totalKg = Math.round(selectedItems.reduce((s, it) => s + it.qty, 0) * 10) / 10;
    const grandTotal = selectedItems.reduce((s, it) => s + it.subtotal, 0);

    return [
      `Halo *${this.state.store.name}* (${lapakLabel}).`,
      `Saya ingin memesan daging ayam potong horen melalui website dengan *Harga Terbaru Hari Ini* (${today}):`,
      ``,
      `• No. Struk Masuk: *${safeInv}*`,
      buyerLine ? buyerLine.trimEnd() : null,
      `• Total Item: *${selectedItems.length} Jenis (${totalKg} kg)*`,
      ``,
      lines,
      ``,
      `• Total Harga: *${this.safeWaNumberText(this.fmtRp(grandTotal))}*`,
      noteLine ? noteLine.trimEnd() : null,
      `• Status Web: Aktif`,
      `• Pengambilan: Datang langsung ke Lapak (Mohon maaf, tidak menerima pengiriman)`,
      ``,
      `Saya akan datang langsung ke lapak untuk pengambilan. Mohon info konfirmasi pesanan dan struk pembeliannya ya. Terima kasih.`
    ].filter(line => line !== null).join("\n");
  },

  async checkoutCartViaWA() {
    if (this.isContactBlocked()) { this.notifyContactBlocked(); return; }
    if (Date.now() < this._waLockUntil) return;

    const selectedItems = this.getResolvedCartItems().filter(x => x.selected && x.isAvail);
    if (!selectedItems.length) {
      this.showToast("Centang minimal 1 produk ayam yang tersedia untuk di-checkout.", "err");
      return;
    }

    this._waLockUntil = Date.now() + 2500;

    const buyerNameRaw = (document.getElementById("cartBuyerName")?.value || "").trim();
    const buyerWaRaw = (document.getElementById("cartBuyerWa")?.value || "").trim();
    const noteRaw = (document.getElementById("cartBuyerNote")?.value || "").trim();
    const buyerName = buyerNameRaw || "Pembeli Website";

    const receiptNo = this.generateReceiptNumber();
    const nowLabel = this.formatNowWIB();
    const receiptItems = selectedItems.map(it => ({
      productId: it.product.id,
      productName: it.product.name,
      code: it.product.code,
      price: it.price,
      qty: it.qty,
      cut: it.cut,
      subtotal: it.subtotal
    }));
    const totalAmount = receiptItems.reduce((s, it) => s + it.subtotal, 0);

    const incomingReceipt = {
      id: "STR-" + Date.now(),
      receiptNo,
      createdAt: new Date().toISOString(),
      createdTimeLabel: nowLabel,
      buyerName,
      buyerWa: buyerWaRaw,
      payStatus: "Bayar Saat Ambil di Lapak",
      status: "masuk",
      sentAt: null,
      note: noteRaw || `Pesanan Keranjang Website (${selectedItems.length} item — Ambil di lapak)`,
      items: receiptItems,
      totalAmount
    };

    if (!Array.isArray(this.state.receipts)) this.state.receipts = [];
    this.state.receipts.unshift(incomingReceipt);
    this.updateReceiptBadges();

    FirebaseDB.saveReceipts(this.state.receipts).catch(() => {});

    const msg = this.buildCartCheckoutWAText(selectedItems, receiptNo, buyerNameRaw, noteRaw);
    this.openCleanWhatsApp(this.state.store.waNumber, msg);

    // Hapus item yang sudah di-checkout dari keranjang (item tidak dicentang tetap aman di keranjang)
    const checkedKeys = new Set(selectedItems.map(x => x.key));
    this.cart = this.cart.filter(x => !checkedKeys.has(x.key)); this.carts[this.activeBranch] = this.cart;

    this.closeModal("cartModal");
    this.renderGallery();
    this.renderCartUI();
    this.showToast(`Checkout ${selectedItems.length} item berhasil (${receiptNo}) & WhatsApp terbuka.`);
  },

  // =========================================================================
  // RESEP MAKANAN OLAHAN AYAM + MODAL DETAIL RESEP
  // =========================================================================
  filterRecipes(cat, btn) {
    this.selectedRecipeCategory = cat;
    document.querySelectorAll("#recipeFilterPills .pill").forEach(p => p.classList.remove("active"));
    if (btn) btn.classList.add("active");
    this.renderRecipes();
  },

  renderRecipes() {
    const grid = document.getElementById("recipeGalleryGrid");
    if (!grid) return;
    const list = (this.state.recipes || []).filter(r => this.selectedRecipeCategory === "Semua" || r.category === this.selectedRecipeCategory);

    grid.innerHTML = list.map(r => `
      <article class="recipe-card" onclick="App.openRecipeDetail('${r.id}')">
        <div class="recipe-img-box">
          <img src="${r.image}" alt="${r.title}" loading="lazy" />
          <span class="recipe-tag-float">${r.category}</span>
        </div>
        <div class="recipe-meta">
          <h3 class="recipe-title">${r.title}</h3>
          <p class="recipe-desc">${r.shortDesc}</p>
          <div style="font-size:0.75rem; color:var(--accent-gold); font-weight:700;">
            <i class="fa-solid fa-utensils"></i> Olahan: ${r.productName}
          </div>
          <div class="recipe-foot">
            <span><i class="fa-regular fa-clock"></i> ${r.time} • ${r.servings}</span>
            <span style="color:var(--accent-green); font-weight:700;">Lihat Resep →</span>
          </div>
        </div>
      </article>
    `).join("");
  },

  openRecipeDetail(recipeId) {
    const r = (this.state.recipes || []).find(x => x.id === recipeId);
    if (!r) return;
    this.currentRecipeId = r.id;

    document.getElementById("recCatBadge").textContent = r.category;
    document.getElementById("recTimeBadge").textContent = `${r.time} • ${r.servings} • ${r.difficulty}`;
    document.getElementById("recImg").src = r.image;
    document.getElementById("recTitle").textContent = r.title;
    document.getElementById("recDesc").textContent = r.shortDesc;

    document.getElementById("recIngredientsList").innerHTML = r.ingredients.map(i => `<li>${i}</li>`).join("");
    document.getElementById("recStepsList").innerHTML = r.steps.map((st, idx) => `
      <div class="recipe-step-row">
        <span class="step-num">${idx + 1}</span>
        <span>${st}</span>
      </div>
    `).join("");
    document.getElementById("recTipsText").textContent = r.tips;

    this.openModal("recipeDetailModal");
  },

  // =========================================================================
  // WHATSAPP LIVE PRICE MESSAGING — PENTING: BEBAS TANDA SERU ("!") 100%
  // =========================================================================
  buildSingleProductWAText(p, qty = 1, cut = "Sesuai Standar", receiptNo = "", buyerName = "") {
    const today = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const safePrice = this.safeWaNumberText(this.fmtRp(p.price));
    const safeTotal = this.safeWaNumberText(this.fmtRp(p.price * qty));
    const safeInv = receiptNo ? this.safeWaNumberText(receiptNo) : "";
    const statusWeb = (this.isProductAvailableNow(p) && !this.isMaintenanceActive()) ? "Aktif" : "Tidak Aktif";

    return [
      `Halo *${this.state.store.name}* (Lapak ${this.state.store.lapakName || this.state.store.name}).`,
      `Saya ingin memesan daging ayam potong horen melalui website dengan *Harga Terbaru Hari Ini* (${today}):`,
      ``,
      safeInv ? `• No. Struk Masuk: *${safeInv}*` : null,
      buyerName ? `• Nama Pembeli: *${buyerName}*` : null,
      `• Produk: *${p.name}* (${p.code})`,
      `• Harga Terbaru: *${safePrice} / kg*`,
      `• Jumlah Pesanan: *${qty} kg*`,
      `• Potongan: ${cut}`,
      `• Harga: *${safeTotal}*`,
      `• Status Web: ${statusWeb}`,
      `• Pengambilan: Datang langsung ke Lapak (Mohon maaf, tidak menerima pengiriman)`,
      ``,
      `Saya akan datang langsung ke lapak untuk pengambilan. Mohon info konfirmasi pesanan dan struk pembeliannya ya. Terima kasih.`
    ].filter(line => line !== null).join("\n");
  },

  //* Fokus ke Poster Harga (tidak lagi mengirim daftar teks 12 item yang panjang di chat WA)
  buildDailyPriceListText() {
    return "";
  },

  async orderDetailViaWA() {
    if (this.isContactBlocked()) { this.notifyContactBlocked(); return; }
    if (Date.now() < this._waLockUntil) return;

    const p = this.state.products.find(x => x.id === this.currentDetailProductId);
    if (!p) return;

    this._waLockUntil = Date.now() + 2500;
    const qty = Math.max(0.5, Number(document.getElementById("detOrderQty")?.value) || 1);
    const cut = document.getElementById("detOrderCut")?.value || "Sesuai Standar";
    const buyerNameRaw = (document.getElementById("detBuyerName")?.value || "").trim();
    const buyerWaRaw = (document.getElementById("detBuyerWa")?.value || "").trim();
    const buyerName = buyerNameRaw || "Pembeli Website";

    const receiptNo = this.generateReceiptNumber();
    const nowLabel = this.formatNowWIB();
    const subtotal = Math.round(p.price * qty);

    const incomingReceipt = {
      id: "STR-" + Date.now(),
      receiptNo,
      createdAt: new Date().toISOString(),
      createdTimeLabel: nowLabel,
      buyerName,
      buyerWa: buyerWaRaw,
      payStatus: "Bayar Saat Ambil di Lapak",
      status: "masuk",
      sentAt: null,
      note: "Pesanan dari Website (Ambil langsung di lapak)",
      items: [
        {
          productId: p.id,
          productName: p.name,
          code: p.code,
          price: p.price,
          qty,
          cut,
          subtotal
        }
      ],
      totalAmount: subtotal
    };

    if (!Array.isArray(this.state.receipts)) this.state.receipts = [];
    this.state.receipts.unshift(incomingReceipt);
    this.updateReceiptBadges();

    // Simpan ke Firebase agar langsung muncul sebagai Struk Masuk di Panel Admin
    FirebaseDB.saveReceipts(this.state.receipts).catch(() => {});

    const msg = this.buildSingleProductWAText(p, qty, cut, receiptNo, buyerNameRaw);
    this.openCleanWhatsApp(this.state.store.waNumber, msg);
    this.closeModal("productDetailModal");
    this.showToast(`Pesanan tercatat (${receiptNo}) & WhatsApp terbuka.`);
  },

  shareDetailCardWA() {
    if (this.isContactBlocked()) { this.notifyContactBlocked(); return; }
    if (!this.currentDetailProductId) return;
    PricePosterEngine.shareSingleProductCardToWA(this.currentDetailProductId);
  },

  openWhatsAppPriceList() {
    if (this.isContactBlocked()) { this.notifyContactBlocked(); return; }
    this.openCleanWhatsApp(this.state.store.waNumber, "");
  },

  copyDailyPriceText() {
    const txt = this.buildDailyPriceListText();
    if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
    this.showToast("Teks Daftar Harga Terbaru WA berhasil disalin.");
  },

  // =========================================================================
  // ULASAN PELANGGAN + HAPUS ULASAN (SIMPAN KE FIREBASE)
  // =========================================================================
  setReviewRating(r) {
    this.reviewRating = r;
    document.querySelectorAll("#starPicker .star-btn").forEach((b, i) => b.classList.toggle("active", i < r));
  },

  filterReviews(star, btn) {
    this.reviewFilter = star;
    document.querySelectorAll("#reviewFilterPills .pill").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    this.renderReviews();
  },

  async submitReview(e) {
    e.preventDefault();
    if (this.isPurchaseBlocked()) { this.notifyMaintenanceBlocked(); return; }
    const rev = {
      id: "REV-" + Date.now(),
      userName: document.getElementById("revName").value.trim(),
      productName: document.getElementById("revProduct").value,
      rating: this.reviewRating,
      comment: document.getElementById("revComment").value.trim(),
      date: new Date().toISOString().slice(0, 10),
      verified: true
    };
    this.state.reviews.unshift(rev);
    const ok = await this.persistToFirebase("Terima kasih, ulasan Anda berhasil tersimpan di Firebase.");
    if (ok) {
      document.getElementById("revComment").value = "";
      this.renderReviews();
      if (this.isAdmin) this.renderAdminReviews();
    }
  },

  async deleteReview(reviewId) {
    if (!this.isAdmin) return;
    if (!confirm("Hapus ulasan ini dari Firebase?")) return;
    this.state.reviews = this.state.reviews.filter(r => r.id !== reviewId);
    await this.persistToFirebase("Ulasan berhasil dihapus dari Firebase.");
    this.renderReviews();
    this.renderAdminReviews();
  },

  async deleteAllReviews() {
    if (!this.isAdmin) return;
    if (!this.state.reviews.length) {
      this.showToast("Daftar ulasan sudah kosong.", "info");
      return;
    }
    if (!confirm("Yakin ingin menghapus SEMUA ulasan pelanggan di Firebase?")) return;
    this.state.reviews = [];
    await this.persistToFirebase("Semua ulasan berhasil dibersihkan.");
    this.renderReviews();
    this.renderAdminReviews();
  },

  renderReviews() {
    const listEl = document.getElementById("reviewsList");
    if (!listEl) return;
    const all = this.state.reviews;
    const avg = all.length ? (all.reduce((s, r) => s + Number(r.rating), 0) / all.length).toFixed(1) : "0.0";
    document.getElementById("reviewAvgNum").textContent = avg;
    document.getElementById("reviewCountText").textContent = all.length
      ? `Berdasarkan ${all.length} ulasan pelanggan`
      : "Belum ada ulasan — jadilah yang pertama.";

    const badge = document.getElementById("admRevCountBadge");
    if (badge) badge.textContent = all.length;

    const shown = all.filter(r => this.reviewFilter === 0 ? true : this.reviewFilter === 3 ? r.rating <= 3 : r.rating === this.reviewFilter);
    if (!shown.length) {
      listEl.innerHTML = `<div class="card" style="text-align:center; color:var(--text-muted);">Belum ada ulasan untuk ditampilkan.</div>`;
      return;
    }

    listEl.innerHTML = shown.map(r => {
      const initials = r.userName.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
      const delBtn = this.isAdmin
        ? `<button class="btn btn-danger btn-sm" style="padding:3px 9px; font-size:0.7rem; min-height:26px;" onclick="App.deleteReview('${r.id}')"><i class="fa-solid fa-trash"></i> Hapus</button>`
        : "";
      return `
        <div class="card" style="padding:16px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:8px;">
            <div style="display:flex; gap:10px; align-items:center; min-width:0;">
              <div style="width:38px; height:38px; border-radius:50%; background:linear-gradient(135deg,#f59e0b,#ea580c); color:#111827; font-weight:800; display:flex; align-items:center; justify-content:center; flex-shrink:0;">${initials}</div>
              <div style="min-width:0;">
                <strong style="font-size:0.88rem; display:block;">${r.userName}</strong>
                <div style="font-size:0.73rem; color:var(--text-muted);">${r.productName} • ${r.date}</div>
              </div>
            </div>
            <div style="text-align:right; display:flex; flex-direction:column; align-items:flex-end; gap:4px; flex-shrink:0;">
              <div style="color:#fbbf24; font-size:0.86rem;">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</div>
              <div style="display:flex; gap:5px; align-items:center;">
                <span class="badge badge-green" style="font-size:0.62rem;">Terverifikasi</span>
                ${delBtn}
              </div>
            </div>
          </div>
          <p style="font-size:0.84rem; color:var(--text-muted);">${r.comment}</p>
        </div>
      `;
    }).join("");
  },

  // =========================================================================
  // PANEL ADMIN (USERNAME: Suyadi | PASSWORD: suyadi123 — IN-MEMORY SESSION)
  // =========================================================================
  updateAdminButtonUI() {
    const btn = document.getElementById("adminAuthBtn");
    if (!btn) return;
    if (this.isAdmin) {
      const incoming = (this.state?.receipts || []).filter(r => r.status === "masuk").length;
      const badgeHtml = incoming > 0
        ? ` <span class="badge badge-red" style="font-size:0.62rem; padding:1px 6px; margin-left:3px;">${incoming}</span>`
        : "";
      btn.className = "btn btn-gold btn-sm";
      btn.innerHTML = `<i class="fa-solid fa-sliders"></i> <span class="hide-xs">Panel </span>Admin${badgeHtml}`;
      btn.onclick = () => this.openAdminPanel();
    } else {
      btn.className = "btn btn-ghost btn-sm";
      btn.innerHTML = `<i class="fa-solid fa-user-lock"></i> Admin`;
      btn.onclick = () => this.openAdminLoginModal();
    }
  },

  async openAdminLoginModal() {
    if (this.isAdmin) { this.openAdminPanel(); return; }
    document.getElementById("admUsername").value = "";
    document.getElementById("admPass").value = "";
    this.openModal("adminLoginModal");
    const canAuto = await this.updateBiometricLoginModalUI();
    if (canAuto && AdminBiometric.isAutoPromptEnabled()) {
      setTimeout(() => {
        if (!this.isAdmin && document.getElementById("adminLoginModal")?.classList.contains("open")) {
          this.loginWithBiometric();
        }
      }, 220);
    }
  },

  getMasterBiometricConfig() {
    const ayahStore = this.branches?.ayah?.store || this.state?.store || DEFAULT_STORE;
    return {
      enabled: ayahStore.biometricEnabled !== false,
      devices: Array.isArray(ayahStore.biometricDevices) ? ayahStore.biometricDevices : []
    };
  },

  getActiveLocalBiometrics() {
    const cfg = this.getMasterBiometricConfig();
    const localCreds = AdminBiometric.getLocalCredentials();
    if (!cfg.enabled) return [];
    if (cfg.devices.length > 0) {
      const remoteIds = new Set(cfg.devices.map(d => d.id));
      return localCreds.filter(c => remoteIds.has(c.id));
    }
    return localCreds;
  },

  async updateBiometricLoginModalUI() {
    const box = document.getElementById("admBioLoginBox");
    const sub = document.getElementById("admBioLoginSub");
    const hint = document.getElementById("admBioSetupHint");
    const hintTxt = document.getElementById("admBioSetupHintText");
    if (!box || !hint) return false;

    const cfg = this.getMasterBiometricConfig();
    const support = await AdminBiometric.checkSupport();
    const validCreds = this.getActiveLocalBiometrics();

    if (support.supported && cfg.enabled && validCreds.length > 0) {
      box.style.display = "block";
      hint.style.display = "none";
      if (sub) {
        sub.textContent = `Perangkat terdaftar: ${validCreds[0].deviceName} — 1 sentuhan langsung masuk Panel Admin.`;
      }
      return true;
    }

    box.style.display = "none";
    hint.style.display = "flex";
    if (hintTxt) {
      if (!support.supported) {
        hintTxt.innerHTML = `<strong>Sidik Jari:</strong> ${support.reason}`;
      } else if (!cfg.enabled) {
        hintTxt.innerHTML = `Login sidik jari sedang dinonaktifkan di Panel Admin. Masuk dengan password untuk mengaktifkannya kembali.`;
      } else {
        hintTxt.innerHTML = `Sidik jari belum terdaftar di perangkat ini. Masuk dengan password lalu daftarkan di <strong>Panel Admin → Tab Sidik Jari</strong>.`;
      }
    }
    return false;
  },

  async loginWithBiometric() {
    const btn = document.getElementById("btnAdminBiometricLogin");
    const prevHtml = btn ? btn.innerHTML : "";
    try {
      const cfg = this.getMasterBiometricConfig();
      if (!cfg.enabled) {
        this.showToast("Login sidik jari sedang dinonaktifkan dari Panel Admin.", "err");
        return;
      }
      const allowedIds = cfg.devices.length > 0 ? cfg.devices.map(d => d.id) : null;
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memindai Sidik Jari...';
      }
      const matched = await AdminBiometric.verify(allowedIds);
      this.isAdmin = true;
      this.closeModal("adminLoginModal");
      this.renderReviews();
      this.updateAdminButtonUI();
      this.applyMaintenanceUI();
      this.openAdminPanel();
      this.showToast(`Login sidik jari berhasil (${matched.deviceName}). Selamat datang, ${this.getAdminUsername()}.`);
    } catch (err) {
      const msg = err?.name === "NotAllowedError"
        ? "Scan sidik jari dibatalkan atau tidak cocok. Silakan coba lagi atau masuk dengan password."
        : (err?.message || "Verifikasi sidik jari gagal.");
      this.showToast(msg, "err");
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = prevHtml || '<i class="fa-solid fa-fingerprint" style="font-size:1.3rem;"></i> <span>Masuk Cepat dengan Sidik Jari</span>';
      }
    }
  },

  async syncBiometricConfigToFirebase(enabled, devices) {
    if (this.branches?.ayah?.store) {
      this.branches.ayah.store.biometricEnabled = enabled;
      this.branches.ayah.store.biometricDevices = devices;
    }
    if (this.activeBranch === "ayah" && this.state?.store) {
      this.state.store.biometricEnabled = enabled;
      this.state.store.biometricDevices = devices;
    }
    await FirebaseDB.patchStore({ biometricEnabled: enabled, biometricDevices: devices }, "ayah");
  },

  async renderBiometricAdminUI() {
    const cfg = this.getMasterBiometricConfig();
    const localCreds = AdminBiometric.getLocalCredentials();
    const localIds = new Set(localCreds.map(c => c.id));
    const support = await AdminBiometric.checkSupport();

    // Gabungkan daftar perangkat dari Firebase & lokal agar akurat
    const mergedMap = new Map();
    cfg.devices.forEach(d => mergedMap.set(d.id, d));
    localCreds.forEach(c => {
      if (!mergedMap.has(c.id)) mergedMap.set(c.id, c);
    });
    const allDevices = Array.from(mergedMap.values());
    const activeOnThisDevice = this.getActiveLocalBiometrics().length > 0;

    const card = document.getElementById("admBioStatusCard");
    const badge = document.getElementById("admBioStatusBadge");
    const desc = document.getElementById("admBioStatusDesc");
    const tabBadge = document.getElementById("admBioTabBadge");
    const toggleBtn = document.getElementById("admBioToggleGlobalBtn");
    const regBtn = document.getElementById("btnRegisterBiometric");
    const testBtn = document.getElementById("btnTestBiometric");
    const envWarn = document.getElementById("bioEnvWarning");
    const nameInp = document.getElementById("bioDeviceNameInput");
    const autoChk = document.getElementById("bioAutoPromptChk");

    if (nameInp && !nameInp.value) nameInp.value = AdminBiometric.detectDeviceLabel();
    if (autoChk) autoChk.checked = AdminBiometric.isAutoPromptEnabled();

    if (card) card.classList.toggle("is-ready", cfg.enabled && activeOnThisDevice);
    if (badge) {
      if (!cfg.enabled) {
        badge.textContent = "DINONAKTIFKAN";
        badge.className = "badge badge-red";
      } else if (activeOnThisDevice) {
        badge.textContent = "TERDAFTAR DI PERANGKAT INI";
        badge.className = "badge badge-green";
      } else if (support.supported) {
        badge.textContent = "SIAP DIDAFTARKAN";
        badge.className = "badge badge-gold";
      } else {
        badge.textContent = "SENSOR TIDAK TERDETEKSI";
        badge.className = "badge badge-red";
      }
    }

    if (tabBadge) {
      if (!cfg.enabled) {
        tabBadge.textContent = "OFF";
        tabBadge.className = "badge badge-red";
      } else if (allDevices.length > 0) {
        tabBadge.textContent = `${allDevices.length} AKTIF`;
        tabBadge.className = "badge badge-green";
      } else {
        tabBadge.textContent = "BELUM";
        tabBadge.className = "badge badge-gold";
      }
    }

    if (desc) {
      desc.textContent = !cfg.enabled
        ? "Login sidik jari sedang dimatikan sementara. Semua Admin harus masuk menggunakan username & password."
        : activeOnThisDevice
          ? "Sidik jari perangkat ini sudah aktif. Saat klik tombol Admin, Anda cukup menempelkan jari tanpa mengetik password."
          : "Daftarkan sidik jari HP (Android/iPhone) atau Windows Hello / Touch ID laptop Anda agar masuk Panel Admin lebih cepat.";
    }

    if (toggleBtn) {
      toggleBtn.innerHTML = cfg.enabled
        ? '<i class="fa-solid fa-ban"></i> Nonaktifkan Sementara'
        : '<i class="fa-solid fa-check"></i> Aktifkan Kembali';
      toggleBtn.className = cfg.enabled ? "btn btn-ghost btn-sm" : "btn btn-wa btn-sm";
    }

    if (regBtn) regBtn.disabled = !support.supported;
    if (testBtn) testBtn.style.display = (support.supported && activeOnThisDevice && cfg.enabled) ? "inline-flex" : "none";

    if (envWarn) {
      if (!support.supported) {
        envWarn.style.display = "block";
        envWarn.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> ${support.reason}`;
      } else {
        envWarn.style.display = "none";
      }
    }

    const listEl = document.getElementById("admBioDevicesList");
    if (listEl) {
      if (!allDevices.length) {
        listEl.innerHTML = `<div style="text-align:center; padding:24px 12px; color:var(--text-muted); font-size:0.82rem; background:var(--bg-elevated); border-radius:12px; border:1px dashed var(--border-strong);">
          <i class="fa-solid fa-fingerprint" style="font-size:1.8rem; opacity:0.5; margin-bottom:8px; display:block;"></i>
          Belum ada sidik jari terdaftar.<br>Klik <strong>Daftarkan Sidik Jari Perangkat Ini</strong> di sebelah kiri.
        </div>`;
      } else {
        listEl.innerHTML = allDevices.map(dev => {
          const isHere = localIds.has(dev.id);
          return `
            <div class="bio-device-item ${isHere ? "is-current" : ""}">
              <div style="min-width:0;">
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                  <strong style="font-size:0.86rem;">${dev.deviceName || "Perangkat Admin"}</strong>
                  ${isHere ? '<span class="badge badge-green" style="font-size:0.62rem; padding:1px 7px;">Perangkat Ini</span>' : ''}
                </div>
                <div style="font-size:0.73rem; color:var(--text-muted); margin-top:2px;">
                  Terdaftar: ${dev.registeredAt || "-"} • ${dev.host || "web"}
                </div>
              </div>
              <button type="button" class="btn btn-danger btn-sm" style="padding:5px 10px; font-size:0.73rem; flex-shrink:0;" onclick="App.removeBiometricDevice('${dev.id}')">
                <i class="fa-solid fa-trash"></i> Cabut
              </button>
            </div>
          `;
        }).join("");
      }
    }
  },

  async registerAdminBiometric() {
    if (!this.isAdmin) return;
    const btn = document.getElementById("btnRegisterBiometric");
    const prevHtml = btn ? btn.innerHTML : "";
    try {
      const devName = (document.getElementById("bioDeviceNameInput")?.value || "").trim() || AdminBiometric.detectDeviceLabel();
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Tempelkan Sidik Jari Anda...';
      }
      const record = await AdminBiometric.register(devName);
      const cfg = this.getMasterBiometricConfig();
      const nextDevices = [record, ...cfg.devices.filter(d => d.id !== record.id)];
      await this.syncBiometricConfigToFirebase(true, nextDevices);
      await this.renderBiometricAdminUI();
      this.showToast(`Sidik jari "${record.deviceName}" berhasil didaftarkan. Sekarang bisa masuk cepat tanpa password.`);
    } catch (err) {
      const msg = err?.name === "NotAllowedError"
        ? "Pendaftaran sidik jari dibatalkan oleh pengguna atau waktu habis."
        : (err?.message || "Gagal mendaftarkan sidik jari.");
      this.showToast(msg, "err");
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = prevHtml || '<i class="fa-solid fa-fingerprint" style="font-size:1.2rem;"></i> Daftarkan Sidik Jari Perangkat Ini';
      }
    }
  },

  async testAdminBiometric() {
    try {
      const cfg = this.getMasterBiometricConfig();
      const allowedIds = cfg.devices.length > 0 ? cfg.devices.map(d => d.id) : null;
      const matched = await AdminBiometric.verify(allowedIds);
      this.showToast(`Uji sidik jari BERHASIL untuk "${matched.deviceName}".`);
    } catch (err) {
      this.showToast(err?.name === "NotAllowedError" ? "Uji sidik jari dibatalkan." : (err?.message || "Uji sidik jari gagal."), "err");
    }
  },

  async toggleBiometricGlobal() {
    if (!this.isAdmin) return;
    const cfg = this.getMasterBiometricConfig();
    const nextEnabled = !cfg.enabled;
    try {
      await this.syncBiometricConfigToFirebase(nextEnabled, cfg.devices);
      await this.renderBiometricAdminUI();
      this.showToast(nextEnabled ? "Login cepat sidik jari DIAKTIFKAN." : "Login cepat sidik jari DINONAKTIFKAN sementara.", "info");
    } catch (err) {
      this.showToast("Gagal memperbarui pengaturan sidik jari: " + err.message, "err");
    }
  },

  toggleBiometricAutoPrompt(checked) {
    AdminBiometric.setAutoPromptEnabled(Boolean(checked));
    this.showToast(checked ? "Scan sidik jari otomatis diaktifkan saat klik Admin." : "Scan sidik jari otomatis dimatikan.", "info");
  },

  async removeBiometricDevice(credId) {
    if (!this.isAdmin) return;
    if (!confirm("Cabut akses sidik jari perangkat ini?")) return;
    const nextLocal = AdminBiometric.getLocalCredentials().filter(c => c.id !== credId);
    AdminBiometric.saveLocalCredentials(nextLocal);
    const cfg = this.getMasterBiometricConfig();
    const nextRemote = cfg.devices.filter(d => d.id !== credId);
    try {
      await this.syncBiometricConfigToFirebase(cfg.enabled, nextRemote);
      await this.renderBiometricAdminUI();
      this.showToast("Akses sidik jari perangkat berhasil dicabut.");
    } catch (err) {
      this.showToast("Gagal menyinkronkan ke Firebase: " + err.message, "err");
    }
  },

  async clearAllBiometrics() {
    if (!this.isAdmin) return;
    if (!confirm("Hapus SEMUA pendaftaran sidik jari Admin di semua perangkat?")) return;
    AdminBiometric.saveLocalCredentials([]);
    const cfg = this.getMasterBiometricConfig();
    try {
      await this.syncBiometricConfigToFirebase(cfg.enabled, []);
      await this.renderBiometricAdminUI();
      this.showToast("Semua sidik jari terdaftar berhasil dihapus.");
    } catch (err) {
      this.showToast("Gagal menyinkronkan ke Firebase: " + err.message, "err");
    }
  },

  toggleAdminPass() {
    const inp = document.getElementById("admPass");
    const eye = document.getElementById("admPassEye");
    if (!inp) return;
    const isHidden = inp.type === "password";
    inp.type = isHidden ? "text" : "password";
    if (eye) eye.className = isHidden ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";
  },

  getMasterAdminConfig() {
    const ayahStore = this.branches?.ayah?.store || this.state?.store || DEFAULT_STORE;
    return {
      username: (ayahStore.adminUsername || DEFAULT_ADMIN.username).trim() || DEFAULT_ADMIN.username,
      passwordHash: typeof ayahStore.adminPasswordHash === "string" ? ayahStore.adminPasswordHash.trim() : "",
      passwordSalt: typeof ayahStore.adminPasswordSalt === "string" ? ayahStore.adminPasswordSalt.trim() : "",
      updatedAt: typeof ayahStore.adminCredUpdatedAt === "string" ? ayahStore.adminCredUpdatedAt.trim() : ""
    };
  },

  getAdminUsername() {
    return this.getMasterAdminConfig().username;
  },

  async verifyAdminCredentials(inputUsername, inputPassword, cfgOverride = null) {
    const cfg = cfgOverride || this.getMasterAdminConfig();
    const cleanUser = String(inputUsername || "").trim();
    const rawPw = String(inputPassword || "");
    if (!cleanUser || !rawPw) return false;
    if (cleanUser.toLowerCase() !== cfg.username.toLowerCase()) return false;

    if (cfg.passwordHash && cfg.passwordSalt) {
      const hashed = await AdminAuthCrypto.hashPassword(rawPw, cfg.passwordSalt);
      return hashed === cfg.passwordHash;
    }
    return rawPw === DEFAULT_ADMIN.password;
  },

  toggleInputVisibility(inputId, iconId) {
    const inp = document.getElementById(inputId);
    const eye = document.getElementById(iconId);
    if (!inp) return;
    const isHidden = inp.type === "password";
    inp.type = isHidden ? "text" : "password";
    if (eye) eye.className = isHidden ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";
  },

  async handleAdminLogin(e) {
    e.preventDefault();
    const uname = document.getElementById("admUsername").value.trim();
    const pw = document.getElementById("admPass").value;
    const submitBtn = e.target?.querySelector('button[type="submit"]');
    const prevHtml = submitBtn ? submitBtn.innerHTML : "";

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memeriksa Akun...';
      }

      let ok = await this.verifyAdminCredentials(uname, pw);

      //* Jika gagal dengan cache lokal, cek ulang langsung ke Firebase agar perubahan password dari HP/laptop lain langsung berlaku
      if (!ok) {
        try {
          const liveStore = await FirebaseDB.fetchStoreOnly("ayah");
          if (liveStore) {
            if (this.branches?.ayah?.store) {
              if (typeof liveStore.adminUsername === "string") this.branches.ayah.store.adminUsername = liveStore.adminUsername;
              if (typeof liveStore.adminPasswordHash === "string") this.branches.ayah.store.adminPasswordHash = liveStore.adminPasswordHash;
              if (typeof liveStore.adminPasswordSalt === "string") this.branches.ayah.store.adminPasswordSalt = liveStore.adminPasswordSalt;
              if (typeof liveStore.adminCredUpdatedAt === "string") this.branches.ayah.store.adminCredUpdatedAt = liveStore.adminCredUpdatedAt;
            }
            ok = await this.verifyAdminCredentials(uname, pw);
          }
        } catch (netErr) {}
      }

      if (ok) {
        this.isAdmin = true;
        this.closeModal("adminLoginModal");
        this.renderReviews();
        this.updateAdminButtonUI();
        this.applyMaintenanceUI();
        this.openAdminPanel();
        this.showToast(`Selamat datang, ${this.getAdminUsername()}.`);
      } else {
        this.showToast("Username atau password Admin salah.", "err");
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = prevHtml || '<i class="fa-solid fa-right-to-bracket"></i> Masuk Panel Admin';
      }
    }
  },

  updatePasswordStrengthUI() {
    const pw = document.getElementById("accNewPass")?.value || "";
    const wrap = document.getElementById("accPwStrengthWrap");
    const bar = document.getElementById("accPwStrengthBar");
    const txt = document.getElementById("accPwStrengthText");
    if (!wrap || !bar || !txt) return;

    if (!pw) {
      wrap.style.display = "none";
      return;
    }
    wrap.style.display = "flex";

    let score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 9) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    if (pw.length < 6) {
      bar.style.width = "20%";
      bar.style.backgroundColor = "#f43f5e";
      txt.style.color = "#fb7185";
      txt.textContent = "Terlalu pendek (min. 6)";
    } else if (score <= 2) {
      bar.style.width = "48%";
      bar.style.backgroundColor = "#f59e0b";
      txt.style.color = "#fbbf24";
      txt.textContent = "Cukup";
    } else if (score === 3) {
      bar.style.width = "76%";
      bar.style.backgroundColor = "#38bdf8";
      txt.style.color = "#38bdf8";
      txt.textContent = "Kuat";
    } else {
      bar.style.width = "100%";
      bar.style.backgroundColor = "#10b981";
      txt.style.color = "#34d399";
      txt.textContent = "Sangat Kuat";
    }
  },

  renderAdminAccountUI() {
    const cfg = this.getMasterAdminConfig();
    const isCustom = Boolean(cfg.passwordHash && cfg.passwordSalt) || cfg.username.toLowerCase() !== DEFAULT_ADMIN.username.toLowerCase();

    const card = document.getElementById("admAccountStatusCard");
    const badge = document.getElementById("admAccPasswordStatusBadge");
    const userDisp = document.getElementById("admAccCurrentUsername");
    const updDisp = document.getElementById("admAccUpdatedAt");
    const newUserInp = document.getElementById("accNewUsername");
    const curPassInp = document.getElementById("accCurPass");
    const newPassInp = document.getElementById("accNewPass");
    const confPassInp = document.getElementById("accConfirmPass");
    const revokeChk = document.getElementById("accRevokeBioOnChangeChk");

    if (card) card.classList.toggle("is-custom", isCustom);
    if (badge) {
      badge.textContent = cfg.passwordHash ? "PASSWORD KUSTOM (TERENKRIPSI)" : "PASSWORD BAWAAN";
      badge.className = cfg.passwordHash ? "badge badge-green" : "badge badge-gold";
    }
    if (userDisp) userDisp.textContent = cfg.username;
    if (updDisp) updDisp.textContent = cfg.updatedAt ? `Diubah: ${cfg.updatedAt}` : "Menggunakan akun bawaan";

    if (newUserInp) newUserInp.value = cfg.username;
    if (curPassInp) curPassInp.value = "";
    if (newPassInp) newPassInp.value = "";
    if (confPassInp) confPassInp.value = "";
    if (revokeChk) revokeChk.checked = false;
    this.updatePasswordStrengthUI();
  },

  async syncAdminCredsToFirebase(patchObj) {
    if (this.branches?.ayah?.store) {
      Object.assign(this.branches.ayah.store, patchObj);
    }
    if (this.activeBranch === "ayah" && this.state?.store) {
      Object.assign(this.state.store, patchObj);
    }
    await FirebaseDB.patchStore(patchObj, "ayah");
  },

  async saveAdminCredentials(e) {
    e.preventDefault();
    if (!this.isAdmin) return;

    const curPw = document.getElementById("accCurPass")?.value || "";
    const newUsername = (document.getElementById("accNewUsername")?.value || "").trim();
    const newPw = document.getElementById("accNewPass")?.value || "";
    const confPw = document.getElementById("accConfirmPass")?.value || "";
    const revokeBio = Boolean(document.getElementById("accRevokeBioOnChangeChk")?.checked);

    const cfg = this.getMasterAdminConfig();
    const validOld = await this.verifyAdminCredentials(cfg.username, curPw, cfg);
    if (!validOld) {
      this.showToast("Password Admin saat ini tidak cocok. Perubahan dibatalkan.", "err");
      return;
    }

    if (newUsername.length < 3 || /\s/.test(newUsername)) {
      this.showToast("Username baru minimal 3 karakter dan tidak boleh mengandung spasi.", "err");
      return;
    }

    if (newPw || confPw) {
      if (newPw.length < 6) {
        this.showToast("Password baru minimal 6 karakter agar aman.", "err");
        return;
      }
      if (newPw !== confPw) {
        this.showToast("Konfirmasi password baru tidak sama.", "err");
        return;
      }
    }

    const btn = document.getElementById("btnSaveAdminCreds");
    const prevHtml = btn ? btn.innerHTML : "";
    try {
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan ke Firebase...';
      }

      const patchObj = {
        adminUsername: newUsername,
        adminCredUpdatedAt: this.formatNowWIB()
      };

      if (newPw) {
        const salt = AdminAuthCrypto.generateSalt();
        const hash = await AdminAuthCrypto.hashPassword(newPw, salt);
        patchObj.adminPasswordSalt = salt;
        patchObj.adminPasswordHash = hash;
      }

      if (revokeBio && newPw) {
        AdminBiometric.saveLocalCredentials([]);
        patchObj.biometricDevices = [];
      }

      await this.syncAdminCredsToFirebase(patchObj);
      this.renderAdminAccountUI();
      if (revokeBio && newPw) {
        await this.renderBiometricAdminUI();
      }

      const stEl = document.getElementById("adminFirebaseStatus");
      if (stEl) {
        const jam = new Date().toLocaleTimeString("id-ID");
        stEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> Akun Admin diperbarui di Firebase (${jam} WIB)`;
      }

      this.showToast(
        newPw
          ? `Username (${newUsername}) & password Admin baru berhasil disimpan ke Firebase.`
          : `Username Admin berhasil diubah menjadi "${newUsername}" dan disimpan ke Firebase.`
      );
    } catch (err) {
      this.showToast("Gagal menyimpan akun Admin ke Firebase: " + err.message, "err");
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = prevHtml || '<i class="fa-solid fa-cloud-arrow-up"></i> Simpan Username &amp; Password ke Firebase';
      }
    }
  },

  async resetAdminCredentialsToDefault() {
    if (!this.isAdmin) return;
    const curPw = prompt("Masukkan password Admin saat ini untuk konfirmasi reset ke akun bawaan:");
    if (curPw === null) return;
    const cfg = this.getMasterAdminConfig();
    const ok = await this.verifyAdminCredentials(cfg.username, curPw, cfg);
    if (!ok) {
      this.showToast("Password saat ini salah. Reset dibatalkan.", "err");
      return;
    }

    try {
      await this.syncAdminCredsToFirebase({
        adminUsername: DEFAULT_ADMIN.username,
        adminPasswordHash: "",
        adminPasswordSalt: "",
        adminCredUpdatedAt: ""
      });
      this.renderAdminAccountUI();
      this.showToast(`Akun Admin dikembalikan ke bawaan (${DEFAULT_ADMIN.username}) di Firebase.`, "info");
    } catch (err) {
      this.showToast("Gagal mereset akun Admin: " + err.message, "err");
    }
  },

  logoutAdmin() {
    this.isAdmin = false;
    this.closeModal("adminPanelModal");
    this.renderReviews();
    this.updateAdminButtonUI();
    this.applyMaintenanceUI();
    this.showToast("Anda telah keluar dari Panel Admin.", "info");
  },

  openAdminPanel() {
    if (!this.isAdmin) return this.openAdminLoginModal();
    this.renderAdminPanel();
    this.openModal("adminPanelModal");
  },

  switchAdminTab(name, btn) {
    document.querySelectorAll(".adm-tab-pane").forEach(p => p.style.display = "none");
    document.getElementById("admTab_" + name).style.display = "block";
    document.querySelectorAll("#adminPanelModal .tab-btn").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    if (name === "receipts") this.renderReceiptsSection();
    if (name === "poster") PricePosterEngine.renderDailyPoster("adminPricePosterCanvas");
    if (name === "reviews") this.renderAdminReviews();
    if (name === "revenue") this.renderRevenueSection();
    if (name === "maintenance") this.renderMaintenanceAdminUI();
    if (name === "biometric") this.renderBiometricAdminUI();
    if (name === "account") this.renderAdminAccountUI();
  },

  renderAdminPanel() {
    const isMbah = this.isPhoneOnlyBranch();
    //* Sinkronkan tombol switcher 2 lapak di Panel Admin
    document.getElementById("admSwitchAyah")?.classList.toggle("active", !isMbah);
    document.getElementById("admSwitchMbah")?.classList.toggle("active", isMbah);

    const admTitle = document.getElementById("admPanelHeaderTitle");
    if (admTitle) {
      admTitle.textContent = `Panel Admin — ${this.state.store.name} (${isMbah ? "Lapak Mbah • No. 97" : "Lapak Ayah • No. 121"})`;
    }

    //* Sembunyikan tab Struk Masuk & Ulasan saat mengelola Lapak Mbah (fokus telepon langsung)
    const tabRcp = document.getElementById("admTabBtn_receipts");
    const tabRev = document.getElementById("admTabBtn_reviews");
    if (tabRcp) tabRcp.style.display = isMbah ? "none" : "inline-block";
    if (tabRev) tabRev.style.display = isMbah ? "none" : "inline-block";

    const fbNodeLbl = document.getElementById("admFirebaseNodeLabel");
    if (fbNodeLbl) {
      fbNodeLbl.textContent = `ayam-potong-josjis-default-rtdb...${FirebaseDB.getNodePrefix()}`;
    }

    // Tab 1: Stock Auto/Manual Mode & Products Prices & Status
    const stockMode = this.state.store.stockAutoMode || "auto_close";
    const selStockMode = document.getElementById("setStockAutoMode");
    const stockHint = document.getElementById("admStockModeHint");
    const opNow = this.getOperationalStatus();
    if (selStockMode) selStockMode.value = stockMode;
    if (stockHint) {
      if (stockMode === "auto_close") {
        stockHint.innerHTML = opNow.code !== "open"
          ? `Mode <strong>Otomatis</strong> aktif — karena lapak sedang <strong>${opNow.label}</strong>, tampilan pengunjung otomatis tertulis <strong>Habis</strong>.`
          : `Mode <strong>Otomatis</strong> aktif — saat lapak tutup atau libur, status produk otomatis berubah menjadi <strong>Habis</strong>.`;
      } else {
        stockHint.innerHTML = `Mode <strong>Manual</strong> aktif — status <strong>Tersedia / Habis</strong> di pengunjung selalu mengikuti tombol di tabel bawah.`;
      }
    }
    const tbody = document.getElementById("adminProductsTable");
    if (tbody) {
      tbody.innerHTML = this.state.products.map(p => {
        const isAvail = p.available !== false;
        return `
          <tr>
            <td class="td-full">
              <div style="display:flex; align-items:center; gap:10px;">
                <img src="${p.image}" alt="${p.name}" style="width:42px; height:42px; border-radius:8px; object-fit:cover; flex-shrink:0;" />
                <div>
                  <strong style="font-size:0.86rem;">${p.name}</strong>
                  <div class="mono" style="font-size:0.71rem; color:var(--text-muted);">${p.code} • ${p.packageWeight}</div>
                </div>
              </div>
            </td>
            <td data-label="Harga / KG (Rp)">
              <input type="number" id="inpPrice_${p.id}" class="form-control mono" value="${p.price}" step="500" style="width:130px; padding:7px 10px;" />
            </td>
            <td data-label="Status">
              <button type="button" class="btn btn-sm ${isAvail ? 'btn-status-ready' : 'btn-status-habis'}" onclick="App.toggleProductAvailability('${p.id}')">
                <i class="fa-solid ${isAvail ? 'fa-circle-check' : 'fa-circle-xmark'}"></i> ${isAvail ? 'Tersedia' : 'Habis'}
              </button>
            </td>
            <td data-label="Foto Produk">
              <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
                <i class="fa-solid fa-upload"></i> Foto
                <input type="file" accept="image/*" style="display:none;" onchange="App.uploadProductPhoto(event, '${p.id}')" />
              </label>
            </td>
          </tr>
        `;
      }).join("");
    }

    // Tab Struk Pembelian
    this.renderReceiptsSection();

    // Tab 2: Revenue / Omzet & Laba Bersih
    const finDate = document.getElementById("finDate");
    if (finDate && !finDate.value) finDate.value = new Date().toISOString().slice(0, 10);
    this.renderRevenueSection();

    // Tab 3: Schedule / Tutup Libur & Store Profile
    const s = this.state.store;
    document.getElementById("setOpenStatusMode").value = s.openStatusMode || "auto";
    document.getElementById("setHolidayNote").value = s.holidayNote || "Lapak sedang tutup libur hari ini.";
    document.getElementById("setOpenHour").value = s.openHour || "06:00";
    document.getElementById("setCloseHour").value = s.closeHour || "11:00";
    document.getElementById("setHours").value = s.hours || "Setiap Hari: 06.00 – 11.00 WIB";
    this.toggleHolidayNoteField();

    document.getElementById("setStoreName").value = s.name;
    document.getElementById("setLapakName").value = s.lapakName || s.name;
    document.getElementById("setWaNumber").value = s.waNumber;
    document.getElementById("setPhoneDisplay").value = s.phoneDisplay;
    const ownerInp = document.getElementById("setOwnerName");
    if (ownerInp) ownerInp.value = typeof s.ownerName === "string" ? s.ownerName : "Pak Yadi";
    document.getElementById("setEmail").value = s.email;
    document.getElementById("setAddress").value = s.address;
    document.getElementById("setGeminiKey").value = s.geminiApiKey || "";

    // Tab 4: Reviews
    this.renderAdminReviews();

    // Tab 5: Poster (sinkronkan tema aktif 5 tema)
    const activeTheme = this.state.store.posterTheme || PricePosterEngine.theme || "dark";
    PricePosterEngine.theme = activeTheme;
    document.querySelectorAll("#posterThemePills .pill").forEach(b => {
      b.classList.toggle("active", b.getAttribute("data-theme") === activeTheme);
    });
    PricePosterEngine.renderDailyPoster("adminPricePosterCanvas");

    // Tab 6: Maintenance
    this.renderMaintenanceAdminUI();

    // Tab 7: Sidik Jari / Biometrik
    this.renderBiometricAdminUI();

    // Tab 8: Akun Admin (Username & Password)
    this.renderAdminAccountUI();
  },

  syncHoursTextFromTime() {
    const o = (document.getElementById("setOpenHour")?.value || "05:00").replace(":", ".");
    const c = (document.getElementById("setCloseHour")?.value || "12:00").replace(":", ".");
    const hInp = document.getElementById("setHours");
    if (hInp) hInp.value = `Setiap Hari: ${o} – ${c} WIB`;
  },

  toggleHolidayNoteField() {
    const mode = document.getElementById("setOpenStatusMode")?.value;
    const wrap = document.getElementById("holidayNoteWrap");
    if (wrap) wrap.style.display = mode === "holiday" ? "block" : "none";
  },

  // =========================================================================
  // STRUK PEMBELIAN: STRUK MASUK OTOMATIS & BUAT / KIRIM STRUK DARI ADMIN
  // =========================================================================
  formatNowWIB() {
    const now = new Date();
    const d = now.toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" });
    const t = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    return `${d} ${t} WIB`;
  },

  normalizeWaNumber(raw) {
    let digits = String(raw || "").replace(/[^0-9]/g, "");
    if (!digits) return "";
    if (digits.startsWith("0")) digits = "62" + digits.slice(1);
    else if (digits.startsWith("8")) digits = "62" + digits;
    return digits;
  },

  generateReceiptNumber() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const prefix = `INV-${y}${m}${d}-`;
    const existing = (this.state?.receipts || []).filter(r => String(r.receiptNo || "").startsWith(prefix));
    const seq = String(existing.length + 1).padStart(3, "0");
    return `${prefix}${seq}`;
  },

  updateReceiptBadges() {
    const list = this.state?.receipts || [];
    const incomingList = list.filter(r => r.status === "masuk");
    const sentList = list.filter(r => r.status !== "masuk");
    const totalVal = sentList.reduce((s, r) => s + Number(r.totalAmount || 0), 0);

    const badge = document.getElementById("admReceiptIncomingBadge");
    if (badge) {
      badge.textContent = `${incomingList.length} Masuk`;
      badge.className = incomingList.length > 0 ? "badge badge-red badge-pulse-warn" : "badge badge-gold";
    }

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("rcpKpiIncoming", String(incomingList.length));
    set("rcpKpiSent", String(sentList.length));
    set("rcpKpiTotalValue", this.fmtRp(totalVal));
    this.updateAdminButtonUI();
  },

  async refreshReceiptsLive(showNotif = false) {
    try {
      const remoteReceipts = await FirebaseDB.fetchReceiptsOnly();
      if (!remoteReceipts) return;
      const prevIncoming = (this.state.receipts || []).filter(r => r.status === "masuk").length;
      const newIncoming = remoteReceipts.filter(r => r.status === "masuk").length;
      this.state.receipts = remoteReceipts;
      this.updateReceiptBadges();

      const rcpTab = document.getElementById("admTab_receipts");
      if (rcpTab && rcpTab.style.display !== "none") {
        this.renderReceiptsTableOnly();
      }
      if (newIncoming > prevIncoming && this.isAdmin) {
        this.showToast(`Ada ${newIncoming - prevIncoming} Struk Masuk baru dari pembeli. Silakan proses & kirim struk.`);
      } else if (showNotif) {
        this.showToast("Daftar Struk Masuk berhasil diperbarui dari Firebase.", "info");
      }
    } catch (err) {
      if (showNotif) this.showToast("Gagal memuat Struk Masuk: " + err.message, "err");
    }
  },

  renderReceiptsSection() {
    this.updateReceiptBadges();
    if (!this.receiptEditorItems || !this.receiptEditorItems.length) {
      this.resetReceiptEditor();
    } else {
      this.renderReceiptPreview();
    }
    this.renderReceiptsTableOnly();
  },

  resetReceiptEditor() {
    const editIdEl = document.getElementById("rcpEditingId");
    const numEl = document.getElementById("rcpNumber");
    const buyerEl = document.getElementById("rcpBuyerName");
    const waEl = document.getElementById("rcpBuyerWa");
    const payEl = document.getElementById("rcpPayStatus");
    const noteEl = document.getElementById("rcpNote");
    const titleEl = document.getElementById("rcpEditorTitle");
    const prevBadge = document.getElementById("rcpPreviewBadge");

    if (editIdEl) editIdEl.value = "";
    if (numEl) numEl.value = this.generateReceiptNumber();
    if (buyerEl) buyerEl.value = "";
    if (waEl) waEl.value = "";
    if (payEl) payEl.value = "LUNAS (Tunai di Lapak)";
    if (noteEl) noteEl.value = "";
    if (titleEl) titleEl.innerHTML = `<i class="fa-solid fa-receipt" style="color:var(--accent-gold);"></i> Buat Struk Pembelian Baru`;
    if (prevBadge) {
      prevBadge.textContent = "STRUK BARU";
      prevBadge.className = "badge badge-gold mono";
    }

    const firstProd = this.state.products[0] || DEFAULT_PRODUCTS[0];
    this.receiptEditorItems = [
      {
        productId: firstProd.id,
        productName: firstProd.name,
        code: firstProd.code,
        price: firstProd.price,
        qty: 1,
        cut: "Sesuai Standar",
        subtotal: firstProd.price
      }
    ];
    this.renderReceiptItemRows();
    this.renderReceiptPreview();
  },

  loadReceiptToEditor(receiptId) {
    const r = (this.state.receipts || []).find(x => x.id === receiptId);
    if (!r) return;

    document.getElementById("rcpEditingId").value = r.id;
    document.getElementById("rcpNumber").value = r.receiptNo || this.generateReceiptNumber();
    document.getElementById("rcpBuyerName").value = r.buyerName || "";
    document.getElementById("rcpBuyerWa").value = r.buyerWa || "";
    document.getElementById("rcpPayStatus").value = r.payStatus || "LUNAS (Tunai di Lapak)";
    document.getElementById("rcpNote").value = r.note || "";

    const titleEl = document.getElementById("rcpEditorTitle");
    if (titleEl) {
      titleEl.innerHTML = r.status === "masuk"
        ? `<i class="fa-solid fa-bell" style="color:var(--accent-gold);"></i> Proses Struk Masuk: ${r.receiptNo}`
        : `<i class="fa-solid fa-receipt" style="color:var(--accent-green);"></i> Edit Struk: ${r.receiptNo}`;
    }

    const prevBadge = document.getElementById("rcpPreviewBadge");
    if (prevBadge) {
      prevBadge.textContent = r.status === "masuk" ? "STRUK MASUK" : "TERKIRIM";
      prevBadge.className = r.status === "masuk" ? "badge badge-red mono" : "badge badge-green mono";
    }

    this.receiptEditorItems = (r.items && r.items.length ? r.items : []).map(it => Object.assign({}, it));
    if (!this.receiptEditorItems.length) {
      const p0 = this.state.products[0];
      this.receiptEditorItems.push({
        productId: p0.id,
        productName: p0.name,
        code: p0.code,
        price: p0.price,
        qty: 1,
        cut: "Sesuai Standar",
        subtotal: p0.price
      });
    }

    this.renderReceiptItemRows();
    this.renderReceiptPreview();
    document.getElementById("admTab_receipts")?.scrollIntoView({ behavior: "smooth", block: "start" });
    this.showToast(`Struk ${r.receiptNo} dimuat. Silakan cek detail lalu kirim ke pembeli.`, "info");
  },

  addReceiptItemRow() {
    const p0 = this.state.products[0] || DEFAULT_PRODUCTS[0];
    this.receiptEditorItems.push({
      productId: p0.id,
      productName: p0.name,
      code: p0.code,
      price: p0.price,
      qty: 1,
      cut: "Sesuai Standar",
      subtotal: p0.price
    });
    this.renderReceiptItemRows();
    this.renderReceiptPreview();
  },

  removeReceiptItemRow(idx) {
    if (this.receiptEditorItems.length <= 1) {
      this.showToast("Minimal harus ada 1 item ayam pada struk.", "info");
      return;
    }
    this.receiptEditorItems.splice(idx, 1);
    this.renderReceiptItemRows();
    this.renderReceiptPreview();
  },

  onReceiptItemProductChange(idx, productId) {
    const p = this.state.products.find(x => x.id === productId);
    const item = this.receiptEditorItems[idx];
    if (!p || !item) return;
    item.productId = p.id;
    item.productName = p.name;
    item.code = p.code;
    item.price = p.price;
    item.subtotal = Math.round((Number(item.qty) || 1) * p.price);
    this.renderReceiptItemRows();
    this.renderReceiptPreview();
  },

  onReceiptItemFieldChange(idx, field, val) {
    const item = this.receiptEditorItems[idx];
    if (!item) return;
    if (field === "qty") {
      item.qty = Math.max(0.1, Number(val) || 0.5);
    } else if (field === "price") {
      item.price = Math.max(0, Number(val) || 0);
    } else if (field === "cut") {
      item.cut = val;
    }
    item.subtotal = Math.round((Number(item.qty) || 1) * (Number(item.price) || 0));
    const subEl = document.getElementById(`rcpItemSub_${idx}`);
    if (subEl) subEl.textContent = this.fmtRp(item.subtotal);
    this.renderReceiptPreview();
  },

  renderReceiptItemRows() {
    const wrap = document.getElementById("rcpItemsContainer");
    if (!wrap) return;
    wrap.innerHTML = this.receiptEditorItems.map((it, idx) => {
      const optionsHtml = this.state.products.map(p =>
        `<option value="${p.id}" ${p.id === it.productId ? "selected" : ""}>${p.name} (${this.fmtRp(p.price)}/kg)</option>`
      ).join("");
      const cuts = ["Sesuai Standar", "Potong 4", "Potong 8", "Potong 12", "Fillet / Tanpa Tulang"];
      const cutOpts = cuts.map(c => `<option value="${c}" ${c === (it.cut || "Sesuai Standar") ? "selected" : ""}>${c}</option>`).join("");

      return `
        <div class="rcp-item-row">
          <div style="display:flex; gap:6px; align-items:center; margin-bottom:6px;">
            <select class="form-control" style="flex:1; padding:7px 10px; font-size:0.82rem;" onchange="App.onReceiptItemProductChange(${idx}, this.value)">
              ${optionsHtml}
            </select>
            <button type="button" class="btn btn-danger btn-sm" style="padding:6px 9px;" onclick="App.removeReceiptItemRow(${idx})" title="Hapus Baris">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
          <div style="display:grid; grid-template-columns: 88px 115px 1fr auto; gap:6px; align-items:center;">
            <div>
              <label style="font-size:0.66rem; color:var(--text-muted); display:block;">Berat (Kg)</label>
              <input type="number" class="form-control mono" style="padding:6px 8px; font-size:0.8rem;" value="${it.qty}" min="0.1" step="0.1" oninput="App.onReceiptItemFieldChange(${idx}, 'qty', this.value)" />
            </div>
            <div>
              <label style="font-size:0.66rem; color:var(--text-muted); display:block;">Harga / Kg</label>
              <input type="number" class="form-control mono" style="padding:6px 8px; font-size:0.8rem;" value="${it.price}" step="500" oninput="App.onReceiptItemFieldChange(${idx}, 'price', this.value)" />
            </div>
            <div>
              <label style="font-size:0.66rem; color:var(--text-muted); display:block;">Potongan</label>
              <select class="form-control" style="padding:6px 8px; font-size:0.78rem;" onchange="App.onReceiptItemFieldChange(${idx}, 'cut', this.value)">
                ${cutOpts}
              </select>
            </div>
            <div style="text-align:right; padding-top:12px;">
              <strong class="mono" id="rcpItemSub_${idx}" style="font-size:0.82rem; color:var(--accent-gold);">${this.fmtRp(it.subtotal)}</strong>
            </div>
          </div>
        </div>
      `;
    }).join("");
  },

  collectReceiptFormData(targetStatus = "terkirim") {
    const editingId = document.getElementById("rcpEditingId")?.value || "";
    const existing = editingId ? (this.state.receipts || []).find(x => x.id === editingId) : null;
    const receiptNo = (document.getElementById("rcpNumber")?.value || "").trim() || this.generateReceiptNumber();
    const buyerName = (document.getElementById("rcpBuyerName")?.value || "").trim() || "Pembeli Lapak";
    const buyerWa = (document.getElementById("rcpBuyerWa")?.value || "").trim();
    const payStatus = document.getElementById("rcpPayStatus")?.value || "LUNAS (Tunai di Lapak)";
    const note = (document.getElementById("rcpNote")?.value || "").trim();

    const items = (this.receiptEditorItems || []).map(it => {
      const qty = Math.max(0.1, Number(it.qty) || 1);
      const price = Math.max(0, Number(it.price) || 0);
      return {
        productId: it.productId,
        productName: it.productName,
        code: it.code || "",
        price,
        qty,
        cut: it.cut || "Sesuai Standar",
        subtotal: Math.round(qty * price)
      };
    });

    const totalAmount = items.reduce((s, it) => s + it.subtotal, 0);

    return {
      id: existing ? existing.id : ("STR-" + Date.now()),
      receiptNo,
      createdAt: existing?.createdAt || new Date().toISOString(),
      createdTimeLabel: existing?.createdTimeLabel || this.formatNowWIB(),
      buyerName,
      buyerWa,
      payStatus,
      status: targetStatus,
      sentAt: targetStatus === "terkirim" ? this.formatNowWIB() : (existing?.sentAt || null),
      note,
      items,
      totalAmount
    };
  },

  renderReceiptPreview() {
    const draft = this.collectReceiptFormData("terkirim");
    const totEl = document.getElementById("rcpTotalDisplay");
    if (totEl) totEl.textContent = this.fmtRp(draft.totalAmount);
    if (typeof ReceiptEngine !== "undefined") {
      ReceiptEngine.renderReceipt("adminReceiptCanvas", draft);
    }
  },

  async saveReceiptOnly() {
    if (!this.isAdmin) return;
    const rcp = this.collectReceiptFormData("terkirim");
    if (!Array.isArray(this.state.receipts)) this.state.receipts = [];
    const idx = this.state.receipts.findIndex(x => x.id === rcp.id);
    if (idx >= 0) this.state.receipts[idx] = rcp;
    else this.state.receipts.unshift(rcp);

    await FirebaseDB.saveReceipts(this.state.receipts);
    this.updateReceiptBadges();
    this.renderReceiptsTableOnly();
    this.renderReceiptPreview();
    this.showToast(`Struk ${rcp.receiptNo} tersimpan ke Firebase.`);
  },

  async saveAndSendReceiptWA() {
    if (!this.isAdmin) return;
    const rcp = this.collectReceiptFormData("terkirim");
    if (!Array.isArray(this.state.receipts)) this.state.receipts = [];
    const idx = this.state.receipts.findIndex(x => x.id === rcp.id);
    if (idx >= 0) this.state.receipts[idx] = rcp;
    else this.state.receipts.unshift(rcp);

    document.getElementById("rcpEditingId").value = rcp.id;
    const prevBadge = document.getElementById("rcpPreviewBadge");
    if (prevBadge) {
      prevBadge.textContent = "TERKIRIM";
      prevBadge.className = "badge badge-green mono";
    }

    await FirebaseDB.saveReceipts(this.state.receipts);
    this.updateReceiptBadges();
    this.renderReceiptsTableOnly();
    await ReceiptEngine.shareReceiptToWhatsApp("adminReceiptCanvas", rcp);
  },

  async quickSendReceiptWA(receiptId) {
    if (!this.isAdmin) return;
    const r = (this.state.receipts || []).find(x => x.id === receiptId);
    if (!r) return;
    r.status = "terkirim";
    r.sentAt = this.formatNowWIB();
    if (String(r.payStatus || "").includes("Bayar Saat Ambil")) {
      r.payStatus = "LUNAS (Tunai di Lapak)";
    }
    this.loadReceiptToEditor(r.id);
    await FirebaseDB.saveReceipts(this.state.receipts);
    this.updateReceiptBadges();
    this.renderReceiptsTableOnly();
    await ReceiptEngine.shareReceiptToWhatsApp("adminReceiptCanvas", r);
  },

  quickDownloadReceiptPNG(receiptId) {
    const r = (this.state.receipts || []).find(x => x.id === receiptId);
    if (!r) return;
    this.loadReceiptToEditor(r.id);
    ReceiptEngine.downloadReceipt("adminReceiptCanvas", r);
  },

  async deleteReceipt(receiptId) {
    if (!this.isAdmin) return;
    if (!confirm("Hapus struk pembelian ini dari Firebase?")) return;
    this.state.receipts = (this.state.receipts || []).filter(x => x.id !== receiptId);
    await FirebaseDB.saveReceipts(this.state.receipts);
    this.updateReceiptBadges();
    this.renderReceiptsTableOnly();
    if (document.getElementById("rcpEditingId")?.value === receiptId) {
      this.resetReceiptEditor();
    }
    this.showToast("Struk pembelian dihapus dari Firebase.");
  },

  recordReceiptToRevenue(receiptId) {
    const r = (this.state.receipts || []).find(x => x.id === receiptId);
    if (!r) return;
    const revTabBtn = Array.from(document.querySelectorAll("#adminPanelModal .tab-btn")).find(b => b.textContent.includes("Omzet"));
    this.switchAdminTab("revenue", revTabBtn);
    const omzInp = document.getElementById("finOmzet");
    const noteInp = document.getElementById("finNote");
    if (omzInp) omzInp.value = Number(r.totalAmount) || 0;
    if (noteInp) noteInp.value = `Struk ${r.receiptNo} (${r.buyerName})`;
    this.previewNetProfit();
    this.showToast(`Nominal ${this.fmtRp(r.totalAmount)} dari ${r.receiptNo} diisikan ke form Omzet. Silakan isi modal & simpan.`);
  },

  filterReceipts(filterVal, btn) {
    this.receiptFilter = filterVal;
    document.querySelectorAll("#rcpFilterPills .pill").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    this.renderReceiptsTableOnly();
  },

  renderReceiptsTableOnly() {
    const tbody = document.getElementById("adminReceiptsTable");
    if (!tbody) return;
    const all = this.state.receipts || [];
    const shown = all.filter(r => {
      if (this.receiptFilter === "masuk") return r.status === "masuk";
      if (this.receiptFilter === "terkirim") return r.status !== "masuk";
      return true;
    });

    if (!shown.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:18px; color:var(--text-muted);">Belum ada data struk pembelian untuk filter ini.</td></tr>`;
      return;
    }

    tbody.innerHTML = shown.map(r => {
      const isIncoming = r.status === "masuk";
      const itemsSummary = (r.items || []).map(it =>
        `<div>• <strong>${it.productName}</strong> (${it.qty} kg • ${it.cut || "Standar"})</div>`
      ).join("");
      const statusBadge = isIncoming
        ? `<span class="badge badge-red badge-pulse-warn"><i class="fa-solid fa-bell"></i> STRUK MASUK</span>`
        : `<span class="badge badge-green"><i class="fa-solid fa-check-double"></i> TERKIRIM</span>`;

      return `
        <tr style="${isIncoming ? 'background:rgba(245, 158, 11, 0.08);' : ''}">
          <td data-label="No. Struk & Waktu">
            <strong class="mono" style="color:var(--accent-gold);">${r.receiptNo}</strong>
            <div style="font-size:0.72rem; color:var(--text-muted);">${r.createdTimeLabel || "-"}</div>
          </td>
          <td data-label="Pembeli & WA">
            <strong>${r.buyerName || "Pembeli"}</strong>
            <div class="mono" style="font-size:0.72rem; color:var(--text-muted);">${r.buyerWa || "WA belum diisi"}</div>
          </td>
          <td data-label="Rincian Ayam" style="font-size:0.78rem;">${itemsSummary}</td>
          <td data-label="Total" class="mono" style="font-weight:800; color:var(--accent-gold);">${this.fmtRp(r.totalAmount)}</td>
          <td data-label="Status">${statusBadge}</td>
          <td data-label="Aksi Admin">
            <div style="display:flex; gap:5px; flex-wrap:wrap;">
              <button type="button" class="btn btn-wa btn-sm" style="padding:4px 9px; font-size:0.72rem;" onclick="App.quickSendReceiptWA('${r.id}')" title="Buat & Kirim Struk ke WA Pembeli">
                <i class="fa-brands fa-whatsapp"></i> ${isIncoming ? "Kirim Struk" : "Kirim Ulang"}
              </button>
              <button type="button" class="btn btn-gold btn-sm" style="padding:4px 9px; font-size:0.72rem;" onclick="App.loadReceiptToEditor('${r.id}')" title="Edit / Lihat Pratinjau Struk">
                <i class="fa-solid fa-pen-to-square"></i> Edit
              </button>
              <button type="button" class="btn btn-ghost btn-sm" style="padding:4px 8px; font-size:0.72rem;" onclick="App.quickDownloadReceiptPNG('${r.id}')" title="Unduh Gambar Struk PNG">
                <i class="fa-solid fa-download"></i>
              </button>
              <button type="button" class="btn btn-ghost btn-sm" style="padding:4px 8px; font-size:0.72rem;" onclick="App.recordReceiptToRevenue('${r.id}')" title="Catat ke Omzet Harian">
                <i class="fa-solid fa-chart-column"></i>
              </button>
              <button type="button" class="btn btn-danger btn-sm" style="padding:4px 8px; font-size:0.72rem;" onclick="App.deleteReceipt('${r.id}')" title="Hapus Struk">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  },

  // =========================================================================
  // LAPORAN PENDAPATAN OMZET & LABA BERSIH (KHUSUS ADMIN)
  // =========================================================================
  previewNetProfit() {
    const omz = Number(document.getElementById("finOmzet")?.value) || 0;
    const mod = Number(document.getElementById("finModal")?.value) || 0;
    const net = omz - mod;
    const el = document.getElementById("finProfitPreview");
    if (el) {
      el.textContent = this.fmtRp(net);
      el.style.color = net >= 0 ? "#34d399" : "#fb7185";
    }
  },

  async addRevenueEntry(e) {
    e.preventDefault();
    if (!this.isAdmin) return;
    const date = document.getElementById("finDate").value;
    const omzet = Number(document.getElementById("finOmzet").value) || 0;
    const modal = Number(document.getElementById("finModal").value) || 0;
    const note = document.getElementById("finNote").value.trim() || "Penjualan harian";

    if (!Array.isArray(this.state.revenues)) this.state.revenues = [];
    this.state.revenues.unshift({
      id: "OMZ-" + Date.now(),
      date,
      omzet,
      modal,
      note
    });
    // Sort newest first
    this.state.revenues.sort((a, b) => (b.date || "").localeCompare(a.date || ""));

    await this.persistToFirebase("Catatan Omzet & Laba Bersih tersimpan di Firebase.");
    document.getElementById("finOmzet").value = "";
    document.getElementById("finModal").value = "";
    document.getElementById("finNote").value = "";
    this.previewNetProfit();
    this.renderRevenueSection();
  },

  async deleteRevenueEntry(id) {
    if (!this.isAdmin) return;
    if (!confirm("Hapus catatan pendapatan ini dari Firebase?")) return;
    this.state.revenues = (this.state.revenues || []).filter(x => x.id !== id);
    await this.persistToFirebase("Catatan pendapatan dihapus dari Firebase.");
    this.renderRevenueSection();
  },

  async resetAllRevenues() {
    if (!this.isAdmin) return;
    if (!this.state.revenues || !this.state.revenues.length) {
      this.showToast("Data omzet dan laba bersih sudah kosong (Rp 0).", "info");
      return;
    }
    if (!confirm("Yakin ingin me-reset SEMUA data Omzet & Laba Bersih kembali ke nol di Firebase?")) return;
    this.state.revenues = [];
    await this.persistToFirebase("Semua data Omzet & Laba Bersih berhasil di-reset ke nol di Firebase.");
    this.renderRevenueSection();
  },

  renderRevenueSection() {
    const list = this.state.revenues || [];
    const totalOmzet = list.reduce((s, r) => s + Number(r.omzet || 0), 0);
    const totalModal = list.reduce((s, r) => s + Number(r.modal || 0), 0);
    const totalProfit = totalOmzet - totalModal;
    const margin = totalOmzet > 0 ? ((totalProfit / totalOmzet) * 100).toFixed(1) : "0.0";

    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set("revKpiOmzet", this.fmtRp(totalOmzet));
    set("revKpiModal", this.fmtRp(totalModal));
    set("revKpiProfit", this.fmtRp(totalProfit));
    set("revKpiMargin", `${margin}%`);

    const tbody = document.getElementById("adminRevenueTable");
    if (tbody) {
      if (!list.length) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:18px; color:var(--text-muted);">Belum ada catatan pendapatan.</td></tr>`;
      } else {
        tbody.innerHTML = list.map(r => {
          const net = Number(r.omzet || 0) - Number(r.modal || 0);
          return `
            <tr>
              <td data-label="Tanggal" class="mono"><strong>${r.date}</strong></td>
              <td data-label="Omzet" class="mono" style="color:var(--accent-blue); font-weight:700;">${this.fmtRp(r.omzet)}</td>
              <td data-label="Modal" class="mono" style="color:var(--accent-red);">${this.fmtRp(r.modal)}</td>
              <td data-label="Laba Bersih" class="mono" style="color:${net >= 0 ? '#34d399' : '#fb7185'}; font-weight:800;">${this.fmtRp(net)}</td>
              <td data-label="Catatan" style="font-size:0.78rem; color:var(--text-muted);">${r.note || "-"}</td>
              <td data-label="Aksi">
                <button type="button" class="btn btn-danger btn-sm" onclick="App.deleteRevenueEntry('${r.id}')"><i class="fa-solid fa-trash"></i></button>
              </td>
            </tr>
          `;
        }).join("");
      }
    }

    // Render Chart.js Omzet vs Laba Bersih
    const ctx = document.getElementById("adminRevenueChart");
    if (ctx && typeof Chart !== "undefined") {
      const sorted = [...list].sort((a, b) => (a.date || "").localeCompare(b.date || "")).slice(-10);
      if (this.revenueChart) this.revenueChart.destroy();
      const chartLabels = sorted.length ? sorted.map(x => x.date.slice(5)) : ["Belum Ada Data"];
      const chartOmzet = sorted.length ? sorted.map(x => Number(x.omzet)) : [0];
      const chartProfit = sorted.length ? sorted.map(x => Number(x.omzet) - Number(x.modal)) : [0];
      this.revenueChart = new Chart(ctx, {
        type: "bar",
        data: {
          labels: chartLabels,
          datasets: [
            { label: "Omzet", data: chartOmzet, backgroundColor: "rgba(56, 189, 248, 0.75)", borderRadius: 5 },
            { label: "Laba Bersih", data: chartProfit, backgroundColor: "rgba(16, 185, 129, 0.85)", borderRadius: 5 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: "#9ca3af", font: { size: 11 } } } },
          scales: {
            x: { ticks: { color: "#9ca3af", font: { size: 10 } } },
            y: { ticks: { color: "#9ca3af", font: { size: 10 }, callback: v => "Rp " + (v / 1000000).toFixed(1) + "jt" } }
          }
        }
      });
    }
  },

  exportRevenueCSV() {
    const list = this.state.revenues || [];
    if (!list.length) {
      this.showToast("Belum ada data omzet untuk di-export.", "info");
      return;
    }
    let csv = "Tanggal,Omzet (Rp),Modal / Biaya (Rp),Laba Bersih (Rp),Catatan\n";
    list.forEach(r => {
      const net = Number(r.omzet || 0) - Number(r.modal || 0);
      csv += `"${r.date}",${r.omzet},${r.modal},${net},"${(r.note || "").replace(/"/g, '""')}"\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Laporan_Omzet_LabaBersih_JOSJIS_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    this.showToast("Laporan Omzet & Laba Bersih (.CSV) berhasil diunduh.");
  },

  renderAdminReviews() {
    const tbody = document.getElementById("adminReviewsTable");
    const badge = document.getElementById("admRevCountBadge");
    if (badge) badge.textContent = this.state.reviews.length;
    if (!tbody) return;

    if (!this.state.reviews.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:20px; color:var(--text-muted);">Belum ada ulasan pelanggan.</td></tr>`;
      return;
    }

    tbody.innerHTML = this.state.reviews.map(r => `
      <tr>
        <td data-label="Pelanggan"><strong>${r.userName}</strong><br><small style="color:var(--text-muted);">${r.date}</small></td>
        <td data-label="Produk" style="font-size:0.8rem;">${r.productName}</td>
        <td data-label="Rating" style="color:#fbbf24; white-space:nowrap;">${"★".repeat(r.rating)}</td>
        <td data-label="Komentar" style="max-width:280px; font-size:0.8rem; color:var(--text-muted);">${r.comment}</td>
        <td data-label="Aksi">
          <button type="button" class="btn btn-danger btn-sm" onclick="App.deleteReview('${r.id}')">
            <i class="fa-solid fa-trash"></i> Hapus
          </button>
        </td>
      </tr>
    `).join("");
  },

  // =========================================================================
  // ADMIN SAVE ACTIONS (ALL DIRECT TO FIREBASE)
  // =========================================================================
  async toggleProductAvailability(id) {
    const p = this.state.products.find(x => x.id === id);
    if (!p) return;
    p.available = !(p.available !== false);
    await this.persistToFirebase(`Status ${p.name} diubah menjadi ${p.available ? "TERSEDIA" : "HABIS"}.`);
    this.renderAll();
    this.renderAdminPanel();
  },

  async saveAllAdminChanges() {
    const now = new Date();
    const pad = n => String(n).padStart(2, "0");
    const stamp = `${pad(now.getDate())}/${pad(now.getMonth() + 1)} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    let changedCount = 0;

    this.state.products.forEach(p => {
      const newP = Number(document.getElementById("inpPrice_" + p.id)?.value);
      if (!isNaN(newP) && newP > 0 && newP !== p.price) {
        p.price = newP;
        if (!Array.isArray(p.priceHistory)) p.priceHistory = [];
        p.priceHistory.push({ label: stamp, price: newP });
        if (p.priceHistory.length > 14) p.priceHistory.shift();
        changedCount++;
      }
    });

    await this.persistToFirebase(changedCount > 0
      ? `${changedCount} harga berhasil disimpan ke Firebase. Grafik & Poster WA otomatis diperbarui.`
      : "Data berhasil disinkronkan ke Firebase.");
    this.renderAll();
    this.updateMarketChart();
    this.renderAdminPanel();
  },

  async saveStoreAndSchedule(e) {
    e.preventDefault();
    if (!this.isAdmin) return;

    const btns = document.querySelectorAll(".js-store-save-btn");
    const prevTexts = [];
    btns.forEach((b, idx) => {
      prevTexts[idx] = b.innerHTML;
      b.disabled = true;
      b.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan ke Firebase...';
    });

    try {
      const openH = document.getElementById("setOpenHour").value || "06:00";
      const closeH = document.getElementById("setCloseHour").value || "11:00";
      const customHours = document.getElementById("setHours").value.trim();

      const updatedStore = {
        name: document.getElementById("setStoreName").value.trim() || this.state.store.name,
        lapakName: document.getElementById("setLapakName").value.trim() || this.state.store.lapakName,
        waNumber: document.getElementById("setWaNumber").value.replace(/[^0-9]/g, "") || this.state.store.waNumber,
        phoneDisplay: document.getElementById("setPhoneDisplay").value.trim() || this.state.store.phoneDisplay,
        ownerName: (document.getElementById("setOwnerName")?.value ?? "").trim(),
        email: document.getElementById("setEmail").value.trim(),
        address: document.getElementById("setAddress").value.trim() || this.state.store.address,
        geminiApiKey: document.getElementById("setGeminiKey").value.trim(),
        openStatusMode: document.getElementById("setOpenStatusMode").value,
        holidayNote: document.getElementById("setHolidayNote").value.trim() || "Lapak sedang tutup libur hari ini.",
        openHour: openH,
        closeHour: closeH,
        hours: customHours || `Setiap Hari: ${openH.replace(":", ".")} – ${closeH.replace(":", ".")} WIB`
      };

      if (this.activeBranch === "mbah" && updatedStore.address) {
        const q = encodeURIComponent(updatedStore.address);
        updatedStore.mapsEmbed = `https://www.google.com/maps?q=${q}&output=embed`;
        updatedStore.mapsLink = `https://maps.google.com/?q=${q}`;
      }
      Object.assign(this.state.store, updatedStore);

      // Simpan langsung dengan PATCH ke /store.json (cepat & tidak tertimpa saat refresh)
      await FirebaseDB.patchStore(updatedStore);
      const stEl = document.getElementById("adminFirebaseStatus");
      if (stEl) {
        const jam = new Date().toLocaleTimeString("id-ID");
        stEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> Profil, Alamat, WA, Jam & Email tersimpan permanen (${jam} WIB)`;
      }

      this.saveOfflineContactsSnapshot();
      this.renderAll();
      this.renderAdminPanel();
      this.showToast("Alamat, WA, Jam Operasional & Email tersimpan permanen di Firebase.");
    } catch (err) {
      this.showToast("Gagal menyimpan ke Firebase: " + err.message, "err");
    } finally {
      btns.forEach((b, idx) => {
        b.disabled = false;
        if (prevTexts[idx]) b.innerHTML = prevTexts[idx];
      });
    }
  },

  compressImageFile(file, maxDim, callback) {
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        callback(c.toDataURL("image/jpeg", 0.82));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  },

  uploadProductPhoto(e, productId) {
    const file = e.target.files?.[0];
    if (!file) return;
    this.compressImageFile(file, 680, async dataUrl => {
      const p = this.state.products.find(x => x.id === productId);
      if (p) {
        p.image = dataUrl;
        await this.persistToFirebase(`Foto ${p.name} berhasil disimpan ke Firebase.`);
        this.renderAll();
        this.renderAdminPanel();
      }
    });
  },

  async changeStockAutoMode(mode) {
    if (!this.isAdmin) return;
    this.state.store.stockAutoMode = mode === "manual" ? "manual" : "auto_close";
    await this.persistToFirebase(
      this.state.store.stockAutoMode === "auto_close"
        ? "Mode Stok Otomatis aktif (tutup otomatis tertulis Habis)."
        : "Mode Stok Manual aktif (mengikuti tombol tiap produk)."
    );
    this.renderAll();
    this.renderAdminPanel();
  },

  uploadHeroPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    this.compressImageFile(file, 1200, async dataUrl => {
      this.state.store.heroImage = dataUrl;
      await this.persistToFirebase("Foto Lapak (Hero) berhasil diganti dan disimpan ke Firebase.");
      this.renderStoreInfo();
    });
    e.target.value = "";
  },

  uploadLogoPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const isPng = file.type === "image/png" || file.type === "image/webp";
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = async () => {
        const maxDim = 420;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        const dataUrl = isPng ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.88);
        this.state.store.logoImage = dataUrl;
        PricePosterEngine.logoImg = null;
        PricePosterEngine.loadedSrc = null;
        await this.persistToFirebase("Logo website berhasil diganti dan disimpan ke Firebase.");
        this.renderStoreInfo();
        PricePosterEngine.renderAllPosters();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  },

  async resetDefaultMedia() {
    if (!this.isAdmin) return;
    if (!confirm("Kembalikan Foto Lapak (Hero) dan Logo Web ke gambar bawaan?")) return;
    const defStore = FirebaseDB.getDefaultStore();
    this.state.store.heroImage = defStore.heroImage;
    this.state.store.logoImage = defStore.logoImage;
    PricePosterEngine.logoImg = null;
    PricePosterEngine.loadedSrc = null;
    const fav = document.getElementById("siteFavicon");
    if (fav) fav.href = "images/favicon.png";
    await this.persistToFirebase("Foto Lapak dan Logo Web dikembalikan ke bawaan.");
    this.renderStoreInfo();
    PricePosterEngine.renderAllPosters();
  },

  setPosterTheme(t, btn) {
    document.querySelectorAll("#posterThemePills .pill").forEach(b => {
      b.classList.toggle("active", btn ? b === btn : b.getAttribute("data-theme") === t);
    });
    PricePosterEngine.setTheme(t);
    if (this.state?.store) {
      this.state.store.posterTheme = t;
      if (this.isAdmin) {
        FirebaseDB.patchStore({ posterTheme: t }).catch(() => {});
      }
    }
  },

  toggleTheme() {
    const html = document.documentElement;
    const dark = html.getAttribute("data-theme") === "dark";
    html.setAttribute("data-theme", dark ? "light" : "dark");
    const btn = document.getElementById("themeToggleBtn");
    if (btn) btn.innerHTML = dark ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
  },

  promptInstallPWA() {
    PWAManager.promptInstall();
  },

  async triggerNativePWAInstall() {
    const ok = await PWAManager.triggerNativePrompt();
    if (!ok) {
      this.showToast("Silakan ikuti langkah di bawah untuk memasang ke layar utama HP.", "info");
    }
  },

  switchPwaGuideTab(platform) {
    const isIos = platform === "ios";
    document.getElementById("pwaTabAndroidBtn")?.classList.toggle("active", !isIos);
    document.getElementById("pwaTabIosBtn")?.classList.toggle("active", isIos);
    const aEl = document.getElementById("pwaGuideAndroid");
    const iEl = document.getElementById("pwaGuideIos");
    if (aEl) aEl.style.display = isIos ? "none" : "block";
    if (iEl) iEl.style.display = isIos ? "block" : "none";
  },

  dismissPWABanner() {
    PWAManager.markDismissed();
    const banner = document.getElementById("pwaInstallBanner");
    if (banner) banner.classList.remove("show");
  },

  GUIDE_TABS: ["lapak", "install", "josjis", "buimam"],
  currentGuideTab: "lapak",

  syncBuyerGuideDynamicInfo() {
    const sAyah = this.branches?.ayah?.store || DEFAULT_STORE;
    const sMbah = this.branches?.mbah?.store || DEFAULT_STORE_MBAH;
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };

    setTxt("guideHoursGeneral", sAyah.hours || "Setiap Hari: 06.00 – 11.00 WIB");
    setTxt("guideAyahName", sAyah.name || "Ayam Potong JOSJIS");
    setTxt("guideAyahAddr", sAyah.address || DEFAULT_STORE.address);
    setTxt("guideAyahPhone", sAyah.phoneDisplay || "0857-3225-2033");
    setTxt("guideAyahPhoneStep", `${sAyah.phoneDisplay || "0857-3225-2033"}${sAyah.ownerName ? " (" + sAyah.ownerName + ")" : ""}`);
    setTxt("guideAyahHoursStep", sAyah.hours || "06.00 – 11.00 WIB");

    setTxt("guideMbahName", sMbah.name || "Ayam Potong Bu Imam");
    setTxt("guideMbahAddr", sMbah.address || DEFAULT_STORE_MBAH.address);
    setTxt("guideMbahPhone", sMbah.phoneDisplay || "0812-3150-2778");
    setTxt("guideMbahPhoneStep", `${sMbah.phoneDisplay || "0812-3150-2778"}${sMbah.ownerName ? " (" + sMbah.ownerName + ")" : ""}`);
    setTxt("guideMbahHoursStep", sMbah.hours || "06.00 – 11.00 WIB");
  },

  openBuyerGuideModal(tab = "lapak") {
    this.syncBuyerGuideDynamicInfo();
    const validTab = this.GUIDE_TABS.includes(tab) ? tab : "lapak";
    this.switchBuyerGuideTab(validTab);
    this.openModal("buyerGuideModal");
  },

  switchBuyerGuideTab(tab) {
    const idx = this.GUIDE_TABS.indexOf(tab);
    const activeTab = idx >= 0 ? tab : "lapak";
    const activeIdx = idx >= 0 ? idx : 0;
    this.currentGuideTab = activeTab;

    this.GUIDE_TABS.forEach(t => {
      document.getElementById("guideTabBtn_" + t)?.classList.toggle("active", t === activeTab);
      const pane = document.getElementById("guidePane_" + t);
      if (pane) pane.style.display = t === activeTab ? "block" : "none";
    });

    const counter = document.getElementById("guideStepCounter");
    const prevBtn = document.getElementById("guidePrevBtn");
    const nextBtn = document.getElementById("guideNextBtn");
    if (counter) counter.textContent = `${activeIdx + 1} / ${this.GUIDE_TABS.length}`;
    if (prevBtn) prevBtn.disabled = activeIdx === 0;
    if (nextBtn) {
      if (activeIdx === this.GUIDE_TABS.length - 1) {
        nextBtn.innerHTML = '<i class="fa-solid fa-check"></i> Selesai';
      } else {
        nextBtn.innerHTML = 'Berikutnya <i class="fa-solid fa-arrow-right"></i>';
      }
    }
  },

  stepBuyerGuide(delta) {
    const curIdx = this.GUIDE_TABS.indexOf(this.currentGuideTab);
    const nextIdx = curIdx + delta;
    if (nextIdx < 0) return;
    if (nextIdx >= this.GUIDE_TABS.length) {
      this.closeModal("buyerGuideModal");
      return;
    }
    this.switchBuyerGuideTab(this.GUIDE_TABS[nextIdx]);
  },

  openGuideBranchAction(branchKey) {
    this.closeModal("buyerGuideModal");
    this.selectBranch(branchKey);
    setTimeout(() => {
      document.getElementById("produk")?.scrollIntoView({ behavior: "smooth" });
    }, 180);
  },

  saveOfflineContactsSnapshot() {
    try {
      const pickPublic = (st, fallback) => {
        const src = st || fallback;
        return {
          name: src.name || fallback.name,
          ownerName: typeof src.ownerName === "string" ? src.ownerName : fallback.ownerName,
          address: src.address || fallback.address,
          phoneDisplay: src.phoneDisplay || fallback.phoneDisplay,
          hours: src.hours || fallback.hours
        };
      };
      const snapshot = {
        ayah: pickPublic(this.branches?.ayah?.store, DEFAULT_STORE),
        mbah: pickPublic(this.branches?.mbah?.store, DEFAULT_STORE_MBAH)
      };
      localStorage.setItem("josjis_offline_contacts_v1", JSON.stringify(snapshot));
    } catch (e) {}
  },

  openModal(id) { document.getElementById(id)?.classList.add("open"); },
  closeModal(id) { document.getElementById(id)?.classList.remove("open"); }
};

window.addEventListener("click", (e) => {
  if (e.target.classList && e.target.classList.contains("modal-overlay")) {
    if (e.target.id === "branchSelectorModal" && !App.hasChosenBranch) return;
    e.target.classList.remove("open");
  }
});

window.addEventListener("resize", () => {
  const lbl = document.getElementById("navInstallPwaLabel");
  if (lbl) lbl.textContent = window.innerWidth <= 860 ? "App" : "Install App";
});

document.addEventListener("DOMContentLoaded", () => App.init());
