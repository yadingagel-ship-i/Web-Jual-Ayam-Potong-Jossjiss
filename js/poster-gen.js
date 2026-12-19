/* ==========================================================================
   AUTO-GENERATOR GAMBAR DAFTAR HARGA AYAM POTONG HOREN HARIAN (PNG HD)
   Dilengkapi Logo JOSJIS, Nomor WA (Pak Yadi), & Auto Word-Wrap Anti Terpotong
   ========================================================================== */
const PricePosterEngine = {
  theme: "dark",
  logoImg: null,
  loadedSrc: null,

  preloadLogo(cb) {
    const targetSrc = App.state?.store?.logoImage || "images/logo-josjis.png";
    if (this.logoImg && this.logoImg.complete && this.loadedSrc === targetSrc) {
      if (cb) cb();
      return;
    }
    const img = new Image();
    if (!targetSrc.startsWith("data:")) img.crossOrigin = "anonymous";
    img.onload = () => { this.logoImg = img; this.loadedSrc = targetSrc; if (cb) cb(); };
    img.onerror = () => { this.logoImg = null; this.loadedSrc = targetSrc; if (cb) cb(); };
    img.src = targetSrc;
  },

  setTheme(t) {
    this.theme = t;
    this.renderAllPosters();
  },

  formatRp(n) {
    return "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
  },

  getFormattedPhone() {
    const raw = (App.state?.store?.phoneDisplay || "0857-3225-2033").trim();
    const owner = typeof App.state?.store?.ownerName === "string"
      ? App.state.store.ownerName.trim()
      : "Pak Yadi";
    if (!owner) return raw;
    if (raw.toLowerCase().includes(owner.toLowerCase())) return raw;
    return `${raw} (${owner})`;
  },

  getLapakAddressLine(store) {
    const st = store || App.state?.store || {};
    const lapak = (st.lapakName || st.name || "Ayam Potong Jossjiss").replace(/\s+/g, " ").trim();
    const prefix = /^lapak\b/i.test(lapak) ? lapak : `Lapak ${lapak}`;
    const addr = (st.address || "").replace(/\s+/g, " ").trim();
    return addr ? `${prefix} • ${addr}` : prefix;
  },

  wrapTextLines(ctx, text, maxWidth) {
    const rawWords = String(text || "").split(/\s+/).filter(Boolean);
    const words = [];
    for (const w of rawWords) {
      if (ctx.measureText(w).width <= maxWidth) {
        words.push(w);
      } else {
        let buf = "";
        for (const ch of w) {
          const next = buf + ch;
          if (ctx.measureText(next).width > maxWidth && buf) {
            words.push(buf);
            buf = ch;
          } else {
            buf = next;
          }
        }
        if (buf) words.push(buf);
      }
    }

    const lines = [];
    let current = "";
    for (const word of words) {
      const test = current ? current + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines.length ? lines : [""];
  },

  renderDailyPoster(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !App.state) return;
    const drawNow = () => this._drawDailyPoster(canvas);
    const targetSrc = App.state?.store?.logoImage || "images/logo-josjis.png";
    if (!this.logoImg || this.loadedSrc !== targetSrc) this.preloadLogo(drawNow);
    else drawNow();
  },

  THEMES: {
    dark: {
      bgStart: "#14171f", bgEnd: "#0b0d12",
      border: "rgba(245, 158, 11, 0.45)",
      headStart: "#f59e0b", headEnd: "#ea580c", headText: "#111827",
      colHead: "#9ca3af", divider: "rgba(255,255,255,0.12)",
      rowEven: "rgba(255,255,255,0.035)",
      name: "#f8fafc", sub: "#9ca3af", price: "#fbbf24",
      availBg: "rgba(16,185,129,0.18)", availTxt: "#10b981",
      emptyBg: "rgba(244,63,94,0.18)", emptyTxt: "#f43f5e",
      footerBg: "rgba(34, 197, 94, 0.14)", footerStatus: "#4ade80", footerAddr: "#cbd5e1", footerNote: "#fcd34d"
    },
    light: {
      bgStart: "#ffffff", bgEnd: "#f3f4f6",
      border: "#e5e7eb",
      headStart: "#f59e0b", headEnd: "#ea580c", headText: "#111827",
      colHead: "#6b7280", divider: "#e5e7eb",
      rowEven: "#f9fafb",
      name: "#111827", sub: "#6b7280", price: "#b45309",
      availBg: "rgba(16,185,129,0.15)", availTxt: "#047857",
      emptyBg: "rgba(244,63,94,0.14)", emptyTxt: "#be123c",
      footerBg: "#111827", footerStatus: "#ffffff", footerAddr: "#d1d5db", footerNote: "#fbbf24"
    },
    gold: {
      bgStart: "#1c1509", bgEnd: "#0f1115",
      border: "rgba(251, 191, 36, 0.62)",
      headStart: "#fbbf24", headEnd: "#b45309", headText: "#111827",
      colHead: "#d6c39c", divider: "rgba(251,191,36,0.22)",
      rowEven: "rgba(251, 191, 36, 0.065)",
      name: "#fef3c7", sub: "#d6c39c", price: "#fde047",
      availBg: "rgba(16,185,129,0.2)", availTxt: "#34d399",
      emptyBg: "rgba(244,63,94,0.2)", emptyTxt: "#fb7185",
      footerBg: "rgba(245, 158, 11, 0.16)", footerStatus: "#fde047", footerAddr: "#e5d8b8", footerNote: "#fef08a"
    },
    emerald: {
      bgStart: "#071c15", bgEnd: "#04100c",
      border: "rgba(16, 185, 129, 0.58)",
      headStart: "#10b981", headEnd: "#047857", headText: "#ffffff",
      colHead: "#86efac", divider: "rgba(16,185,129,0.22)",
      rowEven: "rgba(16, 185, 129, 0.085)",
      name: "#ecfdf5", sub: "#94b8a8", price: "#fbbf24",
      availBg: "rgba(34,197,94,0.24)", availTxt: "#4ade80",
      emptyBg: "rgba(244,63,94,0.22)", emptyTxt: "#fb7185",
      footerBg: "rgba(16, 185, 129, 0.18)", footerStatus: "#6ee7b7", footerAddr: "#d1fae5", footerNote: "#fde68a"
    },
    crimson: {
      bgStart: "#220a0f", bgEnd: "#0f0507",
      border: "rgba(244, 63, 94, 0.58)",
      headStart: "#dc2626", headEnd: "#ea580c", headText: "#ffffff",
      colHead: "#fda4af", divider: "rgba(244,63,94,0.24)",
      rowEven: "rgba(244, 63, 94, 0.085)",
      name: "#fff1f2", sub: "#d6a3ab", price: "#fde047",
      availBg: "rgba(16,185,129,0.22)", availTxt: "#34d399",
      emptyBg: "rgba(244,63,94,0.26)", emptyTxt: "#fda4af",
      footerBg: "rgba(220, 38, 38, 0.18)", footerStatus: "#fde047", footerAddr: "#ffe4e6", footerNote: "#fed7aa"
    }
  },

  _drawDailyPoster(canvas) {
    const ctx = canvas.getContext("2d");
    const W = 900;
    const products = App.state.products;
    const pal = this.THEMES[this.theme] || this.THEMES.dark;
    const opStatus = App.getOperationalStatus();

    const phoneWithOwner = this.getFormattedPhone();
    const isPhoneOnly = typeof App.isPhoneOnlyBranch === "function" && App.isPhoneOnlyBranch();
    const contactTag = isPhoneOnly ? "Telepon Langsung" : "WhatsApp";
    const statusLine = opStatus.code === "holiday"
      ? `${contactTag}: ${phoneWithOwner}  |  STATUS: TUTUP LIBUR`
      : `${contactTag}: ${phoneWithOwner}  |  ${App.state.store.hours}`;
    const addrFull = this.getLapakAddressLine(App.state.store);

    const innerMaxW = W - 136;
    ctx.font = "800 17px 'Plus Jakarta Sans', sans-serif";
    const statusLines = this.wrapTextLines(ctx, statusLine, innerMaxW);
    ctx.font = "500 13.5px 'Plus Jakarta Sans', sans-serif";
    const addrLines = this.wrapTextLines(ctx, addrFull, innerMaxW);

    const noteFull = isPhoneOnly
      ? "* Harga sewaktu-waktu bisa berubah. Pemesanan khusus via Telepon Langsung / datang ke lapak (tidak menerima chat WA & pengiriman)."
      : "* Harga sewaktu-waktu bisa berubah. Mohon maaf tidak menerima pengiriman (pembeli datang langsung ke lapak).";
    ctx.font = "italic 600 12.5px 'Plus Jakarta Sans', sans-serif";
    const noteLines = this.wrapTextLines(ctx, noteFull, innerMaxW);
    const statusLineH = 25;
    const addrLineH = 21;
    const noteLineH = 19;
    const footerH = 22 + (statusLines.length * statusLineH) + 8 + (addrLines.length * addrLineH) + 8 + (noteLines.length * noteLineH) + 16;
    const rowsEndY = 278 + products.length * 68;
    const fy = rowsEndY + 14;
    const H = fy + footerH + 38;

    canvas.width = W;
    canvas.height = H;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, pal.bgStart);
    grad.addColorStop(1, pal.bgEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, W - 36, H - 36);

    const headGrad = ctx.createLinearGradient(40, 40, W - 40, 210);
    if (opStatus.code === "holiday") {
      headGrad.addColorStop(0, "#be123c");
      headGrad.addColorStop(1, "#881337");
    } else {
      headGrad.addColorStop(0, pal.headStart);
      headGrad.addColorStop(1, pal.headEnd);
    }
    ctx.fillStyle = headGrad;
    this.roundRect(ctx, 42, 42, W - 84, 158, 20);
    ctx.fill();

    const textX = this.logoImg ? 198 : 72;
    if (this.logoImg && this.logoImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(118, 121, 58, 0, Math.PI * 2);
      ctx.fillStyle = "#14161b";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
      ctx.clip();
      ctx.drawImage(this.logoImg, 64, 67, 108, 108);
      ctx.restore();
    }

    const now = new Date();
    const dateLabel = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const timeLabel = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB";

    ctx.fillStyle = opStatus.code === "holiday" ? "#ffffff" : pal.headText;
    ctx.font = "800 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(
      opStatus.code === "holiday"
        ? "INFO OPERASIONAL: LAPAK SEDANG TUTUP LIBUR"
        : "DAFTAR HARGA DAGING AYAM POTONG HOREN TERBARU",
      textX, 84
    );

    ctx.font = "800 36px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText((App.state.store.name || "AYAM POTONG JOSJIS").toUpperCase(), textX, 134);

    ctx.font = "700 16px 'JetBrains Mono', monospace";
    ctx.fillText(`Update: ${dateLabel} • ${timeLabel}`, textX, 174);

    const yHead = 248;
    ctx.fillStyle = pal.colHead;
    ctx.font = "700 16px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("POTONGAN AYAM HOREN SEGAR (PER 1 KG)", 58, yHead);
    ctx.fillText("STATUS", 535, yHead);
    ctx.textAlign = "right";
    ctx.fillText("HARGA TERBARU / KG", W - 58, yHead);
    ctx.textAlign = "left";

    ctx.strokeStyle = pal.divider;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(48, yHead + 14);
    ctx.lineTo(W - 48, yHead + 14);
    ctx.stroke();

    let y = 278;
    products.forEach((p, idx) => {
      if (idx % 2 === 0) {
        ctx.fillStyle = pal.rowEven;
        this.roundRect(ctx, 44, y - 6, W - 88, 56, 10);
        ctx.fill();
      }

      ctx.fillStyle = pal.name;
      ctx.font = "700 20px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(`${idx + 1}. ${p.name}`, 60, y + 22);

      ctx.fillStyle = pal.sub;
      ctx.font = "600 13px 'JetBrains Mono', monospace";
      const cleanCat = String(p.category || "").replace(/\s*&\s*Pelengkap/gi, "").trim();
      ctx.fillText(`${p.code} • ${cleanCat}`, 84, y + 42);

      const isAvail = App.isProductAvailableNow(p);
      ctx.fillStyle = isAvail ? pal.availBg : pal.emptyBg;
      this.roundRect(ctx, 515, y + 7, 120, 30, 15);
      ctx.fill();

      ctx.fillStyle = isAvail ? pal.availTxt : pal.emptyTxt;
      ctx.font = "700 14px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(isAvail ? "TERSEDIA" : "HABIS", 575, y + 27);

      ctx.textAlign = "right";
      ctx.fillStyle = pal.price;
      ctx.font = "800 24px 'JetBrains Mono', monospace";
      ctx.fillText(this.formatRp(p.price), W - 60, y + 33);

      ctx.textAlign = "left";
      y += 68;
    });

    ctx.fillStyle = pal.footerBg;
    this.roundRect(ctx, 42, fy, W - 84, footerH, 14);
    ctx.fill();

    let curY = fy + 32;
    ctx.fillStyle = pal.footerStatus;
    ctx.font = "800 17px 'Plus Jakarta Sans', sans-serif";
    statusLines.forEach(line => {
      ctx.fillText(line, 66, curY);
      curY += statusLineH;
    });

    curY += 4;
    ctx.fillStyle = pal.footerAddr;
    ctx.font = "500 13.5px 'Plus Jakarta Sans', sans-serif";
    addrLines.forEach(line => {
      ctx.fillText(line, 66, curY);
      curY += addrLineH;
    });

    curY += 5;
    ctx.fillStyle = pal.footerNote;
    ctx.font = "italic 600 12.5px 'Plus Jakarta Sans', sans-serif";
    noteLines.forEach(line => {
      ctx.fillText(line, 66, curY);
      curY += noteLineH;
    });
  },

  renderAllPosters() {
    this.renderDailyPoster("homePricePosterCanvas");
    this.renderDailyPoster("adminPricePosterCanvas");
  },

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  },

  downloadPoster(canvasId = "homePricePosterCanvas") {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    this._drawDailyPoster(canvas);
    const a = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    const slug = (typeof App.isPhoneOnlyBranch === "function" && App.isPhoneOnlyBranch()) ? "BuImam" : "JOSJIS";
    a.download = `Daftar_Harga_AyamPotong_${slug}_${today}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    App.showToast("Gambar Poster Daftar Harga Terbaru (.PNG) berhasil diunduh.");
  },

  async sharePosterToWhatsApp(canvasId = "homePricePosterCanvas") {
    if (canvasId === "homePricePosterCanvas" && App.isContactBlocked()) { App.notifyContactBlocked(); return; }
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    this._drawDailyPoster(canvas);

    const slug = (typeof App.isPhoneOnlyBranch === "function" && App.isPhoneOnlyBranch()) ? "BuImam" : "JOSJIS";
    try {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      const today = new Date().toISOString().slice(0, 10);
      const file = new File([blob], `Harga_AyamPotong_${slug}_${today}.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Poster Harga Terbaru - ${App.state.store.name}`,
          files: [file]
        });
        return;
      }
    } catch (e) {}

    this.downloadPoster(canvasId);
    setTimeout(() => {
      const url = `https://wa.me/${App.state.store.waNumber}`;
      window.open(url, "_blank");
    }, 450);
    App.showToast("Poster Harga PNG terunduh. Silakan lampirkan gambar poster langsung di WhatsApp.", "info");
  },

  async shareSingleProductCardToWA(productId) {
    const p = App.state.products.find(x => x.id === productId);
    if (!p) return;

    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    const W = 780;
    const phoneWithOwner = this.getFormattedPhone();
    const addrFull = this.getLapakAddressLine(App.state.store);

    ctx.font = "500 13.5px sans-serif";
    const addrLines = this.wrapTextLines(ctx, addrFull, W - 96);
    const H = 432 + addrLines.length * 20;

    c.width = W;
    c.height = H;

    ctx.fillStyle = "#14171f";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, W - 32, H - 32);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "800 18px sans-serif";
    ctx.fillText(App.state.store.name.toUpperCase() + " • HARGA TERBARU HARI INI", 42, 62);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 30px sans-serif";
    ctx.fillText(p.name, 42, 114);

    const statusLabel = App.isProductAvailableNow(p) ? "TERSEDIA" : "HABIS";
    ctx.fillStyle = "#9ca3af";
    ctx.font = "600 16px monospace";
    const cleanCat = String(p.category || "").replace(/\s*&\s*Pelengkap/gi, "").trim();
    ctx.fillText(`Kode: ${p.code} | Kategori: ${cleanCat} | Status: ${statusLabel}`, 42, 150);

    ctx.fillStyle = "rgba(245,158,11,0.16)";
    this.roundRect(ctx, 42, 178, W - 84, 96, 16);
    ctx.fill();
    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 44px monospace";
    ctx.fillText(`${this.formatRp(p.price)} / kg`, 66, 242);

    ctx.fillStyle = "#e5e7eb";
    ctx.font = "700 16px sans-serif";
    ctx.fillText(`Gizi /100g: Kalori ${p.nutritionPer100g.kalori} • Protein ${p.nutritionPer100g.protein} • Lemak ${p.nutritionPer100g.lemak}`, 42, 320);

    ctx.fillStyle = "#4ade80";
    ctx.font = "700 17px sans-serif";
    ctx.fillText(`WhatsApp: ${phoneWithOwner} (${App.state.store.hours})`, 42, 368);

    ctx.fillStyle = "#9ca3af";
    ctx.font = "500 13.5px sans-serif";
    let ay = 402;
    addrLines.forEach(line => {
      ctx.fillText(line, 42, ay);
      ay += 20;
    });

    const msg = App.buildSingleProductWAText(p, 1, "Sesuai Standar");
    try {
      const blob = await new Promise(res => c.toBlob(res, "image/png"));
      const file = new File([blob], `Harga_${p.code}_JOSJIS.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: p.name, text: msg, files: [file] });
        return;
      }
    } catch (e) {}

    const a = document.createElement("a");
    a.download = `Harga_${p.code}_JOSJIS.png`;
    a.href = c.toDataURL("image/png");
    a.click();
    setTimeout(() => App.openCleanWhatsApp(App.state.store.waNumber, msg), 400);
    App.showToast(`Kartu Gambar Harga ${p.name} diunduh dan WhatsApp terbuka.`, "info");
  }
};


/* ==========================================================================
   RECEIPT ENGINE — GENERATOR STRUK PEMBELIAN RESMI (PNG HD & CETAK)
   Dilengkapi Logo JOSJIS, Nomor Struk, Rincian Berat/Potongan & Kirim WA
   ========================================================================== */
const ReceiptEngine = {
  formatRp(n) {
    return "Rp " + Math.round(Number(n) || 0).toLocaleString("id-ID");
  },

  renderReceipt(canvasId, receipt) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !receipt || !App.state) return;
    const drawNow = () => this._drawReceipt(canvas, receipt);
    const targetSrc = App.state?.store?.logoImage || "images/logo-josjis.png";
    if (!PricePosterEngine.logoImg || PricePosterEngine.loadedSrc !== targetSrc) {
      PricePosterEngine.preloadLogo(drawNow);
    } else {
      drawNow();
    }
  },

  _drawReceipt(canvas, receipt) {
    const ctx = canvas.getContext("2d");
    const W = 760;
    const store = App.state.store || DEFAULT_STORE;
    const items = Array.isArray(receipt.items) && receipt.items.length
      ? receipt.items
      : [{ productName: "Ayam Karkas Utuh (Horen)", qty: 1, price: 35000, cut: "Sesuai Standar", subtotal: 35000 }];

    const logoImg = PricePosterEngine.logoImg;
    const hasLogo = Boolean(logoImg && logoImg.naturalWidth > 0);
    const textStartX = hasLogo ? 156 : 56;
    const maxHeaderTextW = W - textStartX - 56;

    const addrFull = PricePosterEngine.getLapakAddressLine(store);
    ctx.font = "500 13px 'Plus Jakarta Sans', sans-serif";
    const addrLines = PricePosterEngine.wrapTextLines(ctx, addrFull, maxHeaderTextW);

    const waHeaderLine = `WA / Telp: ${PricePosterEngine.getFormattedPhone()}`;
    ctx.font = "700 13.5px 'JetBrains Mono', monospace";
    const waLines = PricePosterEngine.wrapTextLines(ctx, waHeaderLine, maxHeaderTextW);

    const noteText = (receipt.note || "").trim();
    ctx.font = "500 13px 'Plus Jakarta Sans', sans-serif";
    const noteLines = noteText ? PricePosterEngine.wrapTextLines(ctx, `Catatan: ${noteText}`, W - 112) : [];

    const itemRowH = 66;
    const waLineH = 20;
    const addrLineH = 20;
    const waStartY = 128;
    const addrStartY = waStartY + (waLines.length * waLineH) + 4;
    const lastAddrBaselineY = addrStartY + ((addrLines.length - 1) * addrLineH);
    const headerH = Math.max(176, lastAddrBaselineY + 18);

    const metaH = receipt.buyerWa ? 132 : 108;
    const tableHeadH = 44;
    const itemsH = items.length * itemRowH;
    const totalBoxH = 84;
    const noteH = noteLines.length ? (18 + noteLines.length * 19) : 0;
    const footerH = 88;
    const H = headerH + metaH + tableHeadH + itemsH + totalBoxH + noteH + footerH + 36;

    canvas.width = W;
    canvas.height = H;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 3;
    ctx.strokeRect(16, 16, W - 32, H - 32);

    const topGrad = ctx.createLinearGradient(32, 32, W - 32, headerH);
    topGrad.addColorStop(0, "#111827");
    topGrad.addColorStop(1, "#1f2937");
    ctx.fillStyle = topGrad;
    PricePosterEngine.roundRect(ctx, 32, 32, W - 64, headerH - 22, 18);
    ctx.fill();

    if (hasLogo) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(96, 98, 42, 0, Math.PI * 2);
      ctx.fillStyle = "#14161b";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#f59e0b";
      ctx.stroke();
      ctx.clip();
      ctx.drawImage(logoImg, 56, 58, 80, 80);
      ctx.restore();
    }

    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 13px 'JetBrains Mono', monospace";
    ctx.fillText("STRUK PEMBELIAN RESMI • AYAM POTONG HOREN", textStartX, 66);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 28px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText((store.name || "AYAM POTONG JOSJIS").toUpperCase(), textStartX, 102);

    ctx.fillStyle = "#4ade80";
    ctx.font = "700 13.5px 'JetBrains Mono', monospace";
    let wy = waStartY;
    waLines.forEach(line => {
      ctx.fillText(line, textStartX, wy);
      wy += waLineH;
    });

    ctx.fillStyle = "#d1d5db";
    ctx.font = "500 13px 'Plus Jakarta Sans', sans-serif";
    let ay = addrStartY;
    addrLines.forEach(line => {
      ctx.fillText(line, textStartX, ay);
      ay += addrLineH;
    });

    let y = headerH + 22;
    ctx.fillStyle = "#f8fafc";
    PricePosterEngine.roundRect(ctx, 32, y, W - 64, metaH - 12, 14);
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const leftX = 52;
    const rightX = W - 52;
    ctx.fillStyle = "#64748b";
    ctx.font = "600 13px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("No. Struk", leftX, y + 26);
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 14px 'JetBrains Mono', monospace";
    ctx.fillText(receipt.receiptNo || "INV-JOSJIS", leftX + 125, y + 26);

    ctx.fillStyle = "#64748b";
    ctx.font = "600 13px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Waktu Transaksi", leftX, y + 50);
    ctx.fillStyle = "#0f172a";
    ctx.font = "700 13.5px 'JetBrains Mono', monospace";
    ctx.fillText(receipt.createdTimeLabel || new Date().toLocaleString("id-ID"), leftX + 125, y + 50);

    ctx.fillStyle = "#64748b";
    ctx.font = "600 13px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Nama Pembeli", leftX, y + 74);
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 14px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(receipt.buyerName || "Pembeli Lapak", leftX + 125, y + 74);

    if (receipt.buyerWa) {
      ctx.fillStyle = "#64748b";
      ctx.font = "600 13px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText("No. WA Pembeli", leftX, y + 98);
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 13.5px 'JetBrains Mono', monospace";
      ctx.fillText(receipt.buyerWa, leftX + 125, y + 98);
    }

    const isPaid = String(receipt.payStatus || "").toUpperCase().includes("LUNAS");
    const badgeW = 235;
    const badgeH = 34;
    ctx.fillStyle = isPaid ? "#dcfce7" : "#fef3c7";
    PricePosterEngine.roundRect(ctx, rightX - badgeW, y + 14, badgeW, badgeH, 10);
    ctx.fill();
    ctx.fillStyle = isPaid ? "#15803d" : "#b45309";
    ctx.font = "800 12.5px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(receipt.payStatus || "LUNAS (Tunai di Lapak)", rightX - badgeW / 2, y + 35);
    ctx.textAlign = "left";

    y += metaH + 8;
    ctx.fillStyle = "#111827";
    PricePosterEngine.roundRect(ctx, 32, y, W - 64, 36, 8);
    ctx.fill();

    ctx.fillStyle = "#f9fafb";
    ctx.font = "700 12.5px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("ITEM POTONGAN AYAM", 48, y + 23);
    ctx.fillText("BERAT", 370, y + 23);
    ctx.textAlign = "right";
    ctx.fillText("HARGA / KG", 545, y + 23);
    ctx.fillText("SUBTOTAL", W - 48, y + 23);
    ctx.textAlign = "left";

    y += 44;
    let grandTotal = 0;
    items.forEach((it, idx) => {
      const qty = Number(it.qty) || 1;
      const price = Number(it.price) || 0;
      const sub = Math.round(qty * price);
      grandTotal += sub;

      if (idx % 2 === 1) {
        ctx.fillStyle = "#f8fafc";
        PricePosterEngine.roundRect(ctx, 32, y, W - 64, itemRowH - 6, 8);
        ctx.fill();
      }

      ctx.fillStyle = "#0f172a";
      ctx.font = "800 15px 'Plus Jakarta Sans', sans-serif";
      const itemTitle = `${idx + 1}. ${it.productName}`;
      const maxItemW = 308;
      let displayTitle = itemTitle;
      if (ctx.measureText(displayTitle).width > maxItemW) {
        while (displayTitle.length > 6 && ctx.measureText(displayTitle + "...").width > maxItemW) {
          displayTitle = displayTitle.slice(0, -1);
        }
        displayTitle += "...";
      }
      ctx.fillText(displayTitle, 48, y + 24);

      ctx.fillStyle = "#64748b";
      ctx.font = "600 12.5px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(`Potongan: ${it.cut || "Sesuai Standar"}`, 66, y + 45);

      ctx.fillStyle = "#0f172a";
      ctx.font = "700 14.5px 'JetBrains Mono', monospace";
      ctx.fillText(`${qty} kg`, 370, y + 32);

      ctx.textAlign = "right";
      ctx.fillStyle = "#475569";
      ctx.font = "600 14px 'JetBrains Mono', monospace";
      ctx.fillText(this.formatRp(price), 545, y + 32);

      ctx.fillStyle = "#0f172a";
      ctx.font = "800 15.5px 'JetBrains Mono', monospace";
      ctx.fillText(this.formatRp(sub), W - 48, y + 32);
      ctx.textAlign = "left";

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(40, y + itemRowH - 4);
      ctx.lineTo(W - 40, y + itemRowH - 4);
      ctx.stroke();
      ctx.restore();

      y += itemRowH;
    });

    y += 8;
    ctx.fillStyle = "#fffbeb";
    PricePosterEngine.roundRect(ctx, 32, y, W - 64, 66, 14);
    ctx.fill();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#78350f";
    ctx.font = "800 16px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("TOTAL PEMBAYARAN", 52, y + 40);

    ctx.textAlign = "right";
    ctx.fillStyle = "#b45309";
    ctx.font = "800 28px 'JetBrains Mono', monospace";
    ctx.fillText(this.formatRp(grandTotal), W - 52, y + 43);
    ctx.textAlign = "left";

    y += 78;
    if (noteLines.length) {
      ctx.fillStyle = "#334155";
      ctx.font = "600 13px 'Plus Jakarta Sans', sans-serif";
      noteLines.forEach(line => {
        ctx.fillText(line, 44, y + 14);
        y += 19;
      });
      y += 8;
    }

    ctx.fillStyle = "#f1f5f9";
    PricePosterEngine.roundRect(ctx, 32, y, W - 64, 72, 12);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.font = "700 13px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Terima kasih telah berbelanja di " + (store.name || "Ayam Potong JOSJIS"), W / 2, y + 28);

    ctx.fillStyle = "#475569";
    ctx.font = "500 12px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Pengambilan pesanan langsung di lapak (Mohon maaf tidak menerima pengiriman).", W / 2, y + 50);
    ctx.textAlign = "left";
  },

  buildReceiptWAText(receipt) {
    const store = App.state?.store || DEFAULT_STORE;
    const items = Array.isArray(receipt.items) ? receipt.items : [];
    const lines = items.map((it, i) => {
      const sub = Math.round((Number(it.qty) || 1) * (Number(it.price) || 0));
      return `${i + 1}. *${it.productName}* (${it.qty} kg x ${this.formatRp(it.price)}) — Potongan: ${it.cut || "Sesuai Standar"} = *${this.formatRp(sub)}*`;
    }).join("\n");
    const total = items.reduce((s, it) => s + Math.round((Number(it.qty) || 1) * (Number(it.price) || 0)), 0);
    const notePart = (receipt.note || "").trim() ? `\n• Catatan: ${receipt.note.trim()}` : "";

    return `Halo *${receipt.buyerName || "Pelanggan"}*,\nBerikut *Struk Pembelian Resmi* dari *${store.name}* (${PricePosterEngine.getLapakAddressLine(store).split("•")[0].trim()}):\n\n• No. Struk: *${receipt.receiptNo}*\n• Waktu: ${receipt.createdTimeLabel}\n• Status Pembayaran: *${receipt.payStatus || "LUNAS (Tunai di Lapak)"}*\n\n*Rincian Pembelian:*\n${lines}\n\n*Total Pembayaran: ${this.formatRp(total)}*${notePart}\n\nAlamat Lapak: ${store.address}\nCatatan: Pengambilan langsung di lapak (mohon maaf tidak menerima pengiriman).\nTerima kasih telah berbelanja di *${store.name}*.`;
  },

  downloadReceipt(canvasId = "adminReceiptCanvas", receiptObj = null) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const data = receiptObj || App.collectReceiptFormData("terkirim");
    this._drawReceipt(canvas, data);
    const a = document.createElement("a");
    a.download = `Struk_${data.receiptNo || "JOSJIS"}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    App.showToast(`Gambar Struk ${data.receiptNo} (.PNG) berhasil diunduh.`);
  },

  async shareReceiptToWhatsApp(canvasId = "adminReceiptCanvas", receiptObj = null) {
    const canvas = document.getElementById(canvasId);
    const data = receiptObj || App.collectReceiptFormData("terkirim");
    if (canvas) this._drawReceipt(canvas, data);

    const waText = this.buildReceiptWAText(data);
    const targetWa = App.normalizeWaNumber(data.buyerWa || "");

    if (targetWa) {
      if (canvas) {
        const a = document.createElement("a");
        a.download = `Struk_${data.receiptNo || "JOSJIS"}.png`;
        a.href = canvas.toDataURL("image/png");
        a.click();
      }
      setTimeout(() => {
        window.open(`https://wa.me/${targetWa}?text=${encodeURIComponent(waText)}`, "_blank");
      }, 350);
      App.showToast(`Struk PNG terunduh & WhatsApp pembeli (${data.buyerWa}) terbuka.`);
      return;
    }

    try {
      if (canvas) {
        const blob = await new Promise(res => canvas.toBlob(res, "image/png"));
        const file = new File([blob], `Struk_${data.receiptNo || "JOSJIS"}.png`, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `Struk Pembelian ${data.receiptNo} - ${App.state.store.name}`,
            text: waText,
            files: [file]
          });
          return;
        }
      }
    } catch (e) {}

    if (canvas) {
      const a = document.createElement("a");
      a.download = `Struk_${data.receiptNo || "JOSJIS"}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    }
    setTimeout(() => {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(waText)}`, "_blank");
    }, 350);
    App.showToast("Gambar Struk terunduh & WhatsApp terbuka untuk memilih kontak pembeli.", "info");
  },

  printReceipt(canvasId = "adminReceiptCanvas", receiptObj = null) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const data = receiptObj || App.collectReceiptFormData("terkirim");
    this._drawReceipt(canvas, data);
    const imgUrl = canvas.toDataURL("image/png");

    const win = window.open("", "_blank", "width=460,height=720");
    if (!win) {
      this.downloadReceipt(canvasId, data);
      return;
    }
    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Cetak Struk ${data.receiptNo}</title>
  <style>
    body { margin: 0; padding: 12px; background: #fff; text-align: center; font-family: sans-serif; }
    img { max-width: 100%; width: 380px; height: auto; border: 1px solid #ddd; }
    @media print { body { padding: 0; } img { width: 100%; max-width: 80mm; border: none; } }
  </style>
</head>
<body>
  <img src="${imgUrl}" onload="window.print(); setTimeout(() => window.close(), 300);" />
</body>
</html>`);
    win.document.close();
  }
};
