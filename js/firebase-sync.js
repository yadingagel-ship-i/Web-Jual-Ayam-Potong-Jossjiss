/* ==========================================================================
   FIREBASE REALTIME DATABASE ENGINE — DUAL LAPAK (PAK YADI & BU IMAM / MBAH)
   //* Lapak Ayah tetap memakai /josjis_ayam_db.json (100% aman & tidak berubah)
   //* Lapak Mbah memakai node terpisah /bu_imam_ayam_db.json di Firebase yang sama
   ========================================================================== */
const FIREBASE_DB_URL = "https://ayam-potong-josjis-default-rtdb.asia-southeast1.firebasedatabase.app";

const BRANCH_NODES = {
  ayah: "/josjis_ayam_db",
  mbah: "/bu_imam_ayam_db"
};

const FirebaseDB = {
  activeBranch: "ayah",

  setActiveBranch(branchKey) {
    this.activeBranch = branchKey === "mbah" ? "mbah" : "ayah";
  },

  getNodePrefix(branchKey = null) {
    const key = (branchKey || this.activeBranch) === "mbah" ? "mbah" : "ayah";
    return BRANCH_NODES[key];
  },

  getDefaultStore(branchKey = null) {
    const key = (branchKey || this.activeBranch) === "mbah" ? "mbah" : "ayah";
    return key === "mbah" ? DEFAULT_STORE_MBAH : DEFAULT_STORE;
  },

  getEndpoint(bustCache = false, branchKey = null) {
    const base = FIREBASE_DB_URL.replace(/\/+$/, "") + this.getNodePrefix(branchKey) + ".json";
    return bustCache ? `${base}?_t=${Date.now()}` : base;
  },

  getStoreEndpoint(branchKey = null) {
    return FIREBASE_DB_URL.replace(/\/+$/, "") + this.getNodePrefix(branchKey) + "/store.json";
  },

  getReceiptsEndpoint(bustCache = false, branchKey = null) {
    const base = FIREBASE_DB_URL.replace(/\/+$/, "") + this.getNodePrefix(branchKey) + "/receipts.json";
    return bustCache ? `${base}?_t=${Date.now()}` : base;
  },

  toArray(val) {
    if (Array.isArray(val)) return val.filter(Boolean);
    if (val && typeof val === "object") return Object.values(val).filter(Boolean);
    return [];
  },

  createInitialState(branchKey = null) {
    const key = (branchKey || this.activeBranch) === "mbah" ? "mbah" : "ayah";
    const defStore = this.getDefaultStore(key);
    return {
      store: JSON.parse(JSON.stringify(defStore)),
      products: JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)),
      recipes: JSON.parse(JSON.stringify(DEFAULT_RECIPES)),
      reviews: [],
      revenues: [],
      receipts: [],
      lastPriceUpdate: new Date().toLocaleString("id-ID")
    };
  },

  normalizeState(data, branchKey = null) {
    const key = (branchKey || this.activeBranch) === "mbah" ? "mbah" : "ayah";
    const defStore = this.getDefaultStore(key);
    const fallback = this.createInitialState(key);
    const prods = this.toArray(data.products);
    const recs = this.toArray(data.recipes);
    const state = {
      store: Object.assign({}, fallback.store, data.store || {}),
      products: prods.length ? prods : fallback.products,
      recipes: recs.length ? recs : fallback.recipes,
      reviews: this.toArray(data.reviews),
      revenues: this.toArray(data.revenues),
      receipts: this.toArray(data.receipts).map(r => Object.assign({}, r, {
        items: this.toArray(r.items)
      })),
      lastPriceUpdate: data.lastPriceUpdate || new Date().toLocaleString("id-ID")
    };

    let needsSync = false;

    //* Pastikan mode phoneOnly selalu terkunci sesuai cabang
    state.store.phoneOnly = (key === "mbah");

    if (typeof state.store.ownerName !== "string") {
      state.store.ownerName = defStore.ownerName;
      needsSync = true;
    }
    if (typeof state.store.maintenanceEnabled !== "boolean") state.store.maintenanceEnabled = false;
    if (!["catalog_only", "full_lock"].includes(state.store.maintenanceMode)) state.store.maintenanceMode = "catalog_only";
    if (!state.store.maintenanceMessage) state.store.maintenanceMessage = defStore.maintenanceMessage;
    if (!state.store.maintenanceEstimate) state.store.maintenanceEstimate = defStore.maintenanceEstimate;
    if (!["auto_close", "manual"].includes(state.store.stockAutoMode)) {
      state.store.stockAutoMode = "auto_close";
      needsSync = true;
    }
    if (!["dark", "light", "gold", "emerald", "crimson"].includes(state.store.posterTheme)) {
      state.store.posterTheme = "dark";
    }
    if (key === "ayah") {
      if (typeof state.store.biometricEnabled !== "boolean") state.store.biometricEnabled = true;
      state.store.biometricDevices = this.toArray(state.store.biometricDevices);
      if (typeof state.store.adminUsername !== "string" || !state.store.adminUsername.trim()) {
        state.store.adminUsername = DEFAULT_ADMIN.username;
      }
      if (typeof state.store.adminPasswordHash !== "string") state.store.adminPasswordHash = "";
      if (typeof state.store.adminPasswordSalt !== "string") state.store.adminPasswordSalt = "";
      if (typeof state.store.adminCredUpdatedAt !== "string") state.store.adminCredUpdatedAt = "";
    }

    //* Patokan Google Maps tiap cabang (No. 121 untuk Ayah, No. 97 untuk Mbah)
    if (key === "ayah") {
      state.store.mapsEmbed = DEFAULT_STORE.mapsEmbed;
      state.store.mapsLink = DEFAULT_STORE.mapsLink;
    } else {
      if (!state.store.mapsEmbed) state.store.mapsEmbed = DEFAULT_STORE_MBAH.mapsEmbed;
      if (!state.store.mapsLink) state.store.mapsLink = DEFAULT_STORE_MBAH.mapsLink;
    }

    //* 1. Otomatis tambahkan produk baru dari DEFAULT_PRODUCTS bila belum ada di Firebase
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

    //* 2. Otomatis tambahkan resep baru bila belum ada di Firebase
    const existingRecIds = new Set(state.recipes.map(r => r.id));
    DEFAULT_RECIPES.forEach(defRec => {
      if (!existingRecIds.has(defRec.id)) {
        state.recipes.push(JSON.parse(JSON.stringify(defRec)));
        needsSync = true;
      }
    });

    //* 3. Sinkronkan gambar masakan jadi pada setiap resep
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

  async loadState(branchKey = null) {
    const key = (branchKey || this.activeBranch) === "mbah" ? "mbah" : "ayah";
    const res = await fetch(this.getEndpoint(true, key), { cache: "no-store" });
    if (!res.ok) {
      throw new Error("Koneksi Firebase gagal (HTTP " + res.status + ")");
    }
    const data = await res.json();
    if (!data || !data.products) {
      const initial = this.createInitialState(key);
      await this.saveState(initial, key);
      return initial;
    }
    const normalized = this.normalizeState(data, key);
    if (normalized._needsSync) {
      delete normalized._needsSync;
      try { await this.saveState(normalized, key); } catch (e) {}
    } else {
      delete normalized._needsSync;
    }
    return normalized;
  },

  async loadAllBranches() {
    const [ayahRes, mbahRes] = await Promise.allSettled([
      this.loadState("ayah"),
      this.loadState("mbah")
    ]);
    return {
      ayah: ayahRes.status === "fulfilled" ? ayahRes.value : null,
      mbah: mbahRes.status === "fulfilled" ? mbahRes.value : null
    };
  },

  async fetchStoreOnly(branchKey = null) {
    const key = (branchKey || this.activeBranch) === "mbah" ? "mbah" : "ayah";
    const url = `${this.getStoreEndpoint(key)}?_t=${Date.now()}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const raw = await res.json();
    return raw && typeof raw === "object" ? raw : null;
  },

  async patchStore(storeObj, branchKey = null) {
    const key = (branchKey || this.activeBranch) === "mbah" ? "mbah" : "ayah";
    const res = await fetch(this.getStoreEndpoint(key), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(storeObj)
    });
    if (!res.ok) {
      throw new Error("Gagal menyimpan profil ke Firebase (HTTP " + res.status + ")");
    }
    return true;
  },

  async fetchReceiptsOnly(branchKey = null) {
    const key = (branchKey || this.activeBranch) === "mbah" ? "mbah" : "ayah";
    const res = await fetch(this.getReceiptsEndpoint(true, key), { cache: "no-store" });
    if (!res.ok) return null;
    const raw = await res.json();
    return this.toArray(raw).map(r => Object.assign({}, r, {
      items: this.toArray(r.items)
    }));
  },

  async saveReceipts(receiptsArr, branchKey = null) {
    const key = (branchKey || this.activeBranch) === "mbah" ? "mbah" : "ayah";
    const clean = (Array.isArray(receiptsArr) ? receiptsArr : []).map(r => Object.assign({}, r, {
      items: Array.isArray(r.items) ? r.items : []
    }));
    const res = await fetch(this.getReceiptsEndpoint(false, key), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(clean)
    });
    if (!res.ok) {
      throw new Error("Gagal menyimpan struk ke Firebase (HTTP " + res.status + ")");
    }
    return true;
  },

  async saveState(state, branchKey = null) {
    const key = (branchKey || this.activeBranch) === "mbah" ? "mbah" : "ayah";
    const cleanState = Object.assign({}, state);
    delete cleanState._needsSync;
    cleanState.lastPriceUpdate = new Date().toLocaleString("id-ID");
    state.lastPriceUpdate = cleanState.lastPriceUpdate;
    const res = await fetch(this.getEndpoint(false, key), {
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
