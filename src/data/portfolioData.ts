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
    group: 'SOFTWARE & WEB ENGINEERING',
    items: [
      { name: 'TypeScript / React / Modern Web UI', level: 9, years: '3 YRS' },
      { name: 'HTML5 Canvas & Signal/Image Processing', level: 8, years: '2 YRS' },
      { name: 'IoT Messaging (Telegram Bot / SMS Relay)', level: 9, years: '3 YRS' },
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
