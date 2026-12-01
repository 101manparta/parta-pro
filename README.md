# CRT Terminal Portfolio — I Nyoman Parta Yasa

Interactive retro-amber CRT terminal portfolio showcasing real-time photo-to-binary (`0`/`1`) and ASCII (`@#%+=:.`) portrait rendering, international and national research achievements, an in-browser PDF paper viewer (`pdfjs-dist`), and a photo gallery & press archive.

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool & Dev Server**: Vite 8 (`@vitejs/plugin-react`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons**: Lucide React (`lucide-react`)
- **PDF Rendering**: PDF.js (`pdfjs-dist` — renders local PDFs on HTML5 `<canvas>` without iframe blocking)

## Requirements (Local Windows Setup)

Tested and configured for:
- **OS**: Windows 10 / 11 (PowerShell)
- **Node.js**: v26.13.0 (or Node.js v20+ / v22+)
- **npm**: v11.20.0 (or npm v10+)
- **Git**: v2.56.0 (optional, for cloning/version control)

> **No backend, database, or API keys are required** to run this portfolio locally. All portfolio data, images, and research PDFs are bundled inside the repository.

---

## Cara Menjalankan di Windows PowerShell

1. Ekstrak atau buka folder proyek ini di **PowerShell**:
   ```powershell
   cd path\ke\folder\crt-terminal-portfolio
   ```

2. Verifikasi versi Node.js & npm (opsional):
   ```powershell
   node -v
   npm -v
   ```

3. Install seluruh dependency menggunakan `package-lock.json`:
   ```powershell
   npm install
   ```

4. Jalankan server development lokal:
   ```powershell
   npm run dev
   ```

5. Buka browser dan kunjungi alamat:
   ```text
   http://localhost:3000
   ```

---

## Available npm Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Menjalankan Vite dev server di `http://localhost:3000` |
| `npm run build` | Membuild aplikasi produksi ke folder `dist/` |
| `npm run preview` | Menjalankan pratinjau hasil build produksi di port `3000` |
| `npm run lint` | Menjalankan pengecekan TypeScript (`tsc --noEmit`) |
| `npm run clean` | Menghapus folder hasil build `dist/` (kompatibel dengan PowerShell) |

---

## Local Assets & File Structure

Seluruh aset visual dan PDF sudah tersimpan secara lokal di dalam `public/assets/aistudio/` sehingga tetap tampil di `localhost`:

- `public/assets/aistudio/image_0d43232e.png` — Foto profil studio (sumber matriks biner/ASCII & galeri)
- `public/assets/aistudio/image_539af78e.png` — Infografis resmi Puspresnas (Medali Emas YIC Malaysia 2023)
- `public/assets/aistudio/NASFIA_SMA_NEGERI_BALI_MANDARA_I_Nyoman_Parta_Yasa_Ni_Wayan_Sriyanti__1__ae6bcfd5.pdf` — Makalah Juara 1 NASFIA 2022 (*SMART LANISARA*)
- `public/assets/aistudio/FTR_Fisika_Terapan_dan_Rekayasa_2022_FTR122035__1__317950df.pdf` — Makalah Juara 3 OPSI 2022 (*Aladin Rabies*)

### External Resources (Require Internet)
- **Google Fonts** (`IBM Plex Mono`, `VT323`) di `index.html` — otomatis fallback ke monospace sistem jika offline.
- **Tautan Berita Eksternal** di tab *Liputan Berita* (`Tempo.co` dan `share.google`) — terbuka di tab baru saat diklik.

## Environment Variables (`.env.example`)

Website portofolio ini berjalan sepenuhnya di sisi klien (*client-side*). File `.env.example` dipertahankan untuk kompatibilitas template hosting/AI Studio dan **tidak perlu** disalin ke `.env` untuk menjalankan `npm run dev` secara lokal.
