import type {
  ExperienceItem,
  GalleryItem,
  PortfolioPayload,
  PressItem,
  ProfileData,
  ProjectItem,
  SkillGroup,
} from '../types/portfolio.ts';

export const DEFAULT_PROFILE: ProfileData = {
  name: 'I NYOMAN PARTA YASA',
  handle: 'I NYOMAN PARTA YASA / IoT & HARDWARE ENGINEER',
  domain: 'PARTAYASA.DEV',
  roleEn: 'INTERNATIONAL GOLD MEDALIST · IOT & APPLIED ENGINEERING',
  roleId: 'PERAIH EMAS INTERNASIONAL · REKAYASA IOT & FISIKA TERAPAN',
  location: 'BALI, INDONESIA',
  email: 'manparta0101@gmail.com',
  github: 'https://github.com/101manparta',
  linkedin: 'https://www.linkedin.com/in/manparta01x0/',
  bannerTitleEn: 'GOLD MEDAL YIC MALAYSIA · 1ST PLACE NASFIA (BTT) · 3RD PLACE OPSI (FTR)',
  bannerTitleId: 'MEDALI EMAS YIC MALAYSIA · JUARA 1 NASFIA (BTT) · JUARA 3 OPSI (FTR)',
  bannerBodyEn:
    'BUILDING PORTABLE DIAGNOSTIC HARDWARE, EMBEDDED IOT TELEMETRY & APPLIED PHYSICS SYSTEMS. USE ARROWS OR KEYS [1-6] TO EXPLORE RESEARCH, GALLERY & PRESS.',
  bannerBodyId:
    'MERANCANG PERANGKAT DIAGNOSTIK PORTABEL, TELEMETRI IOT & REKAYASA FISIKA TERAPAN. GUNAKAN PANAH ATAU TOMBOL [1-6] UNTUK MENJELAJAHI RISET, GALERI & BERITA.',
  bioQuoteEn:
    'FROM RURAL LIVESTOCK TRIALS IN BALI TO INTERNATIONAL GOLD IN MALAYSIA. BUILT WITH RIGOR.',
  bioQuoteId:
    'DARI UJI LAPANGAN PETERNAKAN DI BALI HINGGA MERAIH MEDALI EMAS INTERNASIONAL DI MALAYSIA.',
  photoUrl: '/assets/aistudio/image_0d43232e.png',
  cvPdfUrl: '',
  cvUpdatedAt: '',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'predic-yic',
    index: '01',
    title: 'PREDIC (YIC MALAYSIA)',
    year: '2023',
    category: 'INTERNATIONAL INNOVATION',
    role: 'TIM PATIK · SMA N BALI MANDARA',
    awardEn: 'GOLD MEDAL — YOUNG INVENTORS CHALLENGE (YIC) 2023, MALAYSIA',
    awardId: 'MEDALI EMAS INTERNASIONAL — YOUNG INVENTORS CHALLENGE (YIC) 2023, MALAYSIA',
    summaryEn:
      'Portable and rapid diagnostic device ("PrediC: Portable and Rapid Test for Early Detection of Disease in Cattle") awarded Gold Medal at the international Young Inventors Challenge in Malaysia (1–5 Nov 2023).',
    summaryId:
      'Inovasi alat uji cepat portabel ("PrediC: Portable and Rapid Test for Early Detection of Disease in Cattle") untuk deteksi dini penyakit sapi yang meraih Medali Emas pada ajang internasional Young Inventors Challenge (YIC) di Malaysia, 1–5 November 2023.',
    impactEn: 'INTERNATIONAL GOLD MEDAL · PUSPRESNAS KEMENDIKBUDRISTEK FEATURED',
    impactId: 'MEDALI EMAS INTERNASIONAL (MALAYSIA) · DILIPUT PUSPRESNAS & MEDIA NASIONAL',
    stack: ['Microcontroller', 'Multi-Sensor Array', 'Rapid Saliva/Field Test', 'IoT Telemetry'],
    asciiDiagram: [
      '  [ RAPID FIELD SENSOR ] ──▶ [ SIGNAL CALIBRATION ] ──▶ [ PORTABLE MCU ]',
      '                                                              │',
      '                                                              ▼',
      '                                               [ INSTANT DISEASE ALERT ]',
    ],
    pressUrl:
      'https://www.tempo.co/politik/cerita-pelajar-dari-bali-buat-alat-pendeteksi-dini-penyakit-sapi-raih-juara-di-malaysia-109996',
  },
  {
    id: 'smart-lanisara',
    index: '02',
    title: 'SMART LANISARA (IOT)',
    year: '2022',
    category: 'TEKNOLOGI & TEKNIK (BTT)',
    role: 'LEAD RESEARCHER · SMA N BALI MANDARA',
    awardEn: '1ST PLACE — NASFIA 2022 (NATIONAL SCIENCE FAIR)',
    awardId: 'JUARA 1 NASIONAL — NASFIA 2022 (BIDANG BTT)',
    summaryEn:
      'Wearable neck-collar IoT early-warning device detecting early rabies symptoms in cattle using infrared temperature (MLX90614) and 3-axis head motion kinematics (MPU6050) with Telegram/SMS alerts.',
    summaryId:
      'Alat kalung leher berbasis IoT (NodeMCU ESP8266) untuk deteksi dini gejala sapi rabies melalui pemantauan suhu inframerah (MLX90614) dan akselerometer 3-sumbu (MPU6050) dengan notifikasi SMS/Telegram otomatis.',
    impactEn: '80% FIELD ACCURACY (16/20 CATTLE) · MENGWI, BADUNG TRIAL · 1ST PLACE BTT',
    impactId: 'AKURASI LAPANGAN 80% (16/20 SAPI) · UJI COBA BADUNG, BALI · JUARA 1 NASFIA',
    stack: ['NodeMCU ESP8266', 'MLX90614 IR', 'GY-521 / MPU6050', 'LCD 16x2 I2C', 'Telegram IoT'],
    asciiDiagram: [
      '  [ MLX90614 IR ] ──┐                                  ┌──▶ [ LCD 16x2 I2C ]',
      '                    ├──▶ [ NODEMCU ESP8266 + WIFI ] ───┤',
      '  [ MPU6050 IMU ] ──┘      (5V POWER BANK SUPPLY)      └──▶ [ TELEGRAM / SMS ]',
    ],
    pdfUrl:
      '/assets/aistudio/NASFIA_SMA_NEGERI_BALI_MANDARA_I_Nyoman_Parta_Yasa_Ni_Wayan_Sriyanti__1__ae6bcfd5.pdf',
  },
  {
    id: 'aladin-rabies',
    index: '03',
    title: 'ALADIN RABIES (FTR)',
    year: '2022',
    category: 'FISIKA TERAPAN & REKAYASA',
    role: 'LEAD RESEARCHER · KETUA TIM',
    awardEn: '3RD PLACE — OPSI 2022 (KEMENDIKBUDRISTEK)',
    awardId: 'JUARA 3 NASIONAL — OPSI 2022 (BIDANG FTR)',
    summaryEn:
      'Optical turbidity and ammonia gas analyzer for bovine saliva samples using an LDR-LED photometry chamber and MQ-135/137 gas sensor controlled by Arduino Nano to distinguish rabies from FMD (PMK).',
    summaryId:
      'Alat uji laboratorium portabel berbasis Arduino Nano untuk mendeteksi gejala dini sapi rabies melalui tingkat kekeruhan air liur (sensor cahaya LDR + LED 8mm) dan kadar gas amonia (sensor MQ-135/MQ-137).',
    impactEn: '85% ACCURACY (34/40 SAMPLES) · GIANYAR & BULELENG TRIAL · 3RD PLACE OPSI',
    impactId: 'AKURASI 85% (34/40 SAMPEL) · UJI COBA PAYANGAN & BULELENG · JUARA 3 OPSI',
    stack: ['Arduino Nano', 'MQ-135/137 Gas', 'Sensor LDR', 'LED 8mm Ultrabright', 'LCD 16x2'],
    asciiDiagram: [
      '  [ LED + SALIVA CHAMBER ] ──▶ [ LDR TURBIDITY ] ──┐',
      '                                                   ├──▶ [ ARDUINO NANO ] ──▶ [ LCD + BUZZER ]',
      '  [ AMMONIA VAPOR ] ─────────▶ [ MQ-135/137 GAS ] ─┘      (5V REGULATED)',
    ],
    pdfUrl:
      '/assets/aistudio/FTR_Fisika_Terapan_dan_Rekayasa_2022_FTR122035__1__317950df.pdf',
  },
  {
    id: 'hemoscan-esp32cam',
    index: '04',
    title: 'HEMOSCAN (ESP32-CAM)',
    year: '2025',
    category: 'ML & BIOMEDICAL IOT (UNBI)',
    role: 'PENELITI · S1 TLM UNBI (231061003)',
    awardEn: 'RESEARCH PRESENTATION (PPT PDF) — UNIVERSITAS BALI INTERNASIONAL',
    awardId: 'PRESENTASI RISET (PPT PDF) — UNIVERSITAS BALI INTERNASIONAL',
    summaryEn:
      'Non-invasive hemoglobin estimation prototype ("HemoScan") combining ESP32-CAM conjunctiva imaging, MLX90614 infrared peripheral temperature, RGB/HSV/GLCM feature extraction, and Random Forest / XGBoost models validated against Hematology Analyzer for early anemia screening in 3T areas.',
    summaryId:
      'Prototipe alat estimasi hemoglobin non-invasif ("HemoScan") berbasis ESP32-CAM (citra konjungtiva) dan sensor suhu MLX90614 dengan ekstraksi fitur RGB/HSV/GLCM serta model Random Forest & XGBoost untuk skrining awal anemia di wilayah 3T (Puskesmas Rendang & Singaraja).',
    impactEn: 'NON-INVASIVE HB SCREENING · R&D VALIDATION VS HEMATOLOGY ANALYZER',
    impactId: 'SKRINING HB NON-INVASIF · VALIDASI R&D TERHADAP HEMATOLOGY ANALYZER',
    stack: ['ESP32-CAM (OV2640)', 'MLX90614 IR', 'Random Forest', 'XGBoost', 'OLED 0.96"'],
    asciiDiagram: [
      '  [ ESP32-CAM CITRA ] ──▶ [ ROI + RGB/HSV/GLCM ] ──┐',
      '                                                   ├──▶ [ RF / XGBOOST ] ──▶ [ OLED 0.96" ]',
      '  [ MLX90614 IR ] ──────▶ [ SUHU PERIFER ] ────────┘      (VALIDASI HEMATOLOGY ANALYZER)',
    ],
    pdfUrl: '/assets/aistudio/PPT-231061003-_PARTA-_PENELITIAN1_5097c74b.pdf',
  },
  {
    id: 'binary-matrix',
    index: '05',
    title: 'BINARY CRT ENGINE',
    year: '2026',
    category: 'CREATIVE WEB ENGINEERING',
    role: 'SOLO ENGINEER',
    summaryEn:
      'Real-time HTML5 Canvas luminance and Sobel edge-detection renderer transforming studio portraits into interactive amber phosphor binary (0/1) and ASCII matrices inside a keyboard-first CRT terminal.',
    summaryId:
      'Mesin renderer luminansi Canvas 2D dan deteksi tepi Sobel real-time yang mengubah foto studio menjadi matriks biner (0/1) dan ASCII fosfor oranye di dalam terminal CRT interaktif.',
    impactEn: '60FPS CANVAS PIPELINE · FLOOD-FILL BACKGROUND ISOLATION · FULL CLI SHELL',
    impactId: 'PIPELINE CANVAS 60FPS · ISOLASI LATAR OTOMATIS · SHELL CLI INTERAKTIF',
    stack: ['React 19', 'TypeScript', 'HTML5 Canvas', 'Sobel Edge Filter', 'Tailwind CSS'],
    asciiDiagram: [
      '  [ STUDIO PHOTO ] ──▶ [ FLOOD-FILL MASK ] ──▶ [ SOBEL EDGE MAP ]',
      '                                                       │',
      '                                                       ▼',
      '                                           [ 01 / ASCII PHOSPHOR ]',
    ],
  },
  {
    id: 'aidiagno-smart-lis',
    index: '06',
    projectType: 'fullstack',
    title: 'AI DIAGNO · SMART LIS',
    year: '2026',
    category: 'FULL-STACK HEALTHCARE · SMART LIS',
    role: 'FULL-STACK & TLM ARCHITECT',
    awardEn: 'CLINICAL DIAGNOSTIC WORKFLOW & QUALITY INTELLIGENCE PLATFORM',
    awardId: 'SISTEM SMART LIS & QUALITY INTELLIGENCE LABORATORIUM KLINIK',
    summaryEn:
      'Clinical Laboratory Information System (Smart LIS) & Quality Intelligence platform automating specimen tracking, analytical quality control evaluation, and diagnostic workflow orchestration with strict data precision.',
    summaryId:
      'Platform Smart LIS & Quality Intelligence laboratorium klinik untuk otomasi alur kerja spesimen, evaluasi kontrol kualitas analitik, serta pelaporan diagnostik terstruktur dengan arsitektur data presisi.',
    impactEn: 'SMART LIS AUTOMATION · QC RULE ENGINE · ROLE-SCOPED CLINICAL ACCESS',
    impactId: 'OTOMASI ALUR LIS · VALIDASI QC ANALITIK · AKSES TERKONTROL BERBASIS PERAN',
    stack: ['Next.js / React', 'TypeScript', 'Backend API Routes', 'Relational DB', 'QC Engine', 'Tailwind CSS'],
    engineeringSpec: {
      backend: 'Modular API layer memisahkan alur registrasi spesimen, validasi hasil analitik, dan modul Quality Intelligence secara terisolasi.',
      database: 'Skema relasional terstruktur untuk pasien, order pemeriksaan, nilai rujukan klinis, histori kontrol mutu (QC), dan audit log.',
      cache: 'Caching data nilai rujukan & grafik QC berulang + memoized state rendering untuk tampilan meja kerja laboratorium yang responsif.',
      logic: 'Mesin aturan validasi batas kritis & Quality Intelligence otomatis menandai deviasi QC sebelum hasil laboratorium dirilis.',
      security: 'Validasi skema ketat di sisi server, pemisahan hak akses analis/validator (RBAC), serta sanitasi penuh payload klinis.',
    },
    asciiDiagram: [
      '  [ LAB CLIENT UI ] ──▶ [ API + RBAC GUARD ] ──▶ [ QC & LIS ENGINE ]',
      '         │                      │                        │',
      '         ▼                      ▼                        ▼',
      '  [ SWR / MEMO CACHE ]   [ INPUT VALIDATOR ]   [ CLINICAL DB + AUDIT ]',
    ],
    liveUrl: 'https://aidiagno.vercel.app/',
  },
  {
    id: 'voltara-ev',
    index: '07',
    projectType: 'fullstack',
    title: 'VOLTARA · EV INTELLIGENCE',
    year: '2026',
    category: 'FULL-STACK MOBILITY · REAL-TIME',
    role: 'FULL-STACK ARCHITECT',
    awardEn: 'REAL-TIME EV CHARGING & MOBILITY INTELLIGENCE PLATFORM',
    awardId: 'PLATFORM INTELIJEN PENGISIAN DAYA KENDARAAN LISTRIK REAL-TIME',
    summaryEn:
      'Real-time EV charging mobility intelligence platform engineered to minimize charging uncertainty, station queue delays, and connector failures through live telemetry scoring and cached station feeds.',
    summaryId:
      'Platform intelijen mobilitas EV real-time untuk menekan ketidakpastian ketersediaan SPKLU, memangkas antrean pengisian, dan mendeteksi potensi kegagalan konektor melalui pemodelan telemetri langsung.',
    impactEn: 'REAL-TIME STATUS ENGINE · LOW-LATENCY CACHE · RESPONSIVE MOBILE UX',
    impactId: 'TELEMETRI STATUS REAL-TIME · CACHE LATENSI RENDAH · UI MOBILE RESPONSIF',
    stack: ['React / Next.js', 'TypeScript', 'Edge API', 'Telemetry DB', 'TTL Response Cache', 'Responsive Grid'],
    engineeringSpec: {
      backend: 'Endpoint agregasi telemetri stasiun pengisian EV yang memproses status konektor, estimasi waktu tunggu, dan skor keandalan.',
      database: 'Penyimpanan terindeks untuk titik lokasi stasiun, tipe konektor, histori uptime, dan log sesi pengisian daya.',
      cache: 'Strategi short-TTL caching & stale-while-revalidate agar status ketersediaan stasiun tetap instan tanpa membebani database.',
      logic: 'Algoritma kalkulasi estimasi antrean & deteksi risiko kegagalan konektor guna merekomendasikan stasiun paling siap pakai.',
      security: 'Pembatasan laju permintaan API (rate limiting), validasi koordinat/parameter kueri, serta proteksi header HTTP aman.',
    },
    asciiDiagram: [
      '  [ EV DRIVER APP ] ──▶ [ EDGE CACHE (TTL) ] ──▶ [ TELEMETRY API ]',
      '         │                                               │',
      '         ▼                                               ▼',
      '  [ QUEUE SCORER ] ◀─────────────────────────── [ STATION STATUS DB ]',
    ],
    liveUrl: 'https://voltra-pi.vercel.app/',
  },
  {
    id: 'almos-tracking',
    index: '08',
    projectType: 'fullstack',
    title: 'ALMOS · GARMENT TRACKER',
    year: '2026',
    category: 'FULL-STACK OPS · TRACKING SYSTEM',
    role: 'FULL-STACK ENGINEER',
    awardEn: 'INTERNAL OPERATIONS & ITEM-LEVEL GARMENT TRACKING SYSTEM',
    awardId: 'SISTEM MANAJEMEN OPERASIONAL & PELACAKAN PAKAIAN INDIVIDUAL',
    summaryEn:
      'Internal operations & item-level garment tracking web platform built for ALMOS Laundry Detailing to track every individual clothing piece deterministically from intake through detailing, QC, and handover.',
    summaryId:
      'Sistem manajemen operasional internal dan pelacakan pakaian per-item untuk ALMOS Laundry Detailing guna memantau status setiap pakaian secara presisi dari penerimaan, detailing, QC, hingga siap diambil.',
    impactEn: 'ITEM-LEVEL STATE MACHINE · SCOPED PUBLIC TRACKING · ZERO LOST ORDERS',
    impactId: 'PELACAKAN PER-ITEM DETERMINISTIK · CEK RESI AMAN · ALUR OPS TERKONTROL',
    stack: ['Full-Stack React', 'TypeScript', 'REST / Server API', 'Relational Tracking DB', 'Auth Middleware'],
    engineeringSpec: {
      backend: 'API transaksi operasional untuk mencatat check-in nota, pembaruan tahap pengerjaan per item, dan pencarian kode tracking.',
      database: 'Relasi satu-ke-banyak antara order pelanggan, tag pakaian individual, stempel waktu (timestamp), dan catatan operator.',
      cache: 'Sinkronisasi antrean kerja aktif di memori klien dengan invalidasi otomatis saat status pakaian diperbarui operator.',
      logic: 'Deterministic state machine (Masuk -> Detailing -> QC -> Selesai) mencegah loncatan status dan kesalahan serah-terima.',
      security: 'Endpoint pelacakan publik hanya mengembalikan progres status (tanpa membocorkan PII pelanggan); mutasi dikunci sesi staf.',
    },
    asciiDiagram: [
      '  [ OPERATOR / COUNTER ] ──▶ [ AUTH + STATE GUARD ] ──▶ [ TRACKING DB ]',
      '                                                              │',
      '  [ CUSTOMER LOOKUP ] ─────▶ [ SCOPED READ API ] ◀────────────┘',
    ],
    liveUrl: 'https://almos-tracking-two.vercel.app/',
  },
  {
    id: 'mk-secondbranded',
    index: '09',
    projectType: 'fullstack',
    title: 'MK SECONDBRANDED',
    year: '2026',
    category: 'FULL-STACK COMMERCE · INVENTORY',
    role: 'FULL-STACK ENGINEER',
    awardEn: 'CURATED PRELOVED SNEAKERS COMMERCE & SKU ARCHITECTURE',
    awardId: 'SISTEM KATALOG & MANAJEMEN STOK SEPATU PRELOVED TERKURASI',
    summaryEn:
      'Curated preloved branded sneakers commerce platform in Mengwi, Bali featuring unique 1-of-1 SKU inventory tracking, transparent condition grading, multi-criteria filtering, and direct consultation routing.',
    summaryId:
      'Platform e-commerce sepatu second branded terkurasi di Mengwi, Bali dengan manajemen SKU tunggal (1-of-1), penilaian kondisi transparan, filter ukuran/merek cepat, dan alur konsultasi transaksi langsung.',
    impactEn: '1-OF-1 SKU STOCK LOCK · FAST FILTER ENGINE · MOBILE-FIRST RESPONSIVE UI',
    impactId: 'KUNCI STOK SKU TUNGGAL · FILTER KATALOG CEPAT · RESPONSIF MOBILE-FIRST',
    stack: ['React / Vite / Next', 'TypeScript', 'Catalog API', 'SKU Inventory DB', 'Image Caching'],
    engineeringSpec: {
      backend: 'Layanan katalog & manajemen stok terstruktur untuk menangani produk unik (1 stok per ukuran/kondisi) secara akurat.',
      database: 'Skema produk SKU menyimpan merek, ukuran EU/US, skor kondisi fisik, status ketersediaan (Ready/Sold), dan galeri foto.',
      cache: 'Caching daftar katalog + lazy-loading aset gambar beresolusi tinggi untuk menjaga kecepatan buka di jaringan seluler.',
      logic: 'Logika filter multi-atribut (ukuran, rentang harga, kondisi) & guard otomatis menonaktifkan item yang sudah terjual.',
      security: 'Sanitasi parameter pencarian/filter katalog, proteksi jalur pembaruan stok admin, dan validasi tautan eksternal aman.',
    },
    asciiDiagram: [
      '  [ BUYER FILTER UI ] ──▶ [ CACHED CATALOG API ] ──▶ [ SKU STOCK DB ]',
      '         │                        │                         │',
      '         ▼                        ▼                         ▼',
      '  [ DIRECT CONSULT ]      [ SOLD-OUT GUARD ]        [ ADMIN STOCK LOCK ]',
    ],
    liveUrl: 'https://mk-secondbranded.vercel.app/',
  },
  {
    id: 'mlb-icon-bali',
    index: '10',
    projectType: 'fullstack',
    title: 'MLB ICON BALI',
    year: '2026',
    category: 'FULL-STACK RETAIL · CATALOG',
    role: 'FULL-STACK ENGINEER',
    awardEn: 'HIGH-CRAFT STREETWEAR RETAIL & VARIANT CATALOG SYSTEM',
    awardId: 'SISTEM KATALOG RETAIL LUXURY STREETWEAR & MANAJEMEN VARIAN',
    summaryEn:
      'Luxury streetwear retail catalog built for MLB Korea at ICON BALI Mall (Sanur, Bali), engineered for responsive multi-category browsing across headwear, apparel, and sneakers with edge asset caching.',
    summaryId:
      'Platform katalog retail luxury streetwear untuk MLB Korea (ICON BALI Mall, Sanur) yang dirancang responsif di semua ukuran layar untuk penjelajahan koleksi headwear, apparel, dan sneakers berkecepatan tinggi.',
    impactEn: 'EDGE ASSET CACHING · VARIANT MATRIX LOGIC · ZERO-CLS RESPONSIVE GRID',
    impactId: 'EDGE CACHING ASET · LOGIKA MATRIKS VARIAN · GRID RESPONSIF ANTI-SHIFT',
    stack: ['React / Next.js', 'TypeScript', 'Catalog Backend', 'Edge CDN Cache', 'Tailwind CSS'],
    engineeringSpec: {
      backend: 'API katalog retail berstruktur kategori & koleksi musiman untuk menyajikan detail varian ukuran, warna, dan harga.',
      database: 'Model data koleksi ternormalisasi memisahkan induk produk, kategori (Cap/Apparel/Shoes), dan matriks varian.',
      cache: 'Distribusi aset via Edge CDN cache + preloading gambar hero sehingga transisi antar kategori berlangsung mulus.',
      logic: 'Resolusi status varian ukuran real-time, pengurutan koleksi, dan pemformatan mata uang yang konsisten di seluruh modul.',
      security: 'Penerapan header keamanan HTTP standar produksi, validasi rute kategori ketat, dan isolasi konfigurasi environment.',
    },
    asciiDiagram: [
      '  [ RETAIL VIEWPORT ] ──▶ [ EDGE CDN CACHE ] ──▶ [ CATALOG ROUTE API ]',
      '         │                                                │',
      '         ▼                                                ▼',
      '  [ VARIANT RESOLVER ] ◀──────────────────────── [ NORMALIZED SKU DB ]',
    ],
    liveUrl: 'https://mlb-pro-olive.vercel.app/',
  },
  {
    id: 'pandora-bali-rafting',
    index: '11',
    projectType: 'fullstack',
    title: 'PANDORA BALI RAFTING',
    year: '2026',
    category: 'FULL-STACK TOURISM · EDGE BOOKING',
    role: 'FULL-STACK & EDGE ARCHITECT',
    awardEn: 'EDGE-DELIVERED AYUNG RIVER ADVENTURE & DIRECT BOOKING ENGINE',
    awardId: 'PLATFORM RESERVASI ARUNG JERAM SUNGAI AYUNG & EDGE CDN CLOUDFLARE',
    summaryEn:
      'Built for Pandora Bali Rafting along the Ayung River (Mambal, Abiansemal) to eliminate third-party OTA booking commissions and scattered tour brochures. Unifies Short Track (6 km, IDR 350K) vs Long Track (12 km, IDR 450K) comparison, certified river guide binding (Pak Wayan & Pak Made), real guest expedition video lightbox, 4.8★ verified rating breakdown (95 reviews), and a stateful WhatsApp reservation engine served on Cloudflare Workers Edge.',
    summaryId:
      'Dikembangkan untuk Pandora Bali Rafting di Sungai Ayung (Mambal, Abiansemal) guna mengatasi tingginya potongan komisi OTA pihak ketiga dan informasi paket wisata yang terpecah. Menyatukan komparasi Short Track (6 km, IDR 350K) vs Long Track (12 km, IDR 450K), pemilihan pemandu bersertifikat (Pak Wayan & Pak Made), lightbox video ekspedisi tamu, distribusi rating 4.8★ (95 ulasan), serta mesin reservasi WhatsApp tervalidasi di Cloudflare Workers Edge.',
    impactEn: 'ZERO OTA COMMISSION · EDGE CDN DELIVERY · GUIDE-PREFILLED WHATSAPP BOOKING',
    impactId: 'BEBAS KOMISI OTA · EDGE CDN CLOUDFLARE · RESERVASI WHATSAPP TERSTRUKTUR',
    stack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Cloudflare Workers', 'Edge Assets CDN', 'WhatsApp Dispatch'],
    engineeringSpec: {
      backend:
        'Arsitektur Edge-first di Cloudflare Workers Assets menyajikan bundle SPA global tanpa cold-start, dipadukan formatter payload reservasi stateless menuju endpoint WhatsApp API (6283172697728) untuk lead terstruktur ke basecamp Mambal.',
      database:
        'Skema domain terstruktur (TrackPackages 6km/12km, RiverGuides Pak Wayan/Pak Made, RatingDistribution 4.8★/95 ulasan, GuestMedia) dimodelkan deterministik untuk hidrasi instan tanpa bottleneck saat diakses wisatawan dari ponsel.',
      cache:
        'Distribusi aset statis via Cloudflare Global Edge CDN dengan content-hash immutable (/assets/index-*.js, CSS, video ekspedisi) serta preconnect font hints menjaga FCP tetap kilat di jaringan seluler area wisata Bali.',
      logic:
        'State machine modal reservasi mengikat paket jalur (Short vs Long) dengan preferensi pemandu otomatis, memvalidasi nama, tanggal, peserta (1–10 tamu), serta nomor WhatsApp (>=8 digit) sebelum menyusun pesan URL-encoded.',
      security:
        'Sanitasi dan enkoding parameter URI ketat (encodeURIComponent) mencegah injeksi tautan reservasi, hardening rel="noopener noreferrer" & no-referrer pada media eksternal, serta zero secret exposure pada client bundle.',
    },
    asciiDiagram: [
      '  [ TOURIST MOBILE ] ──▶ [ CLOUDFLARE EDGE CDN ] ──▶ [ TRACK & GUIDE UI ]',
      '          │                                                    │',
      '          ▼                                                    ▼',
      '  [ MODAL VALIDATOR ] ────────────────────────▶ [ WA.ME DISPATCH API ]',
    ],
    liveUrl: 'https://pandora-bali.manparta0101.workers.dev/',
  },
  {
    id: 'bimbel-ayu-satwikha',
    index: '12',
    projectType: 'fullstack',
    title: 'BIMBEL AYU SATWIKHA · UKOM TLM',
    year: '2026',
    category: 'FULL-STACK EDTECH · UKOM LMS',
    role: 'FULL-STACK & TLM ARCHITECT',
    awardEn: 'UKOM TLM PREPARATORY PLATFORM, DYNAMIC SCHEDULE & ADMIN CMS',
    awardId: 'PLATFORM PERSIAPAN UKOM D3/D4 TLM, PENJADWALAN & ADMIN CMS',
    summaryEn:
      'Full-stack EdTech platform for D3/D4 Medical Laboratory Technology (ATLM) national competency exam (UKOM) preparation. Features modular e-book/video catalog, 45/52-session dynamic timetable with two-stage subject filtering, real-time tuition cost estimator, student registration persistence API (/api/registrations) with WhatsApp fallback, and a token-authenticated admin CRUD portal.',
    summaryId:
      'Platform full-stack persiapan Uji Kompetensi (UKOM) D3/D4 Teknologi Laboratorium Medis (ATLM) bersama Kak Ayu Satwikha. Dilengkapi katalog modul e-book & video pembahasan, matriks jadwal 45/52 sesi dengan filter berjenjang, kalkulator estimasi biaya D3 vs D4, API pendaftaran siswa (/api/registrations) dengan fallback WhatsApp, serta panel admin CRUD terautentikasi.',
    impactEn: 'FULL CRUD ADMIN API · TWO-STAGE SCHEDULE FILTER · DYNAMIC D3/D4 COST ENGINE',
    impactId: 'API CRUD ADMIN PENUH · FILTER JADWAL 2 TAHAP · KALKULATOR BIAYA D3/D4',
    stack: ['React 19', 'TypeScript', 'REST API', 'Auth Token', 'Tailwind CSS', 'WhatsApp Fallback'],
    engineeringSpec: {
      backend:
        'Modular REST API (/api/bootstrap, /api/auth/login, /api/registrations, /api/modules, /api/schedule, /api/pricing, /api/testimonials) mendukung operasi CRUD penuh dan bootstrap halaman secara serentak.',
      database:
        'Struktur data ternormalisasi memisahkan entitas Modul (kategori ebook/video/bundling), Matriks Jadwal Sesi (#01–52 dengan tag jenjang D3/D4), Paket Biaya (d3Sessions/d4Sessions), dan Log Pendaftaran.',
      cache:
        'Payload bootstrap teragregasi (/api/bootstrap) mengurangi round-trip API saat inisialisasi, dikombinasikan lazy rendering batas 10 baris jadwal awal agar DOM mobile tetap ringan.',
      logic:
        'Algoritma filter 2-tahap (tab jenjang D3/D4 + chip bidang ilmu) + progressive pagination (slice 10 vs semua 52 sesi), kalkulasi biaya dinamis (tarif x sesi), serta dual-dispatch POST API ke WhatsApp fallback.',
      security:
        'Autentikasi Bearer token panel admin (/api/auth/setup & /api/auth/login), validasi panjang nama (>=2 karakter), normalisasi digit WhatsApp via regex (>=9 digit), dan rel="noopener noreferrer".',
    },
    asciiDiagram: [
      '  [ STUDENT UI ] ─▶ [ 2-STAGE FILTER & COST ENGINE ] ─▶ [ /API/REGISTRATIONS ]',
      '        │                                                        │',
      '        ▼                                                        ▼',
      '  [ ADMIN CRUD ] ──▶ [ BEARER AUTH GUARD ] ─────────▶ [ MODULES & SCHEDULE DB ]',
    ],
    liveUrl: 'https://bimbelayusatwikha.vercel.app/',
  },
  {
    id: 'bali-fine-dental',
    index: '13',
    projectType: 'fullstack',
    title: 'BALI FINE DENTAL',
    year: '2026',
    category: 'FULL-STACK HEALTHCARE · BOOKING',
    role: 'FULL-STACK & UI/UX ARCHITECT',
    awardEn: 'SPECIALIST DENTAL CLINIC PLATFORM & CONTEXTUAL APPOINTMENT ENGINE',
    awardId: 'SISTEM KLINIK GIGI SPESIALIS, DIREKTORI DOKTER & RESERVASI KONTEKSTUAL',
    summaryEn:
      'Digital clinic & specialist booking platform for Bali Fine Dental (Denpasar Barat), uniting 8 specialized dental treatments, a 10-doctor specialist/general roster (Sp.Ort, Sp.Pros, Sp.KG, Sp.RKG, Implantology), Digman EMR portal integration, Maps quota fault interception, and a cross-entity contextual booking engine dispatching structured appointments via WhatsApp.',
    summaryId:
      'Platform digital klinik gigi spesialis dan estetika Bali Fine Dental (Denpasar Barat) yang memadukan taksonomi 8 layanan medis, direktori 10 dokter umum & spesialis (Sp.Ort, Sp.Pros, Sp.KG, Sp.RKG), jembatan EMR Digman, interceptor gangguan kuota Maps, serta mesin reservasi kontekstual terstruktur ke WhatsApp resepsionis.',
    impactEn: 'CONTEXTUAL DOCTOR PRE-BINDING · DETERMINISTIC SLOT DISPATCH · FAULT-SAFE MAPS',
    impactId: 'PRE-BINDING DOKTER OTOMATIS · DISPATCH JADWAL DETERMINISTIK · ANTI-CRASH MAPS',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Digman EMR Bridge', 'Google Maps Guard', 'WhatsApp API'],
    engineeringSpec: {
      backend:
        'Arsitektur layanan klinik terhubung ke portal rekam medis Digman (balifinedental.digman.co.id) dan endpoint dispatch reservasi WhatsApp klinik (6285100936161) tanpa jeda server lambat.',
      database:
        'Struktur data relasional klien memetakan Treatments (id, category, duration, recommendedSpecialist) terhadap Doctors Roster (id, specialtyGroup, scheduleSummary) dan Patient Outcomes.',
      cache:
        'Aset foto dokter & ikon visual ter-cache statis di Edge CDN dengan tata letak font tabular (font-mono-tabular) guna menjaga stabilitas tata letak (zero-CLS) di seluruh ukuran viewport.',
      logic:
        'Algoritma cross-entity pre-binding mengikat layanan & rekomendasi spesialis langsung ke state modal; pembangun pesan deterministik menyusun slot WITA, validasi nomor >=9 digit, dan salin clipboard instan.',
      security:
        'Zero-PII persistence di sisi browser (data pasien hanya disusun saat submit tanpa tersimpan di URL/localStorage), sanitasi encodeURIComponent, serta interceptor global gm_authFailure.',
    },
    asciiDiagram: [
      '  [ TREATMENT / DOCTOR ] ──▶ [ CONTEXTUAL PRE-BINDER ] ──▶ [ SLOT VALIDATOR ]',
      '           │                                                       │',
      '           ▼                                                       ▼',
      '  [ MAPS FAULT GUARD ]                                 [ WA CLINIC / DIGMAN ]',
    ],
    liveUrl: 'https://balifinedental.vercel.app/',
  },
  {
    id: 'ukom-cbt-ayu-satwikha',
    index: '14',
    projectType: 'fullstack',
    title: 'UKOM CBT · REAL-TIME & LYNK.ID',
    year: '2026',
    category: 'FULL-STACK EDTECH · REAL-TIME CBT',
    role: 'FULL-STACK & PAYMENT ARCHITECT',
    awardEn: 'REAL-TIME 180-QUESTION CBT ENGINE & AUTOMATED LYNK.ID PAYMENT SYNC',
    awardId: 'MESIN CBT 180 SOAL REAL-TIME & AUTOMATION PEMBAYARAN LYNK.ID',
    summaryEn:
      'Production Computer-Based Test (CBT) simulator for Medical Laboratory Technology (TLM) national competency exams (180 questions, 180 minutes, 60% passing threshold, zero penalty, D4-AIPTLMI blueprint). Combines Excel (.xlsx) bulk question import with magic-byte validation, real-time state/socket synchronization via Firestore onSnapshot + BroadcastChannel, single-device session locking, and an automated Lynk.id payment webhook pipeline that verifies orders and unlocks paid exam packages instantly.',
    summaryId:
      'Platform simulasi Computer-Based Test (CBT) UKOM Teknologi Laboratorium Medik berstandar nasional (180 soal, 180 menit, ambang batas 60%, tanpa nilai minus, blueprint D4-AIPTLMI). Menggabungkan import bank soal Excel (.xlsx) tervalidasi, sinkronisasi real-time socket via Firestore onSnapshot & BroadcastChannel, penguncian sesi perangkat, serta automation pembayaran Lynk.id berbasis webhook yang langsung memverifikasi order dan membuka akses paket secara otomatis.',
    impactEn: 'AUTO LYNK.ID WEBHOOK UNLOCK · REAL-TIME SOCKET SYNC · .XLSX BULK IMPORTER',
    impactId: 'AUTO UNLOCK WEBHOOK LYNK.ID · SINKRON REAL-TIME · IMPORT SOAL .XLSX',
    stack: ['React', 'TypeScript', 'Firestore onSnapshot', 'BroadcastChannel', 'Lynk.id Webhook', 'XLSX Parser'],
    engineeringSpec: {
      backend:
        'Pipeline event-driven memproses webhook pembayaran Lynk.id secara otomatis: memverifikasi transaksi masuk, mencatat webhookEvents & auditLogs, lalu mengaktifkan entitlement paket (isPaid) peserta tanpa konfirmasi manual.',
      database:
        'Koleksi Firestore terstruktur memisahkan packages (harga & tautan Lynk.id), orders, webhookEvents, auditLogs, serta bank soal & riwayat attempts peserta dengan ID ternormalisasi.',
      cache:
        'Sinkronisasi real-time push (onSnapshot) dipadukan BroadcastChannel lintas-tab dan persistensi IndexedDB/localStorage agar progres 180 soal dan timer tetap utuh meski jaringan sempat terputus.',
      logic:
        'Parser .xlsx memeriksa signature zip magic-bytes (PK [80,75]) dan menolak format .xls lama; mesin ujian mengelola timer 180 menit, skor tanpa nilai minus, pembahasan soal, dan deteksi sesi perangkat ganda.',
      security:
        'Pembatasan email admin terotorisasi, validasi ketat URL checkout Lynk.id (wajib https://), kunci sesi perangkat unik (ukom_device_session_id_v1), dan pencatatan jejak audit pada setiap perubahan status order.',
    },
    asciiDiagram: [
      '  [ LYNK.ID PAY ] ─▶ [ WEBHOOK EVENT ] ─▶ [ ORDERS + AUDIT DB ]',
      '                                                   │ (onSnapshot)',
      '                                                   ▼',
      '  [ CBT 180-Q UI ] ◀── [ BROADCAST + SOCKET SYNC ] ─▶ [ INDEXEDDB CACHE ]',
    ],
    liveUrl: 'https://ukomcbtayusatwikha.vercel.app/',
  },
  {
    id: 'bimbel-ayu-satwikha-id',
    index: '15',
    projectType: 'fullstack',
    title: 'BIMBEL AYU SATWIKHA .ID',
    year: '2026',
    category: 'FULL-STACK EDTECH · CMS & CACHE',
    role: 'FULL-STACK & BACKEND ARCHITECT',
    awardEn: 'PRODUCTION EDTECH PORTAL, CACHED ADMIN CMS & SUPABASE BACKEND',
    awardId: 'LANDING PAGE PRODUKSI, DASHBOARD ADMIN TER-CACHE & BACKEND SUPABASE',
    summaryEn:
      'Official production domain for Bimbel Ayu Satwikha (bimbelayusatwikha.id), engineered as a high-converting SEO landing page backed by a Supabase-ready Node API and cached admin CMS. Features canonical OpenGraph/Twitter metadata, Schema.org EducationalOrganization JSON-LD, aggregated /api/bootstrap caching, modular CRUD for batches, modules, pricing, testimonials, roadshow requests, registrations, and an automated Python background-removal media studio.',
    summaryId:
      'Portal produksi resmi bimbelayusatwikha.id yang dirancang sebagai landing page konversi tinggi berstandar SEO dengan dashboard admin ter-cache dan backend siap skala berbasis Supabase. Mengusung Schema.org EducationalOrganization JSON-LD, agregasi endpoint /api/bootstrap hemat latensi, manajemen CRUD penuh (batch, modul, biaya, testimoni, roadshow, pendaftar), serta utilitas hapus latar belakang foto otomatis berbasis Python.',
    impactEn: 'SCHEMA.ORG SEO + JSON-LD · /API/BOOTSTRAP CACHE · SUPABASE + PYTHON STUDIO',
    impactId: 'SEO JSON-LD PRODUKSI · CACHE /API/BOOTSTRAP · BACKEND SUPABASE + PYTHON',
    stack: ['React', 'TypeScript', 'Supabase / API', 'Bootstrap Cache', 'Schema.org SEO', 'Python Media API'],
    engineeringSpec: {
      backend:
        'API REST modular (/api/bootstrap, /api/batches, /api/modules, /api/pricing, /api/testimonials, /api/registrations, /api/subscribers, /api/roadshow) dengan dual storage mode (Supabase DB & local-file fallback).',
      database:
        'Skema relasional mengelola entitas Batches, Modules, Pricing Packages, Testimonials, Roadshow Leads, Subscribers, Registrations, serta konfigurasi Site Media yang tersinkronisasi langsung dengan admin dashboard.',
      cache:
        'Strategi agregasi payload tunggal (/api/bootstrap) memangkas waterfall request awal, dipadukan Promise.all paralel pada panel admin, preconnect Google Fonts, serta aset ber-hash immutable di Edge CDN.',
      logic:
        'Deteksi status kesiapan DB real-time (/api/auth/status: configured, claimed, dbReady, storageMode), pipeline hapus background gambar (/api/site-media/remove-bg) dengan toleransi adaptif, dan validasi form pendaftar.',
      security:
        'Alur klaim admin pertama kali (/api/auth/setup & /api/auth/login) berbasis Bearer token terisolasi, pengecekan role key server-side, sanitasi tautan eksternal, dan proteksi endpoint mutasi admin.',
    },
    asciiDiagram: [
      '  [ SEO LANDING .ID ] ──▶ [ /API/BOOTSTRAP CACHE ] ──▶ [ SUPABASE / DB ]',
      '           │                                                   ▲',
      '           ▼                                                   │',
      '  [ ADMIN CMS (BEARER) ] ──▶ [ PARALLEL CRUD + PYTHON BG ] ────┘',
    ],
    liveUrl: 'https://www.bimbelayusatwikha.id/',
  },
  {
    id: 'bali-event-hub',
    index: '16',
    projectType: 'fullstack',
    title: 'BALI EVENT HUB',
    year: '2026',
    category: 'FULL-STACK ECOSYSTEM · MULTI-ROLE',
    role: 'LEAD PLATFORM ARCHITECT',
    awardEn: 'ISLAND-WIDE EVENT ECOSYSTEM ACROSS ALL 9 BALI REGENCIES',
    awardId: 'PUSAT EVENT TERBESAR BALI · INTEGRASI 9 KABUPATEN/KOTA & MULTI-ROLE',
    summaryEn:
      'Built to become Bali’s central digital backbone for events—connecting Denpasar, Badung, Gianyar, Tabanan, Klungkung, Bangli, Karangasem, Buleleng, and Jembrana into one unified discovery and management hub. Delivers three scalable role-based dashboards (Public/User, Organizer, and Super Admin) with live registration, favorites, interactive event calendar, CSV analytics exports, content moderation, sponsor/banner CMS, and platform-wide role-targeted broadcast notifications. Optimized for commercial demos and production rollout.',
    summaryId:
      'Dirancang sebagai landasan ekosistem event terbesar di Bali yang menyatukan 9 kabupaten/kota (Denpasar, Badung, Gianyar, Tabanan, Klungkung, Bangli, Karangasem, Buleleng, Jembrana) dalam satu platform terintegrasi. Menghadirkan arsitektur scalable tiga peran (User Dashboard, Organizer Dashboard, dan Admin Command Center) dengan kalender interaktif, registrasi/favorit, ekspor laporan CSV, manajemen sponsor/banner, moderasi acara, dan siaran notifikasi bertarget—siap uji coba demo hingga skala produksi.',
    impactEn: '9 BALI REGENCIES · 3-ROLE SCALABLE DASHBOARDS · CSV & BROADCAST ENGINE',
    impactId: 'INTEGRASI 9 KABUPATEN BALI · 3 DASHBOARD SCALABLE · LAPORAN CSV & SIARAN',
    stack: ['React', 'TypeScript', 'Multi-Role REST API', 'RBAC Auth', 'CSV Export Engine', 'Broadcast System'],
    engineeringSpec: {
      backend:
        'Arsitektur API terisolasi per domain (/api/events, /api/calendar, /api/homepage, /api/user/*, /api/admin/*) mendukung manajemen kategori, subkategori, lokasi 9 kabupaten, organizer, artikel, sponsor, dan banner.',
      database:
        'Model relasional multi-entitas memetakan Events, Categories/Subcategories, Locations (9 kabupaten/kota), Users, Organizers, Registrations, Favorites, Banners, Articles, Sponsors, Reports, dan Audit Logs.',
      cache:
        'Endpoint agregat /api/homepage & paralelisasi fetch Promise.all (12 resource admin) menjaga dashboard tetap responsif saat menampung katalog event masif di seluruh wilayah Bali.',
      logic:
        'Pipeline alur publikasi organizer ke kurasi admin, pencarian/filter lintas kabupaten & tanggal kalender, ekspor laporan Blob CSV dinamis (/api/admin/reports/csv), dan siaran notifikasi per target_role.',
      security:
        'RBAC ketat memisahkan rute publik, pengguna (/api/auth/login, register), organizer, dan super admin (/api/auth/admin-login, claim-admin), header X-Requested-With, credentials cookie aman, serta audit log penuh.',
    },
    asciiDiagram: [
      '  [ 9-REGENCY PUBLIC ] ─▶ [ /API/HOMEPAGE + CALENDAR ] ─┐',
      '  [ USER DASHBOARD ] ───▶ [ FAVORITES & REGISTRATIONS ] ─▶ [ RBAC API CORE ]',
      '  [ ORG & ADMIN HUB ] ──▶ [ MODERATION / CSV / BROADCAST ] ──▶ [ AUDIT DB ]',
    ],
    liveUrl: 'https://eventbalihub.vercel.app/',
  },
  {
    id: 'hikers-bali',
    index: '17',
    projectType: 'fullstack',
    title: 'HIKERS · SOCIAL & LIVE TRACKING',
    year: '2026',
    category: 'FULL-STACK SOCIAL · REAL-TIME GPS',
    role: 'REAL-TIME SYSTEMS ARCHITECT',
    awardEn: 'BALI SOCIAL HIKING, GROUP/DM CHAT & LIVE GPS MAPBOX PLATFORM',
    awardId: 'KOMUNITAS PENDAKIAN BALI, CHAT GRUP/DM & LIVE GPS TRACKING SCALABLE',
    summaryEn:
      'A real-time social hiking platform connecting adventurers across Mount Agung (3,031 m), Mount Batur, Mount Abang, Mount Batukaru, and Mount Lesung. Features partner discovery, trailhead meeting-point logistics (e.g., Rendang, Karangasem), Group Chat & Direct Messaging (DM), live GPS session sharing over Mapbox GL GeoJSON clusters, and a resilient WebSocket room engine with auto-reconnect. Architected for scale with a documented Rust backend migration blueprint built directly into the platform.',
    summaryId:
      'Platform sosial pendakian real-time yang mempertemukan pendaki menuju Gunung Agung (3.031 mdpl), Batur, Abang, Batukaru, dan Lesung. Menghadirkan pencarian teman mendaki, koordinasi titik kumpul basecamp (contoh: Rendang, Karangasem), Grup Chat & Personal DM, berbagi lokasi GPS langsung di peta interaktif Mapbox GL, serta engine WebSocket auto-reconnect yang dirancang scalable lengkap dengan cetak biru migrasi backend Rust (/api/architecture/rust-migration).',
    impactEn: 'GROUP/DM WEBSOCKET CHAT · LIVE MAPBOX GPS · RUST MIGRATION BLUEPRINT',
    impactId: 'CHAT GRUP & DM REAL-TIME · LIVE GPS MAPBOX · ROADMAP BACKEND RUST',
    stack: ['React', 'TypeScript', 'WebSocket /ws', 'Mapbox GL', 'Firestore onSnapshot', 'Rust Architecture'],
    engineeringSpec: {
      backend:
        'Arsitektur hybrid memadukan native WebSocket server (/ws) berbasis room (room:join), real-time Firestore listeners (conversations & liveSessions), serta endpoint spesifikasi migrasi Rust untuk skalabilitas konkurensi tinggi.',
      database:
        'Struktur subkoleksi conversations/{roomId}/messages (terurut & dibatasi limit 100), keanggotaan members, sesi pelacakan liveSessions, dan metadata rute gunung Bali (elevasi, jarak, titik kumpul, kesulitan).',
      cache:
        'Sinkronisasi offline-resilient via IndexedDB, BroadcastChannel, dan GeoJSON clustering Mapbox GL menjaga performa rendering peta dan riwayat percakapan tetap mulus di sinyal pegunungan.',
      logic:
        'WebSocket client manager mengelola pendingRooms queue & exponential backoff auto-reconnect (2.5s * 2^n); pembaruan lastMessageAt atomik menjaga urutan daftar grup chat dan DM tetap real-time.',
      security:
        'Validasi & pemotongan panjang payload pesan (max 1500 char, displayName max 80 char), otorisasi keanggotaan ruang percakapan, serta penanganan error terstruktur (handleFirestoreError) per operasi CRUD.',
    },
    asciiDiagram: [
      '  [ HIKER MOBILE ] ──▶ [ WS /WS ROOMS + RECONNECT ] ──▶ [ GROUP / DM CHAT ]',
      '          │                                                    │',
      '          ▼                                                    ▼',
      '  [ MAPBOX LIVE GPS ] ◀── [ FIRESTORE SNAPSHOT ] ──▶ [ RUST SCALE TARGET ]',
    ],
    liveUrl: 'https://hikers-navy.vercel.app/',
  },
  {
    id: 'parta-medical-robotics',
    index: '18',
    projectType: 'fullstack',
    title: 'PARTA · MEDICAL ROBOTICS & AI',
    year: '2026',
    category: 'WEB PLATFORM · MEDTECH SHOWCASE',
    role: 'LEAD DESIGN & FRONTEND ENGINEER',
    awardEn: 'PRECISION SURGICAL ROBOTICS, NEURAL DIAGNOSTICS & BIONICS PLATFORM',
    awardId: 'PLATFORM ROBOTIKA BEDAH, AI DIAGNOSTIK & BIONIK MEDIS MASA DEPAN',
    summaryEn:
      'High-craft corporate & product architecture showcase for Parta Medical Robotics (Jakarta & Bandung), presenting four flagship biomedical systems: Parta Bedah (7-DOF manipulator, 12 µm precision, 1.4 ms latency), Parta Diagnosa (AI volumetric MRI/CT/PACS mapping, 98.7% sensitivity, 0.8s reconstruction), Parta Mikro (2.4 mm autonomous endoscopy, 1,200 Hz loop), and Parta Bionik (adaptive cardio-bionic prosthetics) with interactive system switching, scroll-linked motion, and hospital demo scheduling.',
    summaryId:
      'Platform showcase korporat & arsitektur produk presisi tinggi untuk Parta Medical Robotics yang menampilkan empat divisi sistem biomedis unggulan: Parta Bedah (7-DOF, presisi 12 µm, latensi 1.4 ms), Parta Diagnosa (pemetaan AI MRI/CT/PACS, sensitivitas 98.7%, rekonstruksi 0.8 dtk), Parta Mikro (endoskopi otonom 2.4 mm, koreksi 1.200 Hz), dan Parta Bionik (organ & prostetik adaptif) lengkap dengan switcher interaktif, animasi berbasis scroll, serta modal penjadwalan demo rumah sakit.',
    impactEn: '4 MEDTECH DIVISIONS · MOTION + RAF SCROLL ENGINE · ZERO-CLS EDGE DELIVERY',
    impactId: '4 DIVISI MEDTECH · ANIMASI SCROLL RAF · PERFORMA EDGE ANTI-SHIFT',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Motion', 'IntersectionObserver', 'Vercel Edge CDN'],
    engineeringSpec: {
      backend:
        'Arsitektur SPA statis Edge-delivered di Vercel dengan alur pemrosesan permintaan demo institusi rumah sakit (nama, email institusi, fokus divisi sistem, dan catatan klinis) siap dihubungkan ke webhook CRM.',
      database:
        'Skema katalog produk terstruktur (divisions: id, index, category, metrics[], capabilities[], imageAlt) memisahkan spesifikasi teknis Parta Bedah, Diagnosa, Mikro, dan Bionik agar mudah diperluas ke CMS.',
      cache:
        'Distribusi aset gambar 3D krom & bundle JS/CSS melalui Vercel Edge CDN ber-hash immutable serta preconnect font (Outfit, Plus Jakarta Sans, IBM Plex Mono) untuk waktu muat cepat dan zero-CLS.',
      logic:
        'Navigasi scroll-reactive berbasis requestAnimationFrame & IntersectionObserver, state switcher 4 divisi biomedis dengan metrik dinamis, serta modal demo kontekstual yang mengikat fokus divisi otomatis.',
      security:
        'Header SEO/OpenGraph tervalidasi, atribut aksesibilitas aria/htmlFor lengkap pada form demo, validasi input email institusi di sisi klien, dan zero secret exposure pada client bundle.',
    },
    asciiDiagram: [
      '  [ CLINICAL VISITOR ] ─▶ [ VERCEL EDGE CDN ] ─▶ [ 4-DIVISION SWITCHER ]',
      '           │                                               │',
      '           ▼                                               ▼',
      '  [ RAF + MOTION ENGINE ]                       [ HOSPITAL DEMO MODAL ]',
    ],
    liveUrl: 'https://partarobot-sigma.vercel.app/',
  },
];

export const PRESS_NEWS: PressItem[] = [
  {
    id: 'tempo-yic-malaysia',
    source: 'TEMPO.CO',
    date: 'NOVEMBER 2023',
    badge: 'MEDIA NASIONAL',
    titleEn: 'Story of Balinese Students Creating Early Cattle Disease Detector & Winning in Malaysia',
    titleId: 'Cerita Pelajar dari Bali Buat Alat Pendeteksi Dini Penyakit Sapi Raih Juara di Malaysia',
    summaryEn:
      'Feature story covering I Nyoman Parta Yasa and Ni Wayan Sriyanti from SMA Negeri Bali Mandara developing rapid cattle disease detection hardware and winning Gold at YIC Malaysia.',
    summaryId:
      'Liputan kisah perjuangan dan inovasi I Nyoman Parta Yasa bersama Ni Wayan Sriyanti (SMA Negeri Bali Mandara) merancang alat deteksi dini penyakit sapi hingga meraih juara di Malaysia.',
    url: 'https://www.tempo.co/politik/cerita-pelajar-dari-bali-buat-alat-pendeteksi-dini-penyakit-sapi-raih-juara-di-malaysia-109996',
  },
  {
    id: 'share-google-yic',
    source: 'LIPUTAN PRESTASI',
    date: 'NOVEMBER 2023',
    badge: 'KABAR INTERNASIONAL',
    titleEn: 'International Achievement Feature — Young Inventors Challenge (YIC) Malaysia',
    titleId: 'Publikasi Prestasi Internasional — Young Inventors Challenge (YIC) Malaysia',
    summaryEn:
      'Direct press reference documenting the international Young Inventors Challenge (1–5 November 2023, Malaysia) Gold Medal victory.',
    summaryId:
      'Tautan publikasi liputan prestasi medali emas tingkat internasional pada ajang Young Inventors Challenge (1–5 November 2023) di Malaysia.',
    url: 'https://share.google/WMO32rr40JJELuMRO',
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'aladin-rabies-video-demo',
    mediaType: 'video',
    titleEn: 'VIDEO PROTOTYPE REEL — ALADIN RABIES & FIELD TESTING',
    titleId: 'VIDEO DOKUMENTASI RISET — UJI PROTOTIPE ALADIN RABIES',
    captionEn:
      'Hardware demonstration video showing the portable Arduino Nano prototype, LCD readout, sensor assembly, and cattle livestock field trial documentation.',
    captionId:
      'Video dokumentasi demonstrasi perangkat keras portabel, pembacaan layar LCD, perakitan sensor, dan proses uji lapangan riset.',
    date: 'ARSIP VIDEO RISET',
    imageUrl: '/assets/aistudio/IMG_1944_cover.jpg',
    videoUrl: '/assets/aistudio/IMG_1944_6b470ebe.mp4',
  },
  {
    id: 'fullstack-uiux-mk-secondbranded',
    mediaType: 'video',
    titleEn: 'UI/UX & FULL-STACK DEMO — MK SECONDBRANDED SNEAKERS',
    titleId: 'VIDEO UI/UX & FULL-STACK — MK SECONDBRANDED SNEAKERS',
    captionEn:
      'Full-stack e-commerce UI/UX showcase for MK Secondbranded (Mengwi, Bali): dark hero, liquid-glass archive folders, condition transparency, Google Maps store locator, and multi-criteria sneaker filtering.',
    captionId:
      'Video demo desain UI/UX & arsitektur full-stack MK Secondbranded (Mengwi, Bali): hero dark elegan, folder arsip liquid-glass, preview koleksi interaktif, peta lokasi Google Maps, dan filter multi-kriteria.',
    date: 'VIDEO UI/UX · FULL-STACK',
    imageUrl: '/assets/aistudio/Screen_Recording_2026-11-30_164252_594604f8_cover.jpg',
    videoUrl: '/assets/aistudio/Screen_Recording_2026-11-30_164252_594604f8.mp4',
  },
  {
    id: 'fullstack-uiux-mambal-medical',
    mediaType: 'video',
    titleEn: 'UI/UX & FULL-STACK DEMO — MAMBAL MEDICAL CARE CLINIC',
    titleId: 'VIDEO UI/UX & FULL-STACK — KLINIK MAMBAL MEDICAL CARE',
    captionEn:
      'Healthcare web application & 24-hour clinic UI/UX showcase: medical services catalog, privacy-first appointment booking form, clinic reels gallery, doctor schedule, and health education CMS.',
    captionId:
      'Video demo desain UI/UX & sistem full-stack klinik 24 jam Mambal Medical Care (Ubud, Bali): katalog layanan medis, formulir janji temu berprivasi tinggi, galeri reels klinik, jadwal dokter, dan CMS artikel.',
    date: 'VIDEO UI/UX · HEALTHCARE WEB',
    imageUrl: '/assets/aistudio/Screen_Recording_2026-11-30_173451_baecb642_cover.jpg',
    videoUrl: '/assets/aistudio/Screen_Recording_2026-11-30_173451_baecb642.mp4',
  },
  {
    id: 'fullstack-uiux-la-varuna',
    mediaType: 'video',
    titleEn: 'UI/UX & FULL-STACK DEMO — LA VARUNA KINTAMANI RESORT',
    titleId: 'VIDEO UI/UX & FULL-STACK — VILA LA VARUNA KINTAMANI',
    captionEn:
      'Hospitality & volcanic hot spring UI/UX showcase: instant EN/ID & IDR/USD switching, villa/hot-spring search bar, glassmorphism rate folders, TikTok guest gallery, and dynamic WhatsApp booking estimator.',
    captionId:
      'Video demo desain UI/UX & sistem reservasi full-stack La Varuna Kintamani: switcher bahasa EN/ID & kurs IDR/USD, pencarian vila/air panas, folder harga glassmorphism, dan estimator booking WhatsApp dinamis.',
    date: 'VIDEO UI/UX · HOSPITALITY WEB',
    imageUrl: '/assets/aistudio/Screen_Recording_2026-12-01_090241_7c15d1a8_cover.jpg',
    videoUrl: '/assets/aistudio/Screen_Recording_2026-12-01_090241_7c15d1a8.mp4',
  },
  {
    id: 'fullstack-uiux-warung-dcarik',
    mediaType: 'video',
    titleEn: "UI/UX & FULL-STACK DEMO — WARUNG D'CARIK SOEPER & ADMIN CMS",
    titleId: "VIDEO UI/UX & FULL-STACK — WARUNG D'CARIK SOEPER & CMS ADMIN",
    captionEn:
      "Balinese culinary F&B platform & CMS UI/UX showcase: 14 interactive glass category folders, Best Seller curation, live menu search/filtering, and Firebase Email & Google Admin authentication portal.",
    captionId:
      "Video demo desain UI/UX & aplikasi web kuliner Bali Warung D'carik Soeper (Sanur): 14 folder kategori menu interaktif, kurasi Best Seller, pencarian sajian cepat, serta portal login Admin Firebase Email & Google.",
    date: 'VIDEO UI/UX · F&B & CMS',
    imageUrl: '/assets/aistudio/Screen_Recording_2026-12-01_092849_173a83c3_cover.jpg',
    videoUrl: '/assets/aistudio/Screen_Recording_2026-12-01_092849_173a83c3.mp4',
  },
  {
    id: 'fullstack-uiux-dera-hills',
    mediaType: 'video',
    titleEn: "UI/UX & FULL-STACK DEMO — DE'RA HILLS CAMP KINTAMANI",
    titleId: "VIDEO UI/UX & FULL-STACK — DE'RA HILLS CAMP KINTAMANI",
    captionEn:
      "Luxury highland glamping & sanctuary web platform for De'Ra Hills Camp Kintamani: purple glassmorphism UI, live Supabase suite inventory & direct reservation engine, interactive gallery folders, TikTok guest stories, and Google Maps contact portal.",
    captionId:
      "Video demo desain UI/UX & web full-stack De'Ra Hills Camp Kintamani: antarmuka glassmorphism ungu elegan, sinkronisasi stok kamar Supabase & reservasi langsung, folder galeri interaktif, integrasi ulasan TikTok, serta peta lokasi Google Maps.",
    date: 'VIDEO UI/UX · GLAMPING WEB',
    imageUrl: '/assets/aistudio/Screen_Recording_2026-11-30_163342_16453a48_cover.jpg',
    videoUrl: '/assets/aistudio/Screen_Recording_2026-11-30_163342_16453a48.mp4',
  },
  {
    id: 'puspresnas-yic-2023',
    mediaType: 'image',
    titleEn: 'PUSPRESNAS OFFICIAL — GOLD MEDAL YIC MALAYSIA 2023',
    titleId: 'INFOGRAFIS PUSPRESNAS — MEDALI EMAS YIC MALAYSIA 2023',
    captionEn:
      'Official Pusat Prestasi Nasional (PrestaShare) announcement listing I Nyoman Parta Yasa & Ni Wayan Sriyanti (SMA Negeri Bali Mandara) as Gold Medalists at Young Inventors Challenge, 1–5 Nov 2023 in Malaysia.',
    captionId:
      'Pengumuman resmi Pusat Prestasi Nasional (PrestaShare Kemendikbudristek) atas raihan Medali Emas oleh I Nyoman Parta Yasa & Ni Wayan Sriyanti di Young Inventors Challenge (1–5 November 2023), Malaysia.',
    date: '1–5 NOV 2023',
    imageUrl: '/assets/aistudio/image_539af78e.png',
  },
  {
    id: 'puspresnas-patik-poster',
    mediaType: 'image',
    titleEn: 'PUSPRESNAS POSTER — PATIK TEAM GOLD MEDAL YIC 2023',
    titleId: 'INFOGRAFIS PUSPRESNAS — SELAMAT TIM PATIK (GOLD MEDAL YIC 2023)',
    captionEn:
      'Official Puspresnas (PrestaShare) congratulatory infographic honoring PATIK Team (I Nyoman Parta Yasa & Ni Wayan Sriyanti, SMA Negeri Bali Mandara) for winning 2nd Runner Up & Gold Medal Award at Young Inventors Challenge with "PrediC".',
    captionId:
      'Infografis resmi Pusat Prestasi Nasional (PrestaShare) ucapan selamat atas raihan 2nd Runner Up & Gold Medal Award Young Inventors Challenge oleh Tim PATIK (I Nyoman Parta Yasa & Ni Wayan Sriyanti, SMA Negeri Bali Mandara) lewat karya "PrediC".',
    date: 'NOV 2023 · YIC MALAYSIA',
    imageUrl: '/assets/aistudio/image_e0763458.png',
  },
  {
    id: 'puspresnas-yic-dokumentasi',
    mediaType: 'image',
    titleEn: 'PUSPRESNAS DOCUMENTATION — YIC JUDGING & COACHING',
    titleId: 'INFOGRAFIS DOKUMENTASI PUSPRESNAS — PEMBINAAN & PENJURIAN YIC',
    captionEn:
      'Official Puspresnas PrestaShare documentation collage capturing Indonesia delegation coaching, PrediC prototype schematic slide (LDR, MQ-137, Arduino Nano, LCD), and live online judging session by PATIK Team.',
    captionId:
      'Kolase dokumentasi resmi Puspresnas PrestaShare menampilkan pembinaan delegasi Indonesia, slide cara kerja prototipe PrediC (LDR, MQ-137, Arduino Nano, LCD), serta sesi presentasi dan penjurian Tim PATIK.',
    date: 'NOV 2023 · DOKUMENTASI YIC',
    imageUrl: '/assets/aistudio/image_2319718d.png',
  },
  {
    id: 'imatelki-ketua-pelaksana',
    mediaType: 'image',
    titleEn: 'CHIEF EXECUTIVE — RESEARCH TEAM DPW IMATELKI BALI (VOL. XIII)',
    titleId: 'KETUA PELAKSANA TIM RISET — DPW IMATELKI BALI (JILID XIII)',
    captionEn:
      'I Nyoman Parta Yasa serving as Chief Executive (Ketua Pelaksana) of the Research Team at Dewan Pengurus Wilayah Ikatan/Himpunan Mahasiswa Teknologi Laboratorium Medik Indonesia (DPW IMATELKI Bali, Volume XIII).',
    captionId:
      'I Nyoman Parta Yasa bertugas sebagai Ketua Pelaksana Tim Riset pada Dewan Pengurus Wilayah Himpunan/Ikatan Mahasiswa Teknologi Laboratorium Medik Indonesia (DPW IMATELKI Bali Jilid XIII).',
    date: 'IMATELKI BALI · JILID XIII',
    imageUrl: '/assets/aistudio/image_50bce964.png',
  },
  {
    id: 'imatelki-research-anemia',
    mediaType: 'image',
    titleEn: 'IMATELKI RESEARCH POSTER — NON-INVASIVE RGB HEMOGLOBIN SCREENER',
    titleId: 'POSTER RISET IMATELKI — SKRINING HEMOGLOBIN NON-INVASIF SENSOR RGB',
    captionEn:
      'Scientific research poster by DPW IMATELKI Bali (Vol. XIII): Non-invasive hemoglobin screening device using mucosal RGB sensor (TCS34725) & multivariable regression (R² = 0.92 across 30 subjects in Buleleng-Bali) for early anemia detection in 3T areas.',
    captionId:
      'Poster riset DPW IMATELKI Bali (Jilid XIII): Inovasi alat skrining hemoglobin non-invasif berbasis sensor RGB (TCS34725) pada mukosa dengan regresi linear multivariat (R² = 0,92 pada 30 responden di Buleleng-Bali) untuk deteksi dini anemia di wilayah 3T.',
    date: 'IMATELKI RESEARCH · JILID XIII',
    imageUrl: '/assets/aistudio/image_53b9fc9b.png',
  },
  {
    id: 'portrait-formal',
    mediaType: 'image',
    titleEn: 'RESEARCHER STUDIO PORTRAIT',
    titleId: 'FOTO PROFIL PENELITI — I NYOMAN PARTA YASA',
    captionEn:
      'Formal studio portrait used as the live input source for the real-time Binary (0/1) & ASCII phosphor matrix renderer.',
    captionId:
      'Potret studio formal yang diproses secara real-time menjadi matriks kode biner (0/1) dan ASCII pada layar terminal CRT.',
    date: 'ARCHIVE 2026',
    imageUrl: '/assets/aistudio/image_0d43232e.png',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    group: 'EMBEDDED IOT & HARDWARE INSTRUMENTATION',
    items: [
      { name: 'NodeMCU ESP8266 / Arduino Nano (C/C++)', level: 10, years: '4 YRS' },
      { name: 'Sensor IR MLX90614 & IMU MPU6050 (I2C)', level: 9, years: '3 YRS' },
      { name: 'Sensor Gas MQ-135/137 & Fotometri LDR', level: 9, years: '3 YRS' },
      { name: 'Prototyping Casing (FreeCAD / Hardware Lab)', level: 8, years: '3 YRS' },
    ],
  },
  {
    group: 'APPLIED RESEARCH & DATA ANALYSIS',
    items: [
      { name: 'Experimental Design & Quota Sampling', level: 9, years: '4 YRS' },
      { name: 'Interval Threshold Calibration & Validation', level: 9, years: '4 YRS' },
      { name: 'Scientific Writing & International Pitching', level: 10, years: '4 YRS' },
    ],
  },
  {
    group: 'SOFTWARE, FULL-STACK & SECURITY ENGINEERING',
    items: [
      { name: 'TypeScript / React / Next.js Responsive UI', level: 9, years: '3 YRS' },
      { name: 'Node.js / Express REST API & Business Logic', level: 9, years: '3 YRS' },
      { name: 'Database Schema, Indexing & Cache Strategy', level: 8, years: '3 YRS' },
      { name: 'App Security (Auth, RBAC, Validation & Headers)', level: 9, years: '3 YRS' },
      { name: 'HTML5 Canvas & Signal/Image Processing', level: 8, years: '2 YRS' },
    ],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    period: '1–5 NOV 2023',
    role: 'GOLD MEDAL (JUARA 1 INTERNASIONAL) — YOUNG INVENTORS CHALLENGE (YIC)',
    company: 'MALAYSIA · PUSPRESNAS KEMENDIKBUDRISTEK',
    location: 'TIM PATIK · SMA NEGERI BALI MANDARA',
    highlightsEn: [
      'Won International Gold Medal in Malaysia representing Indonesia & SMA Negeri Bali Mandara alongside Ni Wayan Sriyanti.',
      'Presented "PrediC: Portable and Rapid Test for Early Detection of Disease in Cattle".',
      'Featured officially by Pusat Prestasi Nasional (PrestaShare) and covered by national press (Tempo.co).',
    ],
    highlightsId: [
      'Meraih Medali Emas tingkat Internasional di Malaysia (1–5 November 2023) bersama Ni Wayan Sriyanti.',
      'Mempresentasikan inovasi "PrediC: Portable and Rapid Test for Early Detection of Disease in Cattle".',
      'Diumumkan resmi melalui Puspresnas Kemendikbudristek dan diliput oleh media nasional Tempo.co.',
    ],
  },
  {
    period: 'NOV 2022',
    role: 'JUARA 1 NASIONAL — NASFIA 2022 (BIDANG TEKNOLOGI & TEKNIK / BTT)',
    company: 'NATIONAL SCIENCE FAIR FOR INDONESIAN ADOLESCENTS',
    location: 'SMA NEGERI BALI MANDARA · BULELENG, BALI',
    highlightsEn: [
      'Won 1st Place nationally in Technology & Engineering (BTT) for "SMART LANISARA".',
      'Engineered an IoT cattle collar combining NodeMCU ESP8266, MLX90614 infrared thermometer, and MPU6050 3-axis accelerometer (80% field accuracy).',
    ],
    highlightsId: [
      'Meraih Juara 1 Nasional bidang Teknologi dan Teknik (BTT) lewat inovasi "SMART LANISARA".',
      'Merancang kalung sensor IoT berbasis NodeMCU ESP8266, MLX90614, dan MPU6050 dengan akurasi lapangan 80% (20 sampel sapi di Badung).',
    ],
  },
  {
    period: 'OKT 2022',
    role: 'JUARA 3 NASIONAL — OPSI 2022 (FISIKA TERAPAN & REKAYASA / FTR)',
    company: 'OLIMPIADE PENELITIAN SISWA INDONESIA (KEMENDIKBUDRISTEK)',
    location: 'GIANYAR & BULELENG, BALI',
    highlightsEn: [
      'Awarded 3rd Place nationally in Applied Physics & Engineering (FTR) for "Aladin Rabies".',
      'Designed an Arduino Nano saliva turbidity & ammonia detector (LDR + LED 8mm + MQ-135/137) validated across 40 cattle samples (85% accuracy).',
    ],
    highlightsId: [
      'Meraih Juara 3 Nasional bidang Fisika Terapan dan Rekayasa (FTR) lewat karya "Aladin Rabies".',
      'Membangun alat uji kekeruhan & gas amonia berbasis Arduino Nano, sensor LDR, LED 8mm, dan MQ-135/137 dengan akurasi 85% (40 sampel).',
    ],
  },
];

export const DEFAULT_PORTFOLIO_DATA: PortfolioPayload = {
  profile: DEFAULT_PROFILE,
  projects: PROJECTS,
  gallery: DEFAULT_GALLERY,
  press: PRESS_NEWS,
  skills: SKILL_GROUPS,
  experiences: EXPERIENCES,
};

export const SHORTCUTS_LIST = [
  { key: '1 - 6', descEn: 'SWITCH ACTIVE TERMINAL MODULE', descId: 'PILIH MODUL TERMINAL AKTIF' },
  { key: '↑ / ↓', descEn: 'NAVIGATE MENU OR CLI HISTORY', descId: 'NAVIGASI MENU ATAU RIWAYAT CLI' },
  { key: 'B', descEn: 'CYCLE PORTRAIT MODE (BINARY/ASCII)', descId: 'GANTI MODE FOTO (BINER/ASCII)' },
  { key: 'C', descEn: 'CYCLE PHOSPHOR COLOR THEME', descId: 'GANTI WARNA FOSFOR CRT' },
  { key: 'P / G / R', descEn: 'JUMP TO PROJECTS / GALLERY / AWARDS', descId: 'BUKA KARYA / GALERI / PRESTASI' },
  { key: 'M / F', descEn: 'OPEN CONTACT / FULLSCREEN CRT', descId: 'BUKA KONTAK / LAYAR PENUH' },
  { key: '/', descEn: 'FOCUS COMMAND LINE PROMPT', descId: 'FOKUS KE BARIS PERINTAH CLI' },
  { key: '?', descEn: 'TOGGLE SHORTCUT REFERENCE', descId: 'TAMPILKAN DAFTAR PINTASAN' },
];
