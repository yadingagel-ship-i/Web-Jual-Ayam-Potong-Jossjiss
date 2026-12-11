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

  wrapTextLines(ctx, text, maxWidth) {
    const words = String(text || "").split(/\s+/);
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

  _drawDailyPoster(canvas) {
    const ctx = canvas.getContext("2d");
    const W = 900;
    const products = App.state.products;
    const isLight = this.theme === "light";
    const isGold = this.theme === "gold";
    const opStatus = App.getOperationalStatus();

    const phoneWithOwner = this.getFormattedPhone();
    const statusLine = opStatus.code === "holiday"
      ? `WhatsApp: ${phoneWithOwner}  |  STATUS: TUTUP LIBUR`
      : `WhatsApp: ${phoneWithOwner}  |  ${App.state.store.hours}`;
    const addrFull = `Lapak ${App.state.store.lapakName || App.state.store.name} • ${App.state.store.address}`;

    // Pre-measure wrapped lines so footer & canvas height NEVER clip on right or bottom
    const innerMaxW = W - 136; // 68px safe padding left & right
    ctx.font = "800 17px 'Plus Jakarta Sans', sans-serif";
    const statusLines = this.wrapTextLines(ctx, statusLine, innerMaxW);
    ctx.font = "500 13.5px 'Plus Jakarta Sans', sans-serif";
    const addrLines = this.wrapTextLines(ctx, addrFull, innerMaxW);

    const noteFull = "* Harga sewaktu-waktu bisa berubah. Mohon maaf tidak menerima pengiriman (pembeli datang langsung ke lapak).";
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

    // Background
    const grad = ctx.createLinearGradient(0, 0, W, H);
    if (isLight) {
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(1, "#f3f4f6");
    } else if (isGold) {
      grad.addColorStop(0, "#1c1509");
      grad.addColorStop(1, "#0f1115");
    } else {
      grad.addColorStop(0, "#14171f");
      grad.addColorStop(1, "#0b0d12");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Outer frame border
    ctx.strokeStyle = isLight ? "#e5e7eb" : "rgba(245, 158, 11, 0.45)";
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, W - 36, H - 36);

    // Header banner
    const headGrad = ctx.createLinearGradient(40, 40, W - 40, 210);
    if (opStatus.code === "holiday") {
      headGrad.addColorStop(0, "#be123c");
      headGrad.addColorStop(1, "#881337");
    } else {
      headGrad.addColorStop(0, "#f59e0b");
      headGrad.addColorStop(1, "#ea580c");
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

    ctx.fillStyle = opStatus.code === "holiday" ? "#ffffff" : "#111827";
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

    // Table headers
    const yHead = 248;
    ctx.fillStyle = isLight ? "#6b7280" : "#9ca3af";
    ctx.font = "700 16px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("POTONGAN AYAM HOREN SEGAR (PER 1 KG)", 58, yHead);
    ctx.fillText("STATUS", 535, yHead);
    ctx.textAlign = "right";
    ctx.fillText("HARGA TERBARU / KG", W - 58, yHead);
    ctx.textAlign = "left";

    ctx.strokeStyle = isLight ? "#e5e7eb" : "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(48, yHead + 14);
    ctx.lineTo(W - 48, yHead + 14);
    ctx.stroke();

    // Product rows
    let y = 278;
    products.forEach((p, idx) => {
      const rowBg = idx % 2 === 0
        ? (isLight ? "#f9fafb" : "rgba(255,255,255,0.035)")
        : "transparent";
      if (rowBg !== "transparent") {
        ctx.fillStyle = rowBg;
        this.roundRect(ctx, 44, y - 6, W - 88, 56, 10);
        ctx.fill();
      }

      ctx.fillStyle = isLight ? "#111827" : "#f8fafc";
      ctx.font = "700 20px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(`${idx + 1}. ${p.name}`, 60, y + 22);

      ctx.fillStyle = isLight ? "#6b7280" : "#9ca3af";
      ctx.font = "600 13px 'JetBrains Mono', monospace";
      const cleanCat = String(p.category || "").replace(/\s*&\s*Pelengkap/gi, "").trim();
      ctx.fillText(`${p.code} • ${cleanCat}`, 84, y + 42);

      const isAvail = App.isProductAvailableNow(p);
      ctx.fillStyle = isAvail ? "rgba(16,185,129,0.18)" : "rgba(244,63,94,0.18)";
      this.roundRect(ctx, 515, y + 7, 120, 30, 15);
      ctx.fill();

      ctx.fillStyle = isAvail ? "#10b981" : "#f43f5e";
      ctx.font = "700 14px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(isAvail ? "TERSEDIA" : "HABIS", 575, y + 27);

      const diff = p.price - p.prevPrice;
      ctx.textAlign = "right";
      ctx.fillStyle = isLight ? "#b45309" : "#fbbf24";
      ctx.font = "800 24px 'JetBrains Mono', monospace";
      ctx.fillText(this.formatRp(p.price), W - 60, y + 24);

      ctx.fillStyle = diff > 0 ? "#34d399" : diff < 0 ? "#fb7185" : "#9ca3af";
      ctx.font = "700 13px 'JetBrains Mono', monospace";
      const diffTxt = diff > 0 ? `▲ +${diff.toLocaleString("id-ID")}` : diff < 0 ? `▼ ${diff.toLocaleString("id-ID")}` : "▬ Stabil";
      ctx.fillText(diffTxt, W - 60, y + 43);

      ctx.textAlign = "left";
      y += 68;
    });

    // Dynamic Height Footer Box (Zero Clipping!)
    ctx.fillStyle = isLight ? "#111827" : "rgba(34, 197, 94, 0.14)";
    this.roundRect(ctx, 42, fy, W - 84, footerH, 14);
    ctx.fill();

    let curY = fy + 32;
    ctx.fillStyle = isLight ? "#ffffff" : "#4ade80";
    ctx.font = "800 17px 'Plus Jakarta Sans', sans-serif";
    statusLines.forEach(line => {
      ctx.fillText(line, 66, curY);
      curY += statusLineH;
    });

    curY += 4;
    ctx.fillStyle = isLight ? "#d1d5db" : "#cbd5e1";
    ctx.font = "500 13.5px 'Plus Jakarta Sans', sans-serif";
    addrLines.forEach(line => {
      ctx.fillText(line, 66, curY);
      curY += addrLineH;
    });

    curY += 5;
    ctx.fillStyle = isLight ? "#fbbf24" : "#fcd34d";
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
    a.download = `Daftar_Harga_AyamPotong_JOSJIS_${today}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    App.showToast("Gambar Poster Daftar Harga Terbaru (.PNG) berhasil diunduh.");
  },

  async sharePosterToWhatsApp(canvasId = "homePricePosterCanvas") {
    if (canvasId === "homePricePosterCanvas" && App.isPurchaseBlocked()) { App.notifyMaintenanceBlocked(); return; }
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    this._drawDailyPoster(canvas);
    const waText = App.buildDailyPriceListText();

    try {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      const today = new Date().toISOString().slice(0, 10);
      const file = new File([blob], `Harga_AyamPotong_JOSJIS_${today}.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Daftar Harga Terbaru - ${App.state.store.name}`,
          text: waText,
          files: [file]
        });
        return;
      }
    } catch (e) {}

    this.downloadPoster(canvasId);
    setTimeout(() => {
      const url = `https://wa.me/${App.state.store.waNumber}?text=${encodeURIComponent(waText)}`;
      window.open(url, "_blank");
    }, 450);
    App.showToast("Gambar PNG terunduh dan WhatsApp terbuka dengan daftar harga terbaru.", "info");
  },

  async shareSingleProductCardToWA(productId) {
    const p = App.state.products.find(x => x.id === productId);
    if (!p) return;

    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    const W = 780;
    const phoneWithOwner = this.getFormattedPhone();
    const addrFull = `Lapak ${App.state.store.lapakName || App.state.store.name} • ${App.state.store.address}`;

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
    setTimeout(() => window.open(`https://wa.me/${App.state.store.waNumber}?text=${encodeURIComponent(msg)}`, "_blank"), 400);
    App.showToast(`Kartu Gambar Harga ${p.name} diunduh dan WhatsApp terbuka.`, "info");
  }
};
