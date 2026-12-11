/* ==========================================================================
   APP CONTROLLER v5 — AYAM POTONG JOSJIS (100% FIREBASE REALTIME DATABASE)
   - Tanpa LocalStorage & Tanpa XAMPP
   - Resep Makanan Olahan Ayam + Pesan Bahan via WA (Tanpa tanda seru)
   - Status Buka / Tutup / TUTUP LIBUR dari Panel Admin (sinkron ke Footer)
   - Laporan Pendapatan Omzet & Laba Bersih khusus Admin setelah Login
   - Grafik Harga 100% Sinkron Panel Admin & Tampilan Presisi HP
   ========================================================================== */
const App = {
  state: null,
  isAdmin: false,
  selectedCategory: "Semua",
  selectedRecipeCategory: "Semua",
  currentDetailProductId: null,
  currentRecipeId: null,
  reviewRating: 5,
  reviewFilter: 0,
  tickerPaused: false,
  marketChart: null,
  revenueChart: null,

  async init() {
    // Gunakan data bawaan sejenak sambil menarik data live dari Firebase agar tampilan instan
    this.state = FirebaseDB.createInitialState();
    this.populateSelects();
    this.startClock();
    this.setupMobileNavHighlight();
    this.renderAll();
    this.initMarketChart();

    // Langsung ambil data terbaru dari Firebase Realtime Database
    await this.refreshFromFirebase(false);

    // Sinkron otomatis tiap 25 detik untuk pengunjung (berhenti sejenak saat Admin sedang mengedit modal)
    setInterval(() => {
      const adminOpen = document.getElementById("adminPanelModal")?.classList.contains("open");
      if (!adminOpen) this.refreshFromFirebase(false);
    }, 25000);
  },

  async refreshFromFirebase(showNotif = false) {
    try {
      const remote = await FirebaseDB.loadState();
      if (remote) {
        this.state = remote;
        this.populateSelects();
        this.renderAll();
        this.updateMarketChart();
        if (this.isAdmin && document.getElementById("adminPanelModal")?.classList.contains("open")) {
          this.renderAdminPanel();
        }
        if (showNotif) this.showToast("Data terbaru berhasil dimuat dari Firebase.", "info");
      }
    } catch (err) {
      if (showNotif) this.showToast("Gagal terhubung ke Firebase: " + err.message, "err");
    }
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

    // 2. Banner Tutup Libur di bagian atas
    const hBanner = document.getElementById("holidayBanner");
    const hBannerTxt = document.getElementById("holidayBannerText");
    if (hBanner) {
      hBanner.classList.toggle("show", op.code === "holiday");
    }
    if (hBannerTxt) {
      hBannerTxt.textContent = s.holidayNote || "Lapak sedang tutup libur hari ini.";
    }

    // 3. Hero status badge (Gambar 3)
    const heroStatusBadge = document.getElementById("heroStatusBadge");
    if (heroStatusBadge) {
      const openShort = this.formatShortHour(s.openHour, "6");
      const closeShort = this.formatShortHour(s.closeHour, "11");
      if (op.code === "holiday") {
        heroStatusBadge.className = "badge badge-red";
        heroStatusBadge.innerHTML = `<i class="fa-solid fa-calendar-xmark"></i> TUTUP LIBUR — ${s.holidayNote}`;
      } else if (op.code === "open") {
        heroStatusBadge.className = "badge badge-green";
        heroStatusBadge.innerHTML = `<i class="fa-solid fa-circle-check"></i> Lapak Ayam Potong Jossjis buka setiap hari mulai jam ${openShort} - ${closeShort} WIB`;
      } else {
        heroStatusBadge.className = "badge badge-red";
        heroStatusBadge.innerHTML = `<i class="fa-solid fa-clock"></i> Lapak Ayam Potong Jossjis buka setiap hari mulai jam ${openShort} - ${closeShort} WIB`;
      }
    }

    // Jika status buka/tutup berubah dan mode stok otomatis aktif, langsung perbarui kartu produk & poster
    if (this._lastOpCode && this._lastOpCode !== op.code && (s.stockAutoMode || "auto_close") === "auto_close") {
      this._lastOpCode = op.code;
      this.renderGallery();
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

    let upCount = 0;
    let downCount = 0;
    const items = this.state.products.map(p => {
      const diff = p.price - p.prevPrice;
      const pct = p.prevPrice ? ((diff / p.prevPrice) * 100).toFixed(1) : "0.0";
      if (diff > 0) upCount++;
      else if (diff < 0) downCount++;
      const cls = diff > 0 ? "tick-up" : diff < 0 ? "tick-down" : "tick-flat";
      const sym = diff > 0 ? `▲ +${pct}%` : diff < 0 ? `▼ ${pct}%` : "▬ 0.0%";
      return `
        <span class="tick-chip mono">
          <span class="tick-code">${p.code}</span>
          <span>${this.fmtRp(p.price)}</span>
          <span class="${cls}">${sym}</span>
        </span>
      `;
    }).join("");
    track.innerHTML = items + items;

    const idxEl = document.getElementById("ihsgIndexBadge");
    if (idxEl) {
      idxEl.textContent = upCount > downCount ? "NAIK ▲" : downCount > upCount ? "TURUN ▼" : "STABIL ▬";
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

    const diff = prod.price - prod.prevPrice;
    const minVal = Math.min(...prices);
    const maxVal = Math.max(...prices);
    const pad = Math.max(1000, Math.round((maxVal - minVal) * 0.25 / 500) * 500);

    this.marketChart.data.labels = labels;
    this.marketChart.data.datasets[0].data = prices;
    this.marketChart.data.datasets[0].borderColor = diff < 0 ? "#f43f5e" : "#10b981";
    this.marketChart.data.datasets[0].backgroundColor = diff < 0 ? "rgba(244,63,94,0.14)" : "rgba(16,185,129,0.14)";
    this.marketChart.options.scales.y.suggestedMin = Math.max(0, minVal - pad);
    this.marketChart.options.scales.y.suggestedMax = maxVal + pad;
    this.marketChart.update();

    const st = document.getElementById("chartLiveStatus");
    if (st) {
      const diffTxt = diff > 0
        ? `<span style="color:#34d399;">▲ +${this.fmtRp(diff)}</span>`
        : diff < 0
          ? `<span style="color:#fb7185;">▼ -${this.fmtRp(Math.abs(diff))}</span>`
          : `<span style="color:#9ca3af;">▬ Stabil</span>`;
      st.innerHTML = `${prod.code}: <span style="color:var(--accent-gold);">${this.fmtRp(prod.price)}/kg</span> ${diffTxt}`;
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
    this.applyOperationalStatusUI();
    this.applyMaintenanceUI();
    this.renderTicker();
    this.renderGallery();
    this.renderRecipes();
    this.renderReviews();
    this.updateAdminButtonUI();
    PricePosterEngine.renderAllPosters();
  },

  renderStoreInfo() {
    const s = this.state.store;
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set("navStoreName", s.name.toUpperCase());
    set("locStoreName", s.name);
    set("locLapakSub", `Nama Lapak: ${s.lapakName || s.name} (Khusus Ayam Potong Horen)`);
    set("locAddress", s.address);
    const ownerStr = typeof s.ownerName === "string" ? s.ownerName.trim() : "Pak Yadi";
    const phoneLabel = (!ownerStr || (s.phoneDisplay || "").toLowerCase().includes(ownerStr.toLowerCase()))
      ? s.phoneDisplay
      : `${s.phoneDisplay} (${ownerStr})`;
    set("locPhone", phoneLabel);
    set("locHours", s.hours);
    set("locEmail", s.email);
    set("footerStoreName", s.name);
    set("footerStoreInfo", `Lapak ${s.lapakName || s.name} • ${s.address} • WA: ${phoneLabel}`);
    set("heroOverlayDesc", `Pesan via WhatsApp ${phoneLabel} lalu ambil langsung di lapak — mohon maaf tidak menerima pengiriman.`);

    const heroImg = document.getElementById("heroMainImg");
    if (heroImg && s.heroImage) heroImg.src = s.heroImage;

    const logoSrc = s.logoImage || "images/logo-josjis.png";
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
    const tel = document.getElementById("locTelLink");
    if (tel) tel.href = `tel:${s.phoneDisplay.replace(/[^0-9+]/g, "")}`;
    const mLink = document.getElementById("locMapsLink");
    if (mLink && s.mapsLink) mLink.href = s.mapsLink;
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
              Protein ${p.nutritionPer100g.protein} / 100g • Klik untuk gizi & pesan WA
            </div>
            <div class="cut-price-row">
              <div class="cut-price mono">${this.fmtRp(p.price)}<small style="font-size:0.7rem; color:var(--text-muted);"> /kg</small></div>
              ${statusBadge}
            </div>
          </div>
        </article>
      `;
    }).join("");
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

    const diff = p.price - p.prevPrice;
    const diffEl = document.getElementById("detPriceDiff");
    diffEl.className = `badge mono ${diff > 0 ? 'badge-green' : diff < 0 ? 'badge-red' : 'badge-blue'}`;
    diffEl.textContent = diff > 0 ? `▲ +${this.fmtRp(diff)}` : diff < 0 ? `▼ -${this.fmtRp(Math.abs(diff))}` : "▬ Harga Stabil";

    document.getElementById("detOrderQty").value = 1;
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
  buildSingleProductWAText(p, qty = 1, cut = "Sesuai Standar") {
    const today = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const totalHarga = this.fmtRp(p.price * qty);
    const statusWeb = (this.isProductAvailableNow(p) && !this.isMaintenanceActive()) ? "Aktif" : "Tidak Aktif";
    return `Halo *${this.state.store.name}* (Lapak ${this.state.store.lapakName || this.state.store.name}).\nSaya ingin memesan daging ayam potong horen melalui website dengan *Harga Terbaru Hari Ini* (${today}):\n\n• Produk: *${p.name}* (${p.code})\n• Harga Terbaru: *${this.fmtRp(p.price)} / kg*\n• Jumlah Pesanan: *${qty} kg*\n• Potongan: ${cut}\n• Harga: *${totalHarga}*\n• Status Web: ${statusWeb}\n• Pengambilan: Datang langsung ke Lapak (Mohon maaf, tidak menerima pengiriman)\n\nSaya akan datang langsung ke lapak untuk pengambilan. Mohon info konfirmasi pesanannya ya. Terima kasih.`;
  },

  buildDailyPriceListText() {
    const today = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const lines = this.state.products.map((p, i) =>
      `${i + 1}. *${p.name}* — *${this.fmtRp(p.price)}/kg* (${this.isProductAvailableNow(p) ? 'Tersedia' : 'Habis'})`
    ).join("\n");
    return `Halo *${this.state.store.name}*.\nBerikut *Daftar Harga Ayam Potong Horen Terbaru Hari Ini* (${today}) dari website:\n\n${lines}\n\nCatatan: Mohon maaf tidak menerima pengiriman, pembeli datang langsung ke lapak.\nSaya ingin memesan atau tanya info lebih lanjut mengenai daging ayam potong di atas. Terima kasih.`;
  },

  orderDetailViaWA() {
    if (this.isPurchaseBlocked()) { this.notifyMaintenanceBlocked(); return; }
    const p = this.state.products.find(x => x.id === this.currentDetailProductId);
    if (!p) return;
    const qty = Math.max(0.5, Number(document.getElementById("detOrderQty")?.value) || 1);
    const cut = document.getElementById("detOrderCut")?.value || "Sesuai Standar";
    const msg = this.buildSingleProductWAText(p, qty, cut);
    window.open(`https://wa.me/${this.state.store.waNumber}?text=${encodeURIComponent(msg)}`, "_blank");
  },

  shareDetailCardWA() {
    if (this.isPurchaseBlocked()) { this.notifyMaintenanceBlocked(); return; }
    if (!this.currentDetailProductId) return;
    PricePosterEngine.shareSingleProductCardToWA(this.currentDetailProductId);
  },

  openWhatsAppPriceList() {
    if (this.isPurchaseBlocked()) { this.notifyMaintenanceBlocked(); return; }
    const msg = this.buildDailyPriceListText();
    window.open(`https://wa.me/${this.state.store.waNumber}?text=${encodeURIComponent(msg)}`, "_blank");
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
      btn.className = "btn btn-gold btn-sm";
      btn.innerHTML = `<i class="fa-solid fa-sliders"></i> <span class="hide-xs">Panel </span>Admin`;
      btn.onclick = () => this.openAdminPanel();
    } else {
      btn.className = "btn btn-ghost btn-sm";
      btn.innerHTML = `<i class="fa-solid fa-user-lock"></i> Admin`;
      btn.onclick = () => this.openAdminLoginModal();
    }
  },

  openAdminLoginModal() {
    if (this.isAdmin) { this.openAdminPanel(); return; }
    document.getElementById("admUsername").value = "";
    document.getElementById("admPass").value = "";
    this.openModal("adminLoginModal");
  },

  toggleAdminPass() {
    const inp = document.getElementById("admPass");
    const eye = document.getElementById("admPassEye");
    if (!inp) return;
    const isHidden = inp.type === "password";
    inp.type = isHidden ? "text" : "password";
    if (eye) eye.className = isHidden ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";
  },

  handleAdminLogin(e) {
    e.preventDefault();
    const uname = document.getElementById("admUsername").value.trim();
    const pw = document.getElementById("admPass").value;
    if (uname.toLowerCase() === DEFAULT_ADMIN.username.toLowerCase() && pw === DEFAULT_ADMIN.password) {
      this.isAdmin = true;
      this.closeModal("adminLoginModal");
      this.renderReviews();
      this.updateAdminButtonUI();
      this.applyMaintenanceUI();
      this.openAdminPanel();
      this.showToast(`Selamat datang, ${DEFAULT_ADMIN.username}.`);
    } else {
      this.showToast("Username atau password Admin salah.", "err");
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
    if (name === "poster") PricePosterEngine.renderDailyPoster("adminPricePosterCanvas");
    if (name === "reviews") this.renderAdminReviews();
    if (name === "revenue") this.renderRevenueSection();
    if (name === "maintenance") this.renderMaintenanceAdminUI();
  },

  renderAdminPanel() {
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

    // Tab 5: Poster
    PricePosterEngine.renderDailyPoster("adminPricePosterCanvas");

    // Tab 6: Maintenance
    this.renderMaintenanceAdminUI();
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
        p.prevPrice = p.price;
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
        email: document.getElementById("setEmail").value.trim() || this.state.store.email,
        address: document.getElementById("setAddress").value.trim() || this.state.store.address,
        geminiApiKey: document.getElementById("setGeminiKey").value.trim(),
        openStatusMode: document.getElementById("setOpenStatusMode").value,
        holidayNote: document.getElementById("setHolidayNote").value.trim() || "Lapak sedang tutup libur hari ini.",
        openHour: openH,
        closeHour: closeH,
        hours: customHours || `Setiap Hari: ${openH.replace(":", ".")} – ${closeH.replace(":", ".")} WIB`
      };

      Object.assign(this.state.store, updatedStore);

      // Simpan langsung dengan PATCH ke /store.json (cepat & tidak tertimpa saat refresh)
      await FirebaseDB.patchStore(updatedStore);
      const stEl = document.getElementById("adminFirebaseStatus");
      if (stEl) {
        const jam = new Date().toLocaleTimeString("id-ID");
        stEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> Profil, Alamat, WA, Jam & Email tersimpan permanen (${jam} WIB)`;
      }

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
    this.state.store.heroImage = DEFAULT_STORE.heroImage;
    this.state.store.logoImage = DEFAULT_STORE.logoImage;
    PricePosterEngine.logoImg = null;
    PricePosterEngine.loadedSrc = null;
    const fav = document.getElementById("siteFavicon");
    if (fav) fav.href = "images/favicon.png";
    await this.persistToFirebase("Foto Lapak dan Logo Web dikembalikan ke bawaan.");
    this.renderStoreInfo();
    PricePosterEngine.renderAllPosters();
  },

  setPosterTheme(t, btn) {
    document.querySelectorAll("#admTab_poster .pill").forEach(b => b.classList.remove("active"));
    if (btn) btn.classList.add("active");
    PricePosterEngine.setTheme(t);
  },

  toggleTheme() {
    const html = document.documentElement;
    const dark = html.getAttribute("data-theme") === "dark";
    html.setAttribute("data-theme", dark ? "light" : "dark");
    const btn = document.getElementById("themeToggleBtn");
    if (btn) btn.innerHTML = dark ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
  },

  openModal(id) { document.getElementById(id)?.classList.add("open"); },
  closeModal(id) { document.getElementById(id)?.classList.remove("open"); }
};

window.addEventListener("click", (e) => {
  if (e.target.classList && e.target.classList.contains("modal-overlay")) {
    e.target.classList.remove("open");
  }
});

document.addEventListener("DOMContentLoaded", () => App.init());
