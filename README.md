# Invoice Studio

Template website invoice elegan berformat **A4** dengan editor interaktif, tanda tangan digital (kaligrafi, gambar langsung, atau unggah gambar), manajemen draft lokal (`localStorage`), ringkasan WhatsApp, serta ekspor cetak PDF.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser.

## Publish ke GitHub

```bash
git init
git add .
git commit -m "Initial commit: Invoice Studio"
git branch -M main
git remote add origin https://github.com/USERNAME/NAMA-REPO.git
git push -u origin main
```

## Deploy ke Vercel

Konfigurasi Vercel sudah tersedia di `vercel.json` (`framework: vite`, output `dist`).

### Opsi 1 — Melalui Dashboard Vercel (Direkomendasikan)
1. Buka [vercel.com/new](https://vercel.com/new) dan login dengan akun GitHub Anda.
2. Pilih **Import** pada repository GitHub yang sudah di-push.
3. Pengaturan build akan terdeteksi otomatis (`npm run build` → `dist`), lalu klik **Deploy**.

### Opsi 2 — Melalui Vercel CLI
```bash
npm i -g vercel
vercel
vercel --prod
```
