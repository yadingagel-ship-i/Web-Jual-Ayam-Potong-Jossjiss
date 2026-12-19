/* ==========================================================================
   FIQBOT AI — ASISTEN AYAM POTONG JOSJIS (RESEP, HARGA LIVE, STATUS LIBUR)
   ========================================================================== */
const FiqBotAI = {
  isOpen: false,

  toggle() {
    this.isOpen = !this.isOpen;
    const box = document.getElementById("chatbotBox");
    if (box) box.classList.toggle("open", this.isOpen);
    if (this.isOpen) document.getElementById("chatInput")?.focus();
  },

  appendMsg(text, sender = "bot", withWAButton = false) {
    const list = document.getElementById("chatMsgs");
    if (!list) return;
    const div = document.createElement("div");
    div.className = `msg-bubble ${sender}`;
    div.textContent = text;

    if (withWAButton && !App.isContactBlocked()) {
      const wrap = document.createElement("div");
      wrap.style.marginTop = "8px";
      const btn = document.createElement("button");
      btn.className = "btn btn-wa btn-sm";
      btn.style.width = "100%";
      btn.innerHTML = '<i class="fa-brands fa-whatsapp"></i> Lanjut Beli via WhatsApp';
      btn.onclick = () => App.openWhatsAppPriceList();
      wrap.appendChild(btn);
      div.appendChild(wrap);
    }

    list.appendChild(div);
    list.scrollTop = list.scrollHeight;
  },

  async send(preset = null) {
    const inp = document.getElementById("chatInput");
    const text = (preset !== null ? preset : inp.value).trim();
    if (!text) return;
    if (preset === null) inp.value = "";

    this.appendMsg(text, "user");

    const list = document.getElementById("chatMsgs");
    const typing = document.createElement("div");
    typing.className = "msg-bubble bot";
    typing.id = "fiqTyping";
    typing.textContent = "FiqBot sedang memeriksa data terbaru dari Firebase...";
    list.appendChild(typing);
    list.scrollTop = list.scrollHeight;

    const apiKey = (App.state?.store?.geminiApiKey || "").trim();
    let reply = "";
    let showWA = false;

    if (apiKey.length > 10) {
      try {
        reply = await this.askGemini(text, apiKey);
        showWA = true;
      } catch (e) {
        const res = this.smartReply(text);
        reply = res.text;
        showWA = res.showWA;
      }
    } else {
      await new Promise(r => setTimeout(r, 340));
      const res = this.smartReply(text);
      reply = res.text;
      showWA = res.showWA;
    }

    document.getElementById("fiqTyping")?.remove();
    this.appendMsg(reply, "bot", showWA);
  },

  async askGemini(userQuery, apiKey) {
    const op = App.getOperationalStatus();
    const prodsInfo = App.state.products.map(p =>
      `${p.name}: Rp${p.price.toLocaleString("id-ID")}/kg, status ${App.isProductAvailableNow(p) ? "Tersedia" : "Habis"}, kalori ${p.nutritionPer100g.kalori}, protein ${p.nutritionPer100g.protein}`
    ).join(" | ");
    const recInfo = App.state.recipes.map(r => `${r.title} (bahan: ${r.productName})`).join(", ");
    const prompt = `Kamu FiqBot AI dari "${App.state.store.name}" (Lapak ${App.state.store.lapakName}, Alamat: ${App.state.store.address}, WA: ${App.state.store.phoneDisplay}, Jam Buka: ${App.state.store.hours}, Status Saat Ini: ${op.label}). PENTING: Toko HANYA menjual Ayam Potong Horen (tidak menjual ayam kampung) dan TIDAK menerima pengiriman (pembeli datang langsung ke lapak). Jangan pakai tanda seru. Data produk: ${prodsInfo}. Resep di website: ${recInfo}. Pertanyaan: ${userQuery}`;

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }] })
    });
    const d = await res.json();
    const out = d?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!out) throw new Error("Empty");
    return out;
  },

  smartReply(query) {
    const q = query.toLowerCase();
    const prods = App.state.products;
    const recipes = App.state.recipes || [];
    const op = App.getOperationalStatus();
    const fmt = n => "Rp " + Math.round(n).toLocaleString("id-ID");

    if (App.isMaintenanceActive()) {
      return {
        text: `🛠️ Pemberitahuan: Website ${App.state.store.name} saat ini sedang dalam perbaikan (Maintenance).\n${App.state.store.maintenanceMessage}\nEstimasi: ${App.state.store.maintenanceEstimate || 'Segera kembali normal'}.\n\nPemesanan sementara dinonaktifkan sampai perbaikan selesai.`,
        showWA: false
      };
    }

    if (App.isStoreClosedNow()) {
      const statusLabel = op.code === "holiday" ? "TUTUP LIBUR" : "TUTUP";
      return {
        text: `🌙 Mohon maaf, ${App.state.store.name} saat ini sedang ${statusLabel} (waktu istirahat penjual).\nLayanan Chat WA & Telepon sementara dinonaktifkan agar tidak mengganggu waktu istirahat penjual.\n\n⏰ Jam Buka: ${App.state.store.hours}\nSilakan hubungi kembali saat lapak sudah buka. Terima kasih.`,
        showWA: false
      };
    }

    if (q.includes("kirim") || q.includes("antar") || q.includes("ongkir") || q.includes("cod") || q.includes("delivery") || q.includes("grab") || q.includes("gojek")) {
      return {
        text: `Mohon maaf, ${App.state.store.name} tidak menerima pengiriman.\nPembelian dan pengambilan daging ayam dilakukan dengan datang langsung ke lapak kami:\n📍 ${App.state.store.address}\n⏰ ${App.state.store.hours}\n📞 WhatsApp: ${App.state.store.phoneDisplay}${App.state.store.ownerName ? ' (' + App.state.store.ownerName + ')' : ''}`,
        showWA: true
      };
    }

    if (q.includes("kampung")) {
      return {
        text: `Mohon maaf, saat ini ${App.state.store.name} khusus menjual Daging Ayam Potong Horen (Broiler) segar saja dan tidak menyediakan ayam kampung.\n\nKami menyediakan ${prods.length} potongan ayam horen segar. Silakan klik tombol di bawah untuk pesan via WhatsApp.`,
        showWA: true
      };
    }

    if (q.includes("resep") || q.includes("masak") || q.includes("geprek") || q.includes("soto") || q.includes("mercon") || q.includes("bakar") || q.includes("lengkuas") || q.includes("wings") || q.includes("bacem") || q.includes("teriyaki") || q.includes("opor")) {
      const matchedRec = recipes.find(r => {
        const kws = r.title.toLowerCase().split(/\s+/).filter(w => w.length > 3 && w !== "ayam");
        return kws.some(w => q.includes(w));
      });
      if (matchedRec) {
        return {
          text: `👨‍🍳 Resep ${matchedRec.title}\n• Bahan Utama: ${matchedRec.productName}\n• Waktu Masak: ${matchedRec.time} (${matchedRec.servings})\n• Tips Chef: ${matchedRec.tips}\n\nBuka bagian "Resep Masakan Ayam" di halaman utama lalu klik kartunya untuk melihat bahan dan langkah lengkapnya.`,
          showWA: true
        };
      }
      const listR = recipes.map((r, i) => `${i + 1}. ${r.title} (${r.productName})`).join("\n");
      return {
        text: `👨‍🍳 Pilihan Resep Masakan Ayam Horen di Website Kami:\n${listR}\n\nKlik menu Resep di halaman utama untuk melihat bahan lengkap, langkah memasak, dan tips memasaknya.`,
        showWA: false
      };
    }

    if (q.includes("libur") || q.includes("buka") || q.includes("tutup") || q.includes("jam") || q.includes("alamat") || q.includes("lokasi") || q.includes("telp") || q.includes("wa")) {
      const extra = op.code === "holiday" ? `\nKeterangan Libur: ${App.state.store.holidayNote}` : "";
      return {
        text: `📍 ${App.state.store.name} (Lapak ${App.state.store.lapakName})\n• Status Saat Ini: ${op.label}${extra}\n• Jam Operasional: ${App.state.store.hours}\n• Alamat: ${App.state.store.address}\n• WhatsApp / Telp: ${App.state.store.phoneDisplay}${App.state.store.ownerName ? ' (' + App.state.store.ownerName + ')' : ''}\n• Email: ${App.state.store.email}`,
        showWA: true
      };
    }

    let matched = null;
    let bestScore = 0;
    prods.forEach(p => {
      const words = p.name.toLowerCase().split(/[\s()&]+/).filter(w => w.length > 3 && !["ayam", "segar", "horen", "tanpa", "tulang", "bertulang"].includes(w));
      let score = 0;
      words.forEach(w => { if (q.includes(w)) score += 1; });
      if (score > bestScore) { bestScore = score; matched = p; }
    });

    if (matched) {
      const n = matched.nutritionPer100g;
      const topBenefits = matched.benefits.slice(0, 2).map(b => `• ${b.title}: ${b.text}`).join("\n");
      return {
        text: `🍗 ${matched.name} (${matched.packageWeight})\n• Harga Terbaru: ${fmt(matched.price)} / kg\n• Status: ${App.isProductAvailableNow(matched) ? 'TERSEDIA' : 'HABIS'}\n\n📊 Kandungan Gizi per 100g:\nKalori ${n.kalori} | Protein ${n.protein} | Lemak ${n.lemak} | Kolesterol ${n.kolesterol}\n\n✅ Manfaat Utama:\n${topBenefits}\n\nSilakan klik tombol di bawah untuk langsung pesan via WhatsApp.`,
        showWA: true
      };
    }

    if (q.includes("harga") || q.includes("daftar") || q.includes("berapa") || q.includes("beli") || q.includes("pesan")) {
      const list = prods.map(p => `• ${p.name}: ${fmt(p.price)}/kg (${App.isProductAvailableNow(p) ? 'Tersedia' : 'Habis'})`).join("\n");
      return {
        text: `📊 Daftar Harga Ayam Potong Horen Terbaru (${App.state.store.name}):\n${list}\n\nStatus Lapak: ${op.label}. Pembelian langsung terhubung ke WhatsApp ${App.state.store.phoneDisplay}.`,
        showWA: true
      };
    }

    if (q.includes("gizi") || q.includes("protein") || q.includes("diet") || q.includes("manfaat") || q.includes("kalori")) {
      return {
        text: `💪 Rekomendasi Berdasarkan Kandungan Gizi:\n• Tertinggi Protein & Diet: Dada Ayam Horen Fillet (31g protein, 165 kkal / 100g)\n• Tertinggi Zat Besi & B12: Hati & Ampela Ayam (9mg zat besi / 100g)\n• Kaya Kolagen: Ceker Ayam Bersih Kupas\n• Kaldu Gurih & Hemat: Tulang Kerongkongan Ayam`,
        showWA: false
      };
    }

    return {
      text: `Halo, saya FiqBot AI dari ${App.state.store.name} 🍗\nStatus lapak saat ini: ${op.label} (${App.state.store.hours}).\nSilakan tanyakan:\n• Harga terbaru hari ini\n• Resep ayam geprek, soto, ayam bakar, ceker mercon\n• Info gizi dada fillet / paha / ceker / hati ampela\n• Alamat dan jam buka lapak`,
      showWA: true
    };
  }
};
