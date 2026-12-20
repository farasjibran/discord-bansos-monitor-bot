# AppVerse-Only Monitor and Fly.io Deployment

**Branch:** `feat/appverse-only-fly-deploy`  
**Tanggal:** 2026-12-21  
**Command:** `prompt`  
**Tiket:** —

## Ringkasan

Menyempitkan sumber aktif bot menjadi AppVerse saja dan menambahkan konfigurasi worker untuk Fly.io dengan volume persisten untuk deduplikasi.

## Konteks

- **Requirement:** Provider Bansos.dev, Google News/Reddit RSS, dan Threads tetap ada di repo tetapi tidak dijalankan; bot dapat di-deploy di Fly.io.
- **Acceptance Criteria:** Runtime hanya membuat AppVerse scraper; petunjuk deploy menjelaskan satu Machine dan storage persisten.

## Perubahan

| File | Status | Keterangan |
|------|--------|-----------|
| `src/index.js` | UPDATE | Hanya menginisialisasi scraper AppVerse dan menghormati `WEBSITE_URL`. |
| `.env.example` | UPDATE | Menghapus konfigurasi token Threads yang tidak dipakai. |
| `README.md` | UPDATE | Dokumentasi AppVerse-only dan langkah Fly.io. |
| `Dockerfile` | NEW | Image Node worker yang memasang production dependencies. |
| `.dockerignore` | NEW | Mengecualikan konfigurasi lokal dan data dari build context. |
| `fly.toml` | NEW | Konfigurasi proses worker serta mount volume ke `/app/data`. |
| `package.json` | UPDATE | Upgrade dependency langsung dan tambahkan override transitive `css-what` yang sudah dipatch. |
| `package-lock.json` | UPDATE | Lock versi dependency yang telah diperbarui. |
| `Dockerfile` | UPDATE | Gunakan Node 22 untuk mendukung dependency terbaru. |
| `src/scrapers/appverse-scraper.js` | UPDATE | Hanya mengembalikan item bertanggal valid dalam 30 hari terakhir dan tidak dari masa depan. |
| `src/scrapers/appverse-scraper.test.js` | NEW | Memastikan item lawas, tanpa tanggal, dan tanggal masa depan dilewati. |

## Detail Teknis

- **Arsitektur:** Worker Node.js, satu proses cron, tanpa HTTP service.
- **DB Changes:** Tidak ada; `data/posted.json` dipersistenkan lewat Fly volume.
- **API Changes:** Tidak ada.
- **Dependencies:** `axios` 1.22.0, `cheerio` 1.2.0, `discord.js` 14.28.1, `node-cron` 4.6.0; override `css-what` 8.1.0.

## Testing

- **Test Results:** `node --test src/scrapers/appverse-scraper.test.js` — 1 passed. `node --test` also picked up legacy scripts and failed 3 because they import missing `src/scraper.js`; `npm run test:rss` passed.
- **Scope:** Terarah ke AppVerse scraper. Full suite tidak dijalankan.
- **Edge Cases:** Diuji untuk item 10 hari, 31 hari, tanpa tanggal valid, dan bertanggal di masa depan.
- **Manual Test:** Deploy app, verifikasi volume ter-mount dan hanya satu Machine aktif.

## Deployment

- **Migration:** Tidak ada.
- **Environment Variables:** Set `DISCORD_TOKEN` dan `DISCORD_CHANNEL_ID` sebagai Fly secrets; opsional `CRON_SCHEDULE`, `WEBSITE_URL`.
- **Config Changes:** Buat Fly app dan volume `bot_data` di region yang sama seperti pada `fly.toml`.

## Catatan

- `app` pada `fly.toml` adalah nama contoh; harus unik dan diselaraskan dengan app yang dibuat.
- Jalankan satu Machine untuk menghindari polling dan notifikasi ganda.
- Setelah deploy pembatasan tanggal, item AppVerse yang lebih lama dari 30 hari tidak akan dikirim; notifikasi yang sudah ada di Discord tidak dihapus.
