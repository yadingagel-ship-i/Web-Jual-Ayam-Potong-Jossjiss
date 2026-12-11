/* ==========================================================================
   FIREBASE REALTIME DATABASE ENGINE — AYAM POTONG JOSJIS
   100% Penyimpanan di Firebase Realtime Database (Tanpa XAMPP & LocalStorage)
   ========================================================================== */
const FIREBASE_DB_URL = "https://ayam-potong-josjis-default-rtdb.asia-southeast1.firebasedatabase.app";
const FIREBASE_NODE = "/josjis_ayam_db.json";
const FIREBASE_STORE_NODE = "/josjis_ayam_db/store.json";

const FirebaseDB = {
  getEndpoint(bustCache = false) {
    const base = FIREBASE_DB_URL.replace(/\/+$/, "") + FIREBASE_NODE;
    return bustCache ? `${base}?_t=${Date.now()}` : base;
  },

  getStoreEndpoint() {
    return FIREBASE_DB_URL.replace(/\/+$/, "") + FIREBASE_STORE_NODE;
  },

  toArray(val) {
    if (Array.isArray(val)) return val.filter(Boolean);
    if (val && typeof val === "object") return Object.values(val).filter(Boolean);
    return [];
  },

  createInitialState() {
    return {
      store: JSON.parse(JSON.stringify(DEFAULT_STORE)),
      products: JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)),
      recipes: JSON.parse(JSON.stringify(DEFAULT_RECIPES)),
      reviews: [],
      revenues: [],
      lastPriceUpdate: new Date().toLocaleString("id-ID")
    };
  },

  normalizeState(data) {
    const fallback = this.createInitialState();
    const prods = this.toArray(data.products);
    const recs = this.toArray(data.recipes);
    const state = {
      store: Object.assign({}, fallback.store, data.store || {}),
      products: prods.length ? prods : fallback.products,
      recipes: recs.length ? recs : fallback.recipes,
      reviews: this.toArray(data.reviews),
      revenues: this.toArray(data.revenues),
      lastPriceUpdate: data.lastPriceUpdate || new Date().toLocaleString("id-ID")
    };

    let needsSync = false;

    // Pastikan field boolean & mode valid tanpa menimpa Alamat, Telp, Jam, atau Email yang diubah Admin
    if (typeof state.store.ownerName !== "string") {
      state.store.ownerName = DEFAULT_STORE.ownerName;
      needsSync = true;
    }
    if (typeof state.store.maintenanceEnabled !== "boolean") state.store.maintenanceEnabled = false;
    if (!["catalog_only", "full_lock"].includes(state.store.maintenanceMode)) state.store.maintenanceMode = "catalog_only";
    if (!state.store.maintenanceMessage) state.store.maintenanceMessage = DEFAULT_STORE.maintenanceMessage;
    if (!state.store.maintenanceEstimate) state.store.maintenanceEstimate = DEFAULT_STORE.maintenanceEstimate;
    if (!["auto_close", "manual"].includes(state.store.stockAutoMode)) {
      state.store.stockAutoMode = "auto_close";
      needsSync = true;
    }

    // Patokan Google Maps tetap di titik Gg. XVI No.121 Ngagelrejo
    state.store.mapsEmbed = DEFAULT_STORE.mapsEmbed;
    state.store.mapsLink = DEFAULT_STORE.mapsLink;

    // 1. Otomatis tambahkan produk baru dari DEFAULT_PRODUCTS bila belum ada di Firebase
    const existingProdIds = new Set(state.products.map(p => p.id));
    DEFAULT_PRODUCTS.forEach(defProd => {
      if (!existingProdIds.has(defProd.id)) {
        state.products.push(JSON.parse(JSON.stringify(defProd)));
        needsSync = true;
      }
    });

    state.products.forEach(p => {
      if (typeof p.available !== "boolean") p.available = true;
      if (p.category && /pelengkap/i.test(p.category)) {
        p.category = "Jeroan";
        needsSync = true;
      }
      p.priceHistory = this.toArray(p.priceHistory);
      if (!p.priceHistory.length) {
        p.priceHistory = [{ label: "Hari Ini", price: p.price }];
      }
    });

    // 2. Otomatis tambahkan resep baru bila belum ada di Firebase
    const existingRecIds = new Set(state.recipes.map(r => r.id));
    DEFAULT_RECIPES.forEach(defRec => {
      if (!existingRecIds.has(defRec.id)) {
        state.recipes.push(JSON.parse(JSON.stringify(defRec)));
        needsSync = true;
      }
    });

    // 3. Sinkronkan gambar masakan jadi pada setiap resep
    const defaultRecipeMap = {};
    DEFAULT_RECIPES.forEach(r => { defaultRecipeMap[r.id] = r.image; });
    state.recipes.forEach(r => {
      if (defaultRecipeMap[r.id] && r.image !== defaultRecipeMap[r.id]) {
        r.image = defaultRecipeMap[r.id];
        needsSync = true;
      }
    });

    state._needsSync = needsSync;
    return state;
  },

  async loadState() {
    const res = await fetch(this.getEndpoint(true), { cache: "no-store" });
    if (!res.ok) {
      throw new Error("Koneksi Firebase gagal (HTTP " + res.status + ")");
    }
    const data = await res.json();
    if (!data || !data.products) {
      const initial = this.createInitialState();
      await this.saveState(initial);
      return initial;
    }
    const normalized = this.normalizeState(data);
    if (normalized._needsSync) {
      delete normalized._needsSync;
      try { await this.saveState(normalized); } catch (e) {}
    } else {
      delete normalized._needsSync;
    }
    return normalized;
  },

  async patchStore(storeObj) {
    const res = await fetch(this.getStoreEndpoint(), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(storeObj)
    });
    if (!res.ok) {
      throw new Error("Gagal menyimpan profil ke Firebase (HTTP " + res.status + ")");
    }
    return true;
  },

  async saveState(state) {
    const cleanState = Object.assign({}, state);
    delete cleanState._needsSync;
    cleanState.lastPriceUpdate = new Date().toLocaleString("id-ID");
    state.lastPriceUpdate = cleanState.lastPriceUpdate;
    const res = await fetch(this.getEndpoint(false), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cleanState)
    });
    if (!res.ok) {
      throw new Error("Gagal menyimpan ke Firebase (HTTP " + res.status + ")");
    }
    return true;
  }
};
