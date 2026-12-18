/**
 * BOT AUTO-REPLY WHATSAPP — AYAM POTONG JOSJIS (LAPAK AYAM POTONG JOSSJISS)
 * Terhubung langsung ke Firebase Realtime Database (Tanpa tanda seru di pesan WA)
 */
const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");

const FIREBASE_DB_URL = "https://ayam-potong-josjis-default-rtdb.asia-southeast1.firebasedatabase.app/josjis_ayam_db.json";

const client = new Client({ authStrategy: new LocalAuth() });

client.on("qr", (qr) => {
  console.log("Scan QR Code ini pakai WhatsApp 0857-3225-2033 (Perangkat Tertaut):");
  qrcode.generate(qr, { small: true });
});

client.on("ready", () => {
  console.log("Bot WhatsApp Ayam Potong JOSJIS aktif.");
});

client.on("message", async (msg) => {
  const text = (msg.body || "").toLowerCase();
  if (text.includes("harga") || text.includes("pesan") || text.includes("menu") || text.includes("ready") || text.includes("buka") || text.includes("libur")) {
    try {
      const res = await fetch(FIREBASE_DB_URL);
      const data = await res.json();
      if (data && Array.isArray(data.products)) {
        const today = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        const list = data.products.map((p, i) =>
          `${i + 1}. *${p.name}* — *Rp ${Number(p.price).toLocaleString("id-ID")}/kg* (${p.available !== false ? "Tersedia" : "Habis"})`
        ).join("\n");

        const statusInfo = data.store.openStatusMode === "holiday"
          ? `Status: *TUTUP LIBUR* (${data.store.holidayNote})`
          : `Jam Buka: ${data.store.hours}`;

        const reply = `🍗 *DAFTAR HARGA AYAM POTONG HOREN TERBARU*\n*${data.store.name}* (Lapak ${data.store.lapakName || data.store.name})\n📅 ${today}\n\n${list}\n\n⏰ ${statusInfo}\n📍 ${data.store.address}\nCatatan: Mohon maaf tidak menerima pengiriman, pembeli datang langsung ke lapak. Terima kasih.`;
        await msg.reply(reply);
      }
    } catch (err) {
      console.error("Gagal mengambil harga dari Firebase:", err.message);
    }
  }
});

client.initialize();
