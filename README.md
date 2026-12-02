# CRT Terminal Portfolio — I Nyoman Parta Yasa

Interactive retro-amber CRT terminal portfolio showcasing real-time photo-to-binary (`0`/`1`) and ASCII (`@#%+=:.`) portrait rendering, international and national research achievements, an in-browser PDF paper & CV viewer (`pdfjs-dist`), a photo & video gallery, press archive, and a protected `/admin` CMS dashboard.

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Backend & Dev Server**: Express (`server.ts`) + Vite 8 (`vite.middlewares`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons**: Lucide React (`lucide-react`)
- **PDF & CV Rendering**: PDF.js (`pdfjs-dist` — renders PDFs on HTML5 `<canvas>` without iframe blocking)

## Requirements (Local Windows Setup)

Tested and configured for:
- **OS**: Windows 10 / 11 (PowerShell)
- **Node.js**: v26.13.0 (or Node.js v20+ / v22+)
- **npm**: v11.20.0 (or npm v10+)
- **Git**: v2.56.0 (optional, for cloning/version control)

---

## Cara Menjalankan di Windows PowerShell

1. Ekstrak atau buka folder proyek ini di **PowerShell**:
   ```powershell
   cd path\ke\folder\crt-terminal-portfolio
   ```

2. Install seluruh dependency menggunakan `package-lock.json`:
   ```powershell
   npm install
   ```

3. Jalankan server lokal (Express API + Vite frontend pada port `3000`):
   ```powershell
   npm run dev
   ```

4. Buka browser dan kunjungi:
   - **Portofolio Publik**: `http://localhost:3000`
   - **Dashboard Admin**: `http://localhost:3000/admin` (atau ketik `admin` di baris perintah `YOU >`)

---

## Mengelola Konten & Upload CV via `/admin`

1. Buka `http://localhost:3000/admin`.
2. Pada kunjungan pertama (jika `ADMIN_PASSCODE` tidak diisi di `.env`), buat kata sandi admin baru langsung di halaman login (minimal 6 karakter).
3. Di dalam Dashboard Admin Anda dapat:
   - **01 · Profil, Foto & CV**: Mengunggah foto profil baru (otomatis menjadi potret biner), mengubah biodata/banner, dan mengunggah file **CV (.pdf)** agar muncul sebagai tombol **LIHAT CV (PDF)** di menu *Prestasi & CV*.
   - **02 · Riset, Karya & PDF**: Menambah/mengubah/menghapus proyek riset serta mengunggah file PDF makalah.
   - **03 · Galeri & Berita**: Mengunggah foto (`.png/.jpg/.webp`), video (`.mp4/.webm`), dan tautan liputan berita.
   - **04 · Keahlian Teknis** & **05 · Prestasi & Riwayat**: Menyesuaikan matriks keahlian dan daftar penghargaan.
4. Berkas unggahan disimpan ke `public/uploads/` dan data portofolio tersimpan otomatis di `data/portfolio.json`.

---

## Available npm Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Menjalankan server lokal Express + Vite di `http://localhost:3000` |
| `npm run build` | Membuild frontend produksi ke folder `dist/` |
| `npm start` | Menjalankan server produksi (`node server.ts`) setelah `npm run build` |
| `npm run lint` | Menjalankan pengecekan TypeScript (`tsc --noEmit`) |
| `npm run clean` | Menghapus folder hasil build `dist/` (kompatibel dengan PowerShell) |

## Local Assets

Seluruh aset bawaan tersimpan di `public/assets/aistudio/`:
- `image_0d43232e.png` — Foto profil studio (sumber matriks biner/ASCII & galeri)
- `image_539af78e.png` — Infografis resmi Puspresnas (Medali Emas YIC Malaysia 2023)
- `IMG_1944_6b470ebe.mp4` — Video dokumentasi riset & uji prototipe (*Aladin Rabies*)
- `NASFIA_SMA_NEGERI_BALI_MANDARA_I_Nyoman_Parta_Yasa_Ni_Wayan_Sriyanti__1__ae6bcfd5.pdf` — Makalah Juara 1 NASFIA 2022 (*SMART LANISARA*)
- `FTR_Fisika_Terapan_dan_Rekayasa_2022_FTR122035__1__317950df.pdf` — Makalah Juara 3 OPSI 2022 (*Aladin Rabies*)
