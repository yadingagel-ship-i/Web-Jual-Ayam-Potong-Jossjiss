/* ==========================================================================
   DATA DEFAULT AYAM POTONG JOSJIS (LAPAK AYAM POTONG JOSSJISS)
   Khusus Ayam Potong Horen • Resep Masakan Ayam • Laporan Omzet & Laba Admin
   ========================================================================== */
const DEFAULT_STORE = {
  name: "Ayam Potong JOSJIS",
  lapakName: "Ayam Potong Jossjiss",
  tagline: "Khusus Daging Ayam Potong Horen Segar • 100% Halal",
  address: "Ngagel Mulyo Gg. XVI No.121 ( Depan Jual Sembako Mas Rian/Pak Bejo ) Ngagelrejo, Kec. Wonokromo, Surabaya, Jawa Timur 60245",
  phoneDisplay: "0857-3225-2033",
  ownerName: "Pak Yadi",
  waNumber: "6285732252033",
  email: "yadingagel@gmail.com",
  openHour: "06:00",
  closeHour: "11:00",
  hours: "Setiap Hari: 06.00 – 11.00 WIB",
  openStatusMode: "auto", // "auto" | "open" | "closed" | "holiday"
  stockAutoMode: "auto_close", // "auto_close" (otomatis Habis saat tutup) | "manual"
  holidayNote: "Lapak sedang tutup libur hari ini. Akan buka kembali besok pagi.",
  maintenanceEnabled: false,
  maintenanceMode: "catalog_only", // "catalog_only" (bisa akses, tidak bisa beli) | "full_lock" (tutup akses penuh)
  maintenanceMessage: "Website sedang dalam perbaikan dan pembaruan sistem. Pemesanan sementara dinonaktifkan, mohon tunggu beberapa saat.",
  maintenanceEstimate: "Segera kembali normal",
  logoImage: "images/logo-josjis.png",
  heroImage: "images/hero-ayam.jpg",
  geminiApiKey: "",
  mapsEmbed: "https://www.google.com/maps?q=Ngagelrejo+Gg.+XVI+No.121+Wonokromo+Surabaya+60245&output=embed",
  phoneOnly: false,
  posterTheme: "dark",
  biometricEnabled: true,
  biometricDevices: [],
  adminUsername: "Suyadi",
  adminPasswordHash: "",
  adminPasswordSalt: "",
  adminCredUpdatedAt: "",
  mapsLink: "https://maps.google.com/?q=Ngagelrejo+Gg.+XVI+No.121+Wonokromo+Surabaya+60245"
};

//* Profil Default Lapak 2 (Lapak Mbah — Khusus Telepon Langsung Tanpa Chat WA)
const DEFAULT_STORE_MBAH = {
  name: "Ayam Potong Bu Imam",
  lapakName: "Ayam Potong Bu Imam (Lapak Mbah)",
  tagline: "Khusus Daging Ayam Potong Horen Segar • Pesan via Telepon Langsung",
  address: "Gg. XVI No.97, Ngagelrejo, Kec. Wonokromo, Kota Surabaya, Jawa Timur 60245",
  phoneDisplay: "0812-3150-2778",
  ownerName: "Bu Imam",
  waNumber: "6281231502778",
  phoneOnly: true,
  email: "",
  openHour: "06:00",
  closeHour: "11:00",
  hours: "Setiap Hari: 06.00 – 11.00 WIB",
  openStatusMode: "auto",
  stockAutoMode: "auto_close",
  holidayNote: "Lapak Mbah sedang tutup libur hari ini. Akan buka kembali besok pagi.",
  maintenanceEnabled: false,
  maintenanceMode: "catalog_only",
  maintenanceMessage: "Website sedang dalam perbaikan dan pembaruan sistem. Pemesanan sementara dinonaktifkan, mohon tunggu beberapa saat.",
  maintenanceEstimate: "Segera kembali normal",
  logoImage: "images/logo-bu-imam.png",
  heroImage: "images/hero-ayam.jpg",
  geminiApiKey: "",
  mapsEmbed: "https://www.google.com/maps?q=Gg.+XVI+No.97+Ngagelrejo+Wonokromo+Surabaya+60245&output=embed",
  posterTheme: "dark",
  mapsLink: "https://maps.google.com/?q=Gg.+XVI+No.97+Ngagelrejo+Wonokromo+Surabaya+60245"
};

const DEFAULT_PRODUCTS = [
  {
    id: "AYM-KRK",
    code: "AYM-KRK",
    name: "Ayam Karkas Utuh (Horen)",
    category: "Ayam Utuh",
    packageWeight: "1.000g",
    price: 35000,
    prevPrice: 34500,
    available: true,
    priceHistory: [
      { label: "06/12", price: 34000 },
      { label: "07/12", price: 34000 },
      { label: "08/12", price: 34500 },
      { label: "09/12", price: 34500 },
      { label: "10/12", price: 35000 }
    ],
    image: "images/ayam-karkas.jpg",
    halal: "Ayam Potong Horen Segar • Halal MUI • Bersih Higienis",
    description: "Ayam karkas horen (broiler) utuh segar tanpa kepala, ceker, bulu, serta jeroan yang sudah dibersihkan secara higienis setiap pagi. Sangat serbaguna karena bisa dipotong menjadi 4, 8, 12, maupun 16 bagian sesuai kebutuhan warung makan, katering, atau masakan keluarga.",
    benefits: [
      { title: "Sumber Protein Hewani Lengkap", text: "Mengandung asam amino esensial yang dibutuhkan untuk memperbaiki jaringan tubuh dan menjaga daya tahan harian." },
      { title: "Kaya Vitamin B3 (Niasin) & B6", text: "Membantu proses metabolisme energi dari karbohidrat dan lemak sehingga tubuh tetap bugar." },
      { title: "Fleksibel untuk Segala Masakan", text: "Cocok untuk ayam goreng lengkuas, ayam bakar, opor, gulai, hingga stok utama warung lalapan." },
      { title: "Mengandung Fosfor & Selenium", text: "Mendukung kesehatan tulang, gigi, serta menjaga fungsi sistem kekebalan tubuh." }
    ],
    nutritionPer100g: {
      kalori: "215 kkal", protein: "18,6 g", lemak: "15,0 g", lemakJenuh: "4,3 g",
      kolesterol: "75 mg", karbohidrat: "0 g", mineralUtama: "Fosfor 180 mg • Vitamin B3 6,8 mg"
    }
  },
  {
    id: "DDA-FLT",
    code: "DDA-FLT",
    name: "Dada Ayam Horen Fillet (Tanpa Tulang)",
    category: "Fillet",
    packageWeight: "1.000g",
    price: 47500,
    prevPrice: 48000,
    available: true,
    priceHistory: [
      { label: "06/12", price: 47000 },
      { label: "07/12", price: 47500 },
      { label: "08/12", price: 48000 },
      { label: "09/12", price: 48000 },
      { label: "10/12", price: 47500 }
    ],
    image: "images/dada-fillet.jpg",
    halal: "Ayam Potong Horen Segar • Halal MUI • Tanpa Kulit & Tulang",
    description: "Dada ayam horen polos (boneless skinless) adalah potongan bagian dada murni tanpa tulang dan kulit. Teksturnya padat, lembut, dan paling rendah lemak dibanding bagian ayam lainnya—pilihan utama untuk ayam geprek fillet, chicken katsu, sate taichan, serta menu diet sehat.",
    benefits: [
      { title: "Tinggi Protein & Rendah Lemak", text: "Dalam 100 gram dada fillet terkandung hingga 31 gram protein murni dengan lemak minimal, efektif membantu membentuk dan mempertahankan massa otot." },
      { title: "Menstabilkan Berat Badan", text: "Kalori terkontrol dan protein tinggi membuat rasa kenyang bertahan lebih lama sehingga cocok untuk program diet." },
      { title: "Sumber Mineral & Vitamin B6", text: "Meningkatkan imunitas tubuh, membantu pencernaan, serta menjaga kesehatan jantung dan pembuluh darah." },
      { title: "Antidepresan Alami & Metabolisme", text: "Kaya asam amino triptofan yang mendukung produksi serotonin untuk menjaga suasana hati tetap baik." }
    ],
    nutritionPer100g: {
      kalori: "165 kkal", protein: "31,0 g", lemak: "3,6 g", lemakJenuh: "1,0 g",
      kolesterol: "85 mg", karbohidrat: "0 g", mineralUtama: "Fosfor 228 mg • Selenium 27 mcg"
    }
  },
  {
    id: "PHA-UTB",
    code: "PHA-UTB",
    name: "Paha Atas & Bawah (Drumstick)",
    category: "Potongan",
    packageWeight: "1.000g",
    price: 37500,
    prevPrice: 37000,
    available: true,
    priceHistory: [
      { label: "06/12", price: 36500 },
      { label: "07/12", price: 37000 },
      { label: "08/12", price: 37000 },
      { label: "09/12", price: 37000 },
      { label: "10/12", price: 37500 }
    ],
    image: "images/paha-ayam.jpg",
    halal: "Ayam Potong Horen Segar • Halal MUI • Juicy Cut",
    description: "Potongan paha ayam horen lengkap (paha atas dan paha bawah / drumstick) dengan daging lebih tebal, lembut, dan juicy. Kandungan lemak alaminya membuat daging tetap empuk dan tidak mudah kering saat digoreng, dibakar, atau dipanggang.",
    benefits: [
      { title: "Tinggi Protein untuk Massa Otot", text: "Mengandung protein tinggi per porsi yang membantu pemulihan otot dan energi harian." },
      { title: "Kaya Zat Besi & Zinc", text: "Daging bagian paha memiliki kadar zat besi dan seng lebih tinggi untuk membantu mencegah anemia dan mendukung imunitas." },
      { title: "Cita Rasa Gurih & Juicy Alami", text: "Ideal untuk ayam goreng tepung krispi, ayam bakar madu, semur, hingga bento anak-anak." },
      { title: "Mendukung Kesehatan Tulang", text: "Kandungan fosfor dan vitamin B12 membantu menjaga kepadatan tulang serta metabolisme saraf." }
    ],
    nutritionPer100g: {
      kalori: "229 kkal", protein: "18,0 g", lemak: "16,0 g", lemakJenuh: "4,4 g",
      kolesterol: "93 mg", karbohidrat: "< 1 g", mineralUtama: "Zat Besi 1,3 mg • Zinc 2,1 mg"
    }
  },
  {
    id: "SYP-SGR",
    code: "SYP-SGR",
    name: "Sayap Ayam Horen Segar (Wings)",
    category: "Potongan",
    packageWeight: "1.000g",
    price: 34000,
    prevPrice: 33500,
    available: true,
    priceHistory: [
      { label: "06/12", price: 33000 },
      { label: "07/12", price: 33500 },
      { label: "08/12", price: 33500 },
      { label: "09/12", price: 33500 },
      { label: "10/12", price: 34000 }
    ],
    image: "images/sayap-ayam.jpg",
    halal: "Ayam Potong Horen Segar • Halal MUI • Bersih Bulu",
    description: "Potongan sayap ayam horen utuh (terdiri dari wingtip, mid-wing, dan drumette) yang telah dibersihkan dari bulu halus. Memiliki perpaduan lapisan kulit dan daging yang gurih, sangat digemari untuk spicy chicken wings, kaldu soto, dan ayam kecap.",
    benefits: [
      { title: "Kaya Vitamin B6", text: "Vitamin B6 berperan penting dalam pembentukan sel darah merah, metabolisme protein, dan menjaga fungsi sistem saraf." },
      { title: "Sumber Protein & Kolagen Kulit", text: "Membantu regenerasi sel serta menjaga elastisitas jaringan dan persendian." },
      { title: "Energi Cepat & Cita Rasa Gurih", text: "Kandungan lemak sehat dan daging lembut menghasilkan rasa gurih tanpa perlu banyak penyedap tambahan." },
      { title: "Cocok untuk Olahan Kaldu & Panggang", text: "Tulang sayap menghasilkan kaldu yang harum serta cepat meresap bumbu marinasi." }
    ],
    nutritionPer100g: {
      kalori: "203 kkal", protein: "18,3 g", lemak: "13,8 g", lemakJenuh: "3,8 g",
      kolesterol: "82 mg", karbohidrat: "0 g", mineralUtama: "Vitamin B6 0,4 mg • Kalium 186 mg"
    }
  },
  {
    id: "CKR-BRS",
    code: "CKR-BRS",
    name: "Ceker Ayam Bersih Kupas",
    category: "Jeroan",
    packageWeight: "1.000g",
    price: 23500,
    prevPrice: 24000,
    available: true,
    priceHistory: [
      { label: "06/12", price: 24000 },
      { label: "07/12", price: 24500 },
      { label: "08/12", price: 24000 },
      { label: "09/12", price: 24000 },
      { label: "10/12", price: 23500 }
    ],
    image: "images/ceker-ayam.jpg",
    halal: "Ayam Potong Horen Segar • Kuku Terpotong & Kulit Ari Bersih",
    description: "Kaki ayam horen pilihan yang telah melalui proses pembersihan kuku dan pengupasan kulit ari hingga putih bersih dan higienis. Siap olah untuk ceker mercon, seblak ceker, mie ayam, dimsum ceker, dan sup kaldu kolagen.",
    benefits: [
      { title: "Sangat Kaya Kolagen Alami", text: "Sebagian besar kandungan protein pada ceker berupa kolagen yang bermanfaat menjaga elastisitas kulit dan kesehatan sendi." },
      { title: "Menjaga Kesehatan Sendi & Tulang Rawan", text: "Mengandung glukosamin dan kondroitin alami yang membantu menjaga kelenturan sendi." },
      { title: "Mendukung Kesehatan Gusi & Kuku", text: "Kandungan kalsium, asam amino, dan jaringan ikat mendukung regenerasi sel tubuh." },
      { title: "Kaldu Gurih & Kental Alami", text: "Memberikan tekstur kuah sup dan soto yang kaya nutrisi dan lebih sedap." }
    ],
    nutritionPer100g: {
      kalori: "215 kkal", protein: "19,4 g", lemak: "14,6 g", lemakJenuh: "3,9 g",
      kolesterol: "84 mg", karbohidrat: "0,2 g", mineralUtama: "Kalsium 88 mg • Folat 86 mcg"
    }
  },
  {
    id: "HTI-AMP",
    code: "HTI-AMP",
    name: "Hati & Ampela Ayam Segar",
    category: "Jeroan",
    packageWeight: "1.000g",
    price: 29000,
    prevPrice: 28500,
    available: true,
    priceHistory: [
      { label: "06/12", price: 28000 },
      { label: "07/12", price: 28500 },
      { label: "08/12", price: 28500 },
      { label: "09/12", price: 28500 },
      { label: "10/12", price: 29000 }
    ],
    image: "images/hati-ampela.jpg",
    halal: "Ayam Potong Horen Segar • Bersih Tanpa Empedu",
    description: "Potongan sepasang hati dan ampela ayam horen segar yang sudah dibersihkan secara teliti tanpa kantong empedu. Tekstur hati yang lembut berpadu dengan ampela yang kenyal—sangat nikmat untuk sambal goreng ati, nasi uduk, sate ati ampela, dan bubur ayam.",
    benefits: [
      { title: "Kaya Zat Besi Pencegah Anemia", text: "Hati ayam merupakan sumber zat besi heme yang mudah diserap tubuh untuk membentuk sel darah merah." },
      { title: "Tinggi Vitamin A & Vitamin B12", text: "Mendukung kesehatan penglihatan, fungsi otak, serta mempercepat metabolisme sel." },
      { title: "Sumber Selenium untuk Hormon Tiroid", text: "Ampela ayam kaya mineral selenium yang membantu kinerja hormon tiroid dan menangkal radikal bebas." },
      { title: "Rendah Lemak pada Bagian Ampela", text: "Ampela terdiri dari jaringan otot padat berprotein tinggi dan rendah lemak jenuh." }
    ],
    nutritionPer100g: {
      kalori: "119 kkal", protein: "17,7 g", lemak: "3,5 g", lemakJenuh: "1,1 g",
      kolesterol: "345 mg", karbohidrat: "0,7 g", mineralUtama: "Zat Besi 9,0 mg • Vitamin B12 16,5 mcg"
    }
  },
  {
    id: "KLT-AYM",
    code: "KLT-AYM",
    name: "Kulit Ayam Horen Grade A",
    category: "Potongan",
    packageWeight: "1.000g",
    price: 31500,
    prevPrice: 32000,
    available: true,
    priceHistory: [
      { label: "06/12", price: 31500 },
      { label: "07/12", price: 32000 },
      { label: "08/12", price: 32000 },
      { label: "09/12", price: 32000 },
      { label: "10/12", price: 31500 }
    ],
    image: "images/kulit-ayam.jpg",
    halal: "Ayam Potong Horen Segar • Bersih Bulu • Grade A",
    description: "Potongan kulit ayam horen pilihan yang sudah dibersihkan dari bulu dan sisa kotoran. Lembarannya lebar dan segar, sangat cocok untuk usaha kulit ayam crispy, sate kulit angkringan, keripik kulit, maupun minyak ayam mie ayam.",
    benefits: [
      { title: "Mengandung Lemak Tak Jenuh", text: "Sebagian besar lemak pada kulit ayam adalah lemak tak jenuh (asam oleat) yang membantu menjaga keseimbangan profil lipid bila diolah tepat." },
      { title: "Sumber Energi & Vitamin Larut Lemak", text: "Membantu penyerapan vitamin A, D, E, dan K yang larut dalam lemak pada makanan pendamping." },
      { title: "Mengandung Asam Lemak Omega-6 & Kolagen", text: "Memberikan rasa gurih alami dan tekstur renyah maksimal saat digoreng kering." },
      { title: "Tinggi Nilai Ekonomis untuk Kuliner", text: "Sangat populer sebagai bahan utama menu kekinian seperti nasi kulit sambal korek." }
    ],
    nutritionPer100g: {
      kalori: "450 kkal", protein: "13,3 g", lemak: "40,0 g", lemakJenuh: "11,0 g",
      kolesterol: "109 mg", karbohidrat: "0 g", mineralUtama: "Selenium 14 mcg • Vitamin E 0,4 mg"
    }
  },
  {
    id: "TLG-KRK",
    code: "TLG-KRK",
    name: "Tulang Kerongkongan Ayam",
    category: "Jeroan",
    packageWeight: "1.000g",
    price: 16500,
    prevPrice: 16000,
    available: true,
    priceHistory: [
      { label: "06/12", price: 15500 },
      { label: "07/12", price: 16000 },
      { label: "08/12", price: 16000 },
      { label: "09/12", price: 16000 },
      { label: "10/12", price: 16500 }
    ],
    image: "images/tulang-kerongkongan.jpg",
    halal: "Ayam Potong Horen Segar • Bersih & Khusus Kaldu",
    description: "Tulang kerongkongan (rangka badan ayam horen) yang sudah dibersihkan rapi dan masih menyisakan sedikit daging gurih. Menjadi rahasia utama kelezatan kuah bakso, mie ayam, soto lamongan, sup sayur, dan kaldu MPASI.",
    benefits: [
      { title: "Sumber Kaldu Kaya Mineral", text: "Saat direbus perlahan, sumsum tulang melepaskan kalsium, fosfor, dan magnesium yang menyehatkan tulang." },
      { title: "Kaya Gelatin & Kolagen untuk Pencernaan", text: "Gelatin alami dari rebusan tulang ayam membantu menenangkan dan menjaga lapisan saluran pencernaan." },
      { title: "Rendah Kalori & Tanpa Karbohidrat", text: "Menghasilkan kuah gurih berprotein tanpa menambah beban kalori berlebih." },
      { title: "Sangat Hemat untuk Usaha Kuliner", text: "Memberikan aroma kaldu ayam autentik dengan biaya bahan baku yang sangat efisien." }
    ],
    nutritionPer100g: {
      kalori: "134 kkal", protein: "11,0 g", lemak: "9,0 g", lemakJenuh: "2,5 g",
      kolesterol: "58 mg", karbohidrat: "0 g", mineralUtama: "Kalsium 95 mg • Fosfor 130 mg"
    }
  },
  {
    id: "KPL-AYM",
    code: "KPL-AYM",
    name: "Kepala Ayam Segar",
    category: "Jeroan",
    packageWeight: "1.000g",
    price: 18000,
    prevPrice: 18000,
    available: true,
    priceHistory: [
      { label: "H-3", price: 17500 },
      { label: "H-2", price: 17500 },
      { label: "H-1", price: 18000 },
      { label: "Hari Ini", price: 18000 }
    ],
    image: "images/kepala-ayam.jpg",
    halal: "Ayam Potong Horen Segar • Bersih Siap Masak",
    description: "Kepala ayam potong horen segar yang telah dibersihkan dari bulu halus dan dicuci higienis. Favorit warung penyetan, angkringan, dan masakan rumahan seperti kepala ayam bacem, goreng bumbu kuning, hingga rica-rica pedas.",
    benefits: [
      { title: "Kaya Kolagen & Gelatin Alami", text: "Bagian kulit, tulang rawan, dan jaringan kepala ayam mengandung kolagen alami yang baik untuk elastisitas kulit dan sendi." },
      { title: "Sumber Mineral Kalsium & Fosfor", text: "Perebusan perlahan melepaskan mineral penting yang turut menunjang kekuatan tulang dan gigi." },
      { title: "Rasa Gurih Alami untuk Kaldu & Bacem", text: "Memberikan cita rasa gurih khas yang kuat sehingga cocok untuk baceman, ungkep kuning, dan kuah soto." },
      { title: "Ekonomis & Ramah Usaha Kuliner", text: "Harga sangat terjangkau dengan daya tarik menu tinggi bagi pedagang penyetan dan angkringan." }
    ],
    nutritionPer100g: {
      kalori: "185 kkal", protein: "16,4 g", lemak: "12,8 g", lemakJenuh: "3,6 g",
      kolesterol: "92 mg", karbohidrat: "0 g", mineralUtama: "Kalsium 72 mg • Fosfor 145 mg"
    }
  },
  {
    id: "PHA-FLT",
    code: "PHA-FLT",
    name: "Paha Ayam Horen Fillet (Tanpa Tulang)",
    category: "Fillet",
    packageWeight: "1.000g",
    price: 46000,
    prevPrice: 45500,
    available: true,
    priceHistory: [
      { label: "H-3", price: 45000 },
      { label: "H-2", price: 45500 },
      { label: "H-1", price: 45500 },
      { label: "Hari Ini", price: 46000 }
    ],
    image: "images/paha-fillet.jpg",
    halal: "Ayam Potong Horen Segar • 100% Tanpa Tulang",
    description: "Daging paha ayam horen pilihan tanpa tulang (boneless) yang bertekstur lebih juicy, lembut, dan tidak mudah kering dibanding dada. Ideal untuk chicken teriyaki, karaage, sate taichan juicy, steak ayam, dan isian rice bowl.",
    benefits: [
      { title: "Protein Tinggi dengan Tekstur Juicy", text: "Kaya protein hewani untuk pemulihan otot sekaligus tetap empuk dan lezat meski dipanggang atau ditumis cepat." },
      { title: "Kaya Zat Besi & Seng (Zinc)", text: "Daging gelap pada paha mengandung zat besi dan zinc lebih tinggi untuk membantu mencegah anemia serta menjaga imunitas." },
      { title: "Sumber Vitamin B6 & B12", text: "Mendukung metabolisme energi harian, kesehatan saraf, dan pembentukan sel darah merah." },
      { title: "Praktis 100% Daging Tanpa Limbah Tulang", text: "Langsung bisa dipotong dadu atau diiris tipis tanpa perlu memisahkan tulang terlebih dahulu." }
    ],
    nutritionPer100g: {
      kalori: "177 kkal", protein: "24,0 g", lemak: "8,2 g", lemakJenuh: "2,3 g",
      kolesterol: "88 mg", karbohidrat: "0 g", mineralUtama: "Zat Besi 1,3 mg • Zinc 2,1 mg"
    }
  },
  {
    id: "USS-BRS",
    code: "USS-BRS",
    name: "Usus Ayam Bersih",
    category: "Jeroan",
    packageWeight: "1.000g",
    price: 22000,
    prevPrice: 22000,
    available: true,
    priceHistory: [
      { label: "H-3", price: 21500 },
      { label: "H-2", price: 22000 },
      { label: "H-1", price: 22000 },
      { label: "Hari Ini", price: 22000 }
    ],
    image: "images/usus-ayam.jpg",
    halal: "Ayam Potong Horen Segar • Dicuci Bersih Higienis",
    description: "Usus ayam horen segar yang sudah dibersihkan bagian dalamnya secara teliti sehingga bersih, kenyal, dan tidak bau amis. Sangat laris untuk keripik usus crispy, sate usus angkringan, tumis usus pedas kemangi, serta oseng mercon.",
    benefits: [
      { title: "Sumber Protein Hewani Terjangkau", text: "Mengandung protein yang cukup baik untuk variasi lauk harian maupun camilan gurih rumahan." },
      { title: "Kaya Vitamin B12 & Zat Besi", text: "Membantu menjaga stamina tubuh, mendukung pembentukan sel darah merah, dan metabolisme energi." },
      { title: "Tekstur Kenyal & Mudah Meresap Bumbu", text: "Sangat cocok diungkep dengan bumbu kuning, bacem manis, atau dibalut tepung crispy." },
      { title: "Higienis & Hemat Waktu Persiapan", text: "Sudah dibersihkan sebelum dikemas sehingga lebih cepat direbus dengan daun salam dan jahe." }
    ],
    nutritionPer100g: {
      kalori: "145 kkal", protein: "17,2 g", lemak: "7,8 g", lemakJenuh: "2,2 g",
      kolesterol: "148 mg", karbohidrat: "0 g", mineralUtama: "Zat Besi 2,4 mg • Vitamin B12 3,1 mcg"
    }
  },
  {
    id: "DDA-UTH",
    code: "DDA-UTH",
    name: "Dada Ayam Utuh (Bertulang)",
    category: "Potongan",
    packageWeight: "1.000g",
    price: 38000,
    prevPrice: 37500,
    available: true,
    priceHistory: [
      { label: "H-3", price: 37000 },
      { label: "H-2", price: 37500 },
      { label: "H-1", price: 37500 },
      { label: "Hari Ini", price: 38000 }
    ],
    image: "images/dada-utuh.jpg",
    halal: "Ayam Potong Horen Segar • Daging Tebal Bertulang",
    description: "Potongan dada ayam horen utuh yang masih menyertakan tulang dada dan kulit tipis alami sehingga daging tetap lembap dan gurih saat dimasak. Cocok untuk ayam goreng kalasan, opor, soto ayam suwir, ayam bakar, dan ayam penyet porsi besar.",
    benefits: [
      { title: "Tinggi Protein & Padat Daging", text: "Memberikan porsi daging putih yang tebal dan mengenyangkan untuk kebutuhan protein seluruh keluarga." },
      { title: "Lebih Gurih Berkat Tulang & Kulit Alami", text: "Tulang dada membantu menjaga kelembapan serat daging saat diungkep atau digoreng agar tidak kering." },
      { title: "Sumber Niasin (Vitamin B3) & Selenium", text: "Mendukung metabolisme energi seluler serta berperan sebagai antioksidan untuk daya tahan tubuh." },
      { title: "Serbaguna untuk Rebus, Goreng & Suwir", text: "Tulang sisanya dapat dimanfaatkan sebagai kaldu bening sementara dagingnya disuwir untuk soto atau nasi campur." }
    ],
    nutritionPer100g: {
      kalori: "172 kkal", protein: "25,4 g", lemak: "7,1 g", lemakJenuh: "2,0 g",
      kolesterol: "76 mg", karbohidrat: "0 g", mineralUtama: "Fosfor 205 mg • Selenium 24 mcg"
    }
  }
];

const DEFAULT_RECIPES = [
  {
    id: "RSP-01",
    title: "Ayam Geprek Crispy Sambal Bawang",
    category: "Goreng & Crispy",
    time: "35 menit",
    servings: "4 Porsi",
    difficulty: "Mudah",
    productId: "DDA-FLT",
    productName: "Dada Ayam Horen Fillet (Tanpa Tulang)",
    image: "images/resep-ayam-geprek.jpg",
    shortDesc: "Dada ayam fillet goreng tepung super renyah digeprek bersama sambal bawang pedas gurih khas Surabaya.",
    ingredients: [
      "500 g Dada Ayam Horen Fillet, potong melebar",
      "3 siung bawang putih halus + 1/2 sdt lada & garam",
      "150 g tepung terigu protein sedang",
      "3 sdm tepung maizena + 1/2 sdt baking powder",
      "15 buah cabai rawit merah (sesuai selera)",
      "4 siung bawang putih untuk sambal + minyak panas"
    ],
    steps: [
      "Marinasi potongan dada ayam fillet dengan bawang putih halus, garam, dan lada selama 15 menit agar bumbu meresap.",
      "Campurkan tepung terigu, maizena, baking powder, dan sedikit garam. Pisahkan 3 sdm untuk adonan basah dengan air es.",
      "Celupkan ayam ke adonan basah lalu gulingkan sambil dicubit-cubit di tepung kering agar keriting.",
      "Goreng dalam minyak panas api sedang hingga kuning keemasan dan renyah, lalu tiriskan.",
      "Ulek kasar cabai rawit, bawang putih, garam, dan sedikit gula, lalu siram dengan 3 sdm minyak panas bekas menggoreng ayam.",
      "Letakkan ayam crispy di atas cobek, geprek perlahan hingga sambal meresap, sajikan dengan nasi hangat dan lalapan."
    ],
    tips: "Gunakan air es untuk adonan basah agar kulit tepung tetap renyah tahan lama."
  },
  {
    id: "RSP-02",
    title: "Ayam Bakar Madu Kecap Juicy",
    category: "Bakar & Panggang",
    time: "45 menit",
    servings: "5 Porsi",
    difficulty: "Mudah",
    productId: "PHA-UTB",
    productName: "Paha Atas & Bawah (Drumstick)",
    image: "images/resep-ayam-bakar.jpg",
    shortDesc: "Paha ayam horen empuk diungkep bumbu rempah lalu dibakar dengan olesan madu dan kecap manis yang harum.",
    ingredients: [
      "1 kg Paha Atas & Bawah Ayam Horen",
      "6 siung bawang merah & 4 siung bawang putih",
      "3 butir kemiri sangrai + 1 sdt ketumbar",
      "4 sdm kecap manis + 3 sdm madu murni",
      "2 lembar daun salam + 1 batang serai geprek",
      "1 sdm margarin + air kelapa atau air matang 300 ml"
    ],
    steps: [
      "Haluskan bawang merah, bawang putih, kemiri, dan ketumbar lalu tumis bersama daun salam dan serai hingga harum.",
      "Masukkan paha ayam, aduk hingga berubah warna, lalu tuang air, 2 sdm kecap manis, garam, dan gula merah.",
      "Ungkep dengan api kecil hingga bumbu menyusut kental dan daging paha empuk meresap.",
      "Campurkan sisa kecap manis, madu, dan margarin leleh sebagai bahan olesan bakar.",
      "Bakar ayam di atas teflon atau bara arang sambil sesekali diolesi bumbu madu kecap hingga terkaramelisasi harum."
    ],
    tips: "Sayat tipis daging paha sebelum diungkep agar bumbu meresap sampai ke tulang."
  },
  {
    id: "RSP-03",
    title: "Ayam Goreng Lengkuas Gurih",
    category: "Goreng & Crispy",
    time: "50 menit",
    servings: "6 Porsi",
    difficulty: "Menengah",
    productId: "AYM-KRK",
    productName: "Ayam Karkas Utuh (Horen)",
    image: "images/resep-ayam-lengkuas.jpg",
    shortDesc: "Ayam karkas potong 8 yang diungkep dengan parutan lengkuas melimpah menghasilkan serundeng gurih wangi.",
    ingredients: [
      "1 kg Ayam Karkas Utuh (potong 8 bagian)",
      "150 g lengkuas muda, parut kasar",
      "8 siung bawang merah, 5 siung bawang putih, 3 cm kunyit",
      "3 butir kemiri + 1 sdm ketumbar sangrai",
      "3 lembar daun jeruk, 2 lembar daun salam, 2 batang serai",
      "Garam, kaldu bubuk, dan 400 ml air"
    ],
    steps: [
      "Haluskan bawang merah, bawang putih, kunyit, kemiri, dan ketumbar.",
      "Masukkan potongan ayam karkas ke wajan bersama bumbu halus, lengkuas parut, daun salam, daun jeruk, serai, dan air.",
      "Masak dengan api sedang sambil sesekali diaduk hingga air menyusut habis dan ayam empuk.",
      "Pisahkan potongan ayam dengan remahan bumbu lengkuasnya.",
      "Goreng ayam hingga kecokelatan, kemudian goreng remahan lengkuas dengan api kecil hingga kering keemasan lalu taburkan di atas ayam."
    ],
    tips: "Gunakan lengkuas muda agar serundeng tidak berserat keras dan terasa lebih harum."
  },
  {
    id: "RSP-04",
    title: "Ceker Mercon Pedas Empuk",
    category: "Pedas & Spesial",
    time: "45 menit",
    servings: "4 Porsi",
    difficulty: "Mudah",
    productId: "CKR-BRS",
    productName: "Ceker Ayam Bersih Kupas",
    image: "images/resep-ceker-mercon.jpg",
    shortDesc: "Ceker ayam kupas direbus hingga lembut empuk lalu ditumis dalam bumbu cabai rawit merah super nampol.",
    ingredients: [
      "500 g Ceker Ayam Bersih Kupas",
      "20 buah cabai rawit merah + 8 cabai merah keriting",
      "6 siung bawang merah + 4 siung bawang putih",
      "3 lembar daun jeruk buang tulang + 1 ruas jahe geprek",
      "1 sdm saus tiram + 1 sdm kecap manis",
      "Garam, gula pasir, dan 150 ml kaldu rebusan ceker"
    ],
    steps: [
      "Rebus ceker bersama jahe geprek dan sedikit garam selama 25–30 menit (atau presto 12 menit) hingga empuk, sisihkan air kaldunya.",
      "Blender kasar cabai rawit, cabai keriting, bawang merah, dan bawang putih.",
      "Tumis bumbu halus bersama daun jeruk hingga matang harum dan minyak berwarna merah cerah.",
      "Masukkan ceker rebus, saus tiram, kecap manis, garam, gula, serta sedikit air kaldu.",
      "Masak hingga kuah mengental menyelimuti seluruh ceker dan bumbu meresap sempurna."
    ],
    tips: "Merendam ceker sebentar di air es setelah direbus membuat teksturnya lebih kenyal lembut."
  },
  {
    id: "RSP-05",
    title: "Spicy Honey Chicken Wings",
    category: "Bakar & Panggang",
    time: "35 menit",
    servings: "4 Porsi",
    difficulty: "Mudah",
    productId: "SYP-SGR",
    productName: "Sayap Ayam Horen Segar (Wings)",
    image: "images/resep-sayap-madu.jpg",
    shortDesc: "Sayap ayam goreng gurih dibalut saus pedas manis madu ala kafe, favorit anak-anak hingga dewasa.",
    ingredients: [
      "500 g Sayap Ayam Horen Segar, potong 2 bagian",
      "3 sdm saus sambal + 2 sdm saus tomat",
      "2 sdm madu + 1 sdm saus tiram + 1 sdm kecap asin",
      "3 siung bawang putih cincang halus",
      "1 sdm margarin + wijen sangrai untuk taburan",
      "Tepung bumbu serbaguna secukupnya"
    ],
    steps: [
      "Lumuri sayap ayam dengan garam, lada, dan balut tipis tepung bumbu lalu goreng hingga matang keemasan.",
      "Lelehkan margarin di wajan, tumis bawang putih cincang hingga wangi.",
      "Masukkan saus sambal, saus tomat, madu, saus tiram, dan kecap asin lalu aduk rata hingga berbuih.",
      "Masukkan sayap ayam goreng, aduk cepat hingga seluruh permukaan terbalut saus mengkilap.",
      "Angkat dan taburi biji wijen sangrai selagi hangat."
    ],
    tips: "Kecilkan api saat memasukkan sayap ke saus agar lapisan tetap renyah dan tidak gosong."
  },
  {
    id: "RSP-06",
    title: "Soto Ayam Kuah Bening Kaldu Tulang",
    category: "Berkuah & Hangat",
    time: "55 menit",
    servings: "6 Porsi",
    difficulty: "Menengah",
    productId: "TLG-KRK",
    productName: "Tulang Kerongkongan Ayam",
    image: "images/resep-soto-ayam.jpg",
    shortDesc: "Kuah soto kuning harum yang gurih alami dari rebusan tulang kerongkongan ayam horen tanpa banyak penyedap.",
    ingredients: [
      "500 g Tulang Kerongkongan Ayam + 250 g Dada Ayam",
      "6 bawang merah, 4 bawang putih, 3 cm kunyit bakar, 2 cm jahe",
      "3 butir kemiri sangrai + 1/2 sdt merica",
      "2 batang serai, 3 daun salam, 4 daun jeruk",
      "2 liter air bersih, garam, dan gula secukupnya",
      "Pelengkap: soun, kol iris, tauge, telur rebus, bawang goreng, jeruk nipis"
    ],
    steps: [
      "Rebus tulang kerongkongan selama 5 menit pertama lalu buang air rebusan pertama agar kuah bening tidak amis.",
      "Rebus kembali tulang kerongkongan dan dada ayam dalam 2 liter air bersih dengan api kecil selama 35 menit hingga kaldu keluar.",
      "Tumis bumbu halus bersama serai, daun salam, dan daun jeruk hingga harum matang, lalu tuang ke dalam panci kaldu.",
      "Angkat dada ayam lalu suwir-suwir untuk topping, bumbui kuah dengan garam dan sedikit gula.",
      "Sajikan kuah soto panas bersama soun, kol, ayam suwir, bawang goreng, koya, dan perasan jeruk nipis."
    ],
    tips: "Membuang air rebusan pertama adalah rahasia kuah soto bening, wangi, dan bebas lemak keruh."
  },
  {
    id: "RSP-07",
    title: "Sambal Goreng Hati Ampela Kentang",
    category: "Pedas & Spesial",
    time: "40 menit",
    servings: "5 Porsi",
    difficulty: "Menengah",
    productId: "HTI-AMP",
    productName: "Hati & Ampela Ayam Segar",
    image: "images/resep-hati-ampela.jpg",
    shortDesc: "Menu rumahan klasik perpaduan hati ampela lembut dan kentang dadu dengan bumbu merah santan gurih.",
    ingredients: [
      "500 g Hati & Ampela Ayam Segar, potong dadu",
      "2 buah kentang, potong dadu lalu goreng matang",
      "8 cabai merah besar, 6 bawang merah, 4 bawang putih, 3 kemiri",
      "2 lembar daun salam, 2 daun jeruk, 2 cm lengkuas geprek",
      "100 ml santan cair + 1 sdm gula merah sisir",
      "Garam dan kaldu bubuk secukupnya"
    ],
    steps: [
      "Rebus hati ampela bersama daun salam dan sedikit garam selama 15 menit, tiriskan, lalu goreng sebentar agar tidak mudah hancur.",
      "Tumis bumbu halus bersama daun salam, daun jeruk, dan lengkuas sampai harum matang.",
      "Tuangkan santan cair, gula merah, dan garam lalu aduk hingga mendidih.",
      "Masukkan hati ampela dan kentang goreng, aduk perlahan hingga bumbu meresap dan menyusut."
    ],
    tips: "Goreng hati ampela dengan tutup wajan setengah terbuka agar tidak meletup saat digoreng."
  },
  {
    id: "RSP-08",
    title: "Kulit Ayam Crispy Sambal Korek",
    category: "Goreng & Crispy",
    time: "30 menit",
    servings: "4 Porsi",
    difficulty: "Mudah",
    productId: "KLT-AYM",
    productName: "Kulit Ayam Horen Grade A",
    image: "images/resep-kulit-crispy.jpg",
    shortDesc: "Kulit ayam goreng garing kriuk tahan lama dipadukan sambal korek pedas, favorit menu nasi kulit kekinian.",
    ingredients: [
      "500 g Kulit Ayam Horen Grade A, potong ukuran suapan",
      "1 buah jeruk nipis + 1/2 sdt kunyit bubuk + 2 siung bawang putih halus",
      "100 g tepung beras + 50 g tepung tapioka + 1/2 sdt lada",
      "Minyak goreng secukupnya untuk deep-fry",
      "Sambal korek: 15 cabai rawit, 3 bawang putih, garam, minyak panas"
    ],
    steps: [
      "Cuci bersih kulit ayam, lumuri air jeruk nipis selama 10 menit lalu bilas dan tiriskan hingga benar-benar kering.",
      "Marinasi kulit dengan bawang putih halus, kunyit bubuk, dan garam selama 15 menit.",
      "Balur rata kulit ayam ke dalam campuran tepung beras, tapioka, dan lada, lalu ayak sisa tepung berlebih.",
      "Goreng dalam minyak panas hingga garing kecokelatan dan minyak tenang, tiriskan di atas tisu dapur.",
      "Sajikan selagi kriuk bersama nasi hangat dan sambal korek pedas."
    ],
    tips: "Pastikan kulit benar-benar tiris sebelum dibalur tepung beras agar hasil gorengan garing tahan berjam-jam."
  },
  {
    id: "RSP-09",
    title: "Kepala Ayam Bacem Goreng Gurih",
    category: "Pedas & Spesial",
    time: "55 menit",
    servings: "4 Porsi",
    difficulty: "Mudah",
    productId: "KPL-AYM",
    productName: "Kepala Ayam Segar",
    image: "images/resep-kepala-bacem.jpg",
    shortDesc: "Kepala ayam horen diungkep dengan air kelapa, gula merah, dan ketumbar hingga bumbu manis gurih meresap sampai ke tulang, lalu digoreng sebentar.",
    ingredients: [
      "1 kg Kepala Ayam Segar, cuci bersih dan buang bulu halusnya",
      "500 ml air kelapa (atau air biasa)",
      "80 g gula merah sisir + 3 sdm kecap manis",
      "6 siung bawang merah + 4 siung bawang putih, haluskan",
      "1 sdm ketumbar sangrai + 3 butir kemiri, haluskan",
      "3 lembar daun salam, 2 ruas lengkuas geprek, 1 sdm air asam jawa & garam"
    ],
    steps: [
      "Rebus kepala ayam dalam air mendidih selama 5 menit bersama sedikit garam untuk menghilangkan sisa amis, lalu buang air rebusan pertama.",
      "Masukkan kepala ayam ke wajan bersama bumbu halus, daun salam, lengkuas, gula merah, kecap manis, air asam jawa, garam, dan air kelapa.",
      "Ungkep dengan api kecil hingga bumbu menyusut, mengental, dan warna kepala ayam berubah cokelat keemasan (sekitar 35–40 menit).",
      "Angkat dan tiriskan kepala ayam bacem hingga agak dingin agar bumbu tidak mudah gosong saat digoreng.",
      "Goreng sebentar dalam minyak panas sedang sekitar 1–2 menit tiap sisi, lalu sajikan dengan sambal terasi dan lalapan."
    ],
    tips: "Gunakan api kecil saat menggoreng baceman karena kandungan gula merah cepat menghitam; cukup goreng sebentar hingga permukaan berkilau."
  },
  {
    id: "RSP-10",
    title: "Chicken Teriyaki Paha Fillet Juicy",
    category: "Bakar & Panggang",
    time: "30 menit",
    servings: "4 Porsi",
    difficulty: "Mudah",
    productId: "PHA-FLT",
    productName: "Paha Ayam Horen Fillet (Tanpa Tulang)",
    image: "images/resep-paha-teriyaki.jpg",
    shortDesc: "Paha ayam fillet tanpa tulang yang super juicy dipanggang di teflon lalu dibalut saus teriyaki manis gurih berkilau dengan taburan wijen sangrai.",
    ingredients: [
      "500 g Paha Ayam Horen Fillet (Tanpa Tulang), biarkan utuh atau potong besar",
      "4 sdm saus teriyaki + 2 sdm kecap asin",
      "2 sdm madu atau gula pasir + 1 sdm saus tiram",
      "3 siung bawang putih parut + 1 ruas jahe parut",
      "1/2 sdt lada hitam + 1 sdm minyak wijen",
      "Wijen putih sangrai dan irisan daun bawang untuk taburan"
    ],
    steps: [
      "Campurkan saus teriyaki, kecap asin, saus tiram, madu, bawang putih, jahe, lada hitam, dan minyak wijen dalam mangkuk, aduk rata.",
      "Marinasi paha ayam fillet dengan separuh campuran saus selama 15 menit agar bumbu meresap sempurna.",
      "Panaskan sedikit minyak di wajan anti lengket, panggang paha ayam fillet dengan api sedang hingga kedua sisi kecokelatan matang merata.",
      "Tuangkan sisa saus teriyaki ke dalam wajan, masak hingga saus mendidih, mengental, dan melapisi ayam secara merata.",
      "Angkat, iris melintang paha ayam fillet, siram sisa saus karamel, lalu taburi wijen sangrai dan daun bawang."
    ],
    tips: "Diamkan ayam 3 menit setelah diangkat sebelum diiris agar sari daging tetap terkunci di dalam dan teksturnya ekstra juicy."
  },
  {
    id: "RSP-11",
    title: "Usus Ayam Crispy Pedas Daun Jeruk",
    category: "Goreng & Crispy",
    time: "40 menit",
    servings: "5 Porsi",
    difficulty: "Mudah",
    productId: "USS-BRS",
    productName: "Usus Ayam Bersih",
    image: "images/resep-usus-crispy.jpg",
    shortDesc: "Usus ayam bersih yang direbus rempah lalu digoreng tepung tipis hingga super renyah kriuk, berpadu aroma daun jeruk goreng dan bubuk cabai pedas.",
    ingredients: [
      "500 g Usus Ayam Bersih, cuci ulang dengan perasan jeruk nipis",
      "3 lembar daun salam, 2 batang serai, dan 2 ruas jahe untuk merebus",
      "150 g tepung beras + 50 g tepung tapioka",
      "4 siung bawang putih halus, 1 sdt ketumbar bubuk, 1/2 sdt kunyit bubuk & garam",
      "8 lembar daun jeruk purut buang tulang daunnya, iris tipis",
      "Bubuk cabai atau cabai kering tumbuk sesuai selera"
    ],
    steps: [
      "Rebus usus ayam bersih bersama daun salam, serai, jahe, dan sejumput garam selama 15 menit hingga empuk dan bebas amis, lalu tiriskan sampai kering.",
      "Marinasi usus rebus dengan bawang putih halus, ketumbar, kunyit bubuk, dan garam selama 10 menit.",
      "Campurkan tepung beras dan tepung tapioka, masukkan usus sedikit demi sedikit sambil diremas ringan lalu ayak tepung yang berlebih.",
      "Goreng dalam minyak panas yang banyak dengan api sedang hingga usus kering, kuning keemasan, dan buih minyak berkurang.",
      "Masukkan irisan daun jeruk sesaat sebelum diangkat, tiriskan di atas tisu dapur, lalu taburi bubuk cabai selagi hangat."
    ],
    tips: "Pastikan usus benar-benar tiris sebelum dibalur tepung dan goreng hingga buih minyak tenang agar hasilnya kriuk awet disimpan dalam toples."
  },
  {
    id: "RSP-12",
    title: "Opor Ayam Kuning Dada Utuh",
    category: "Berkuah & Hangat",
    time: "50 menit",
    servings: "5 Porsi",
    difficulty: "Menengah",
    productId: "DDA-UTH",
    productName: "Dada Ayam Utuh (Bertulang)",
    image: "images/resep-dada-opor.jpg",
    shortDesc: "Potongan dada ayam utuh bertulang yang dimasak perlahan dalam kuah santan kuning rempah harum, lembut, gurih, dan cocok untuk santapan keluarga.",
    ingredients: [
      "1 kg Dada Ayam Utuh (Bertulang), potong 4–6 bagian besar",
      "600 ml santan encer + 250 ml santan kental",
      "8 siung bawang merah, 5 siung bawang putih, 4 butir kemiri sangrai (haluskan)",
      "2 ruas kunyit bakar, 1 ruas jahe, 1 sdt ketumbar, 1/2 sdt jintan (haluskan)",
      "2 batang serai geprek, 3 lembar daun salam, 4 lembar daun jeruk, 2 ruas lengkuas",
      "Garam, gula pasir, kaldu bubuk, bawang goreng, dan irisan cabai merah"
    ],
    steps: [
      "Tumis bumbu halus bersama serai, lengkuas, daun salam, dan daun jeruk dengan api kecil hingga benar-benar harum dan matang.",
      "Masukkan potongan dada ayam utuh, aduk rata hingga warna daging berubah pucat dan menyatu dengan bumbu.",
      "Tuangkan santan encer, bumbui garam, gula, dan kaldu bubuk, lalu masak dengan api kecil hingga daging dada empuk dan bumbu meresap.",
      "Tuangkan santan kental sambil terus diaduk perlahan agar santan tidak pecah, didihkan 5–7 menit lalu koreksi rasa.",
      "Sajikan opor ayam kuning hangat dengan taburan bawang merah goreng renyah dan irisan cabai merah."
    ],
    tips: "Gunakan api kecil setelah santan kental masuk dan aduk perlahan searah agar kuah opor tetap halus, gurih, dan tidak pecah minyak."
  }
];

const DEFAULT_REVENUES = [];

const DEFAULT_REVIEWS = [];

const DEFAULT_ADMIN = {
  username: "Suyadi",
  password: "suyadi123",
  name: "Suyadi (Pemilik Ayam Potong JOSJIS)"
};
