# Discord Bansos AI Monitor Bot

Bot Discord yang memantau konten baru di AppVerse Bansos AI. Konten dikirim sebagai Discord embed dan dicatat agar tidak dikirim ulang.

## Sumber yang dipantau

- **AppVerse Bansos AI** — tools AI, kredit, dan penawaran; item berlabel obsolete dilewati.

Provider Bansos.dev, Google News, Reddit RSS, dan Threads tidak dijalankan. Item AppVerse berlabel obsolete dilewati.

## Persyaratan

- Node.js 18 atau lebih baru
- Discord bot token dan ID channel

## Instalasi dan konfigurasi

```bash
npm install
cp .env.example .env
```

Isi `.env`:

```env
DISCORD_TOKEN=your_discord_bot_token_here
DISCORD_CHANNEL_ID=your_channel_id_here
CRON_SCHEDULE=0 * * * *
WEBSITE_URL=https://appverse.id/bansos-ai
```

Buat bot di [Discord Developer Portal](https://discord.com/developers/applications), undang ke server, dan beri izin **View Channel**, **Send Messages**, serta **Embed Links** pada channel tujuan. Salin token bot dan channel ID ke `.env`. `MESSAGE CONTENT INTENT` tidak diperlukan.

## Menjalankan

```bash
npm start        # mulai bot; langsung cek sekali, lalu mengikuti cron
npm run dev      # mode watch
npm run test:rss # tes RSS legacy (tidak dipakai bot)
```

Default `CRON_SCHEDULE` adalah `0 * * * *` (setiap jam). Format cron: `minute hour day month dayOfWeek`. Contoh: `*/30 * * * *` untuk setiap 30 menit.

`npm run clear` menghapus seluruh riwayat konten yang sudah dikirim dari `data/posted.json`; jalankan hanya jika memang ingin mengirim ulang semua item yang ditemukan.

> **Catatan:** Script `npm test`, `npm run check`, dan `npm run init` masih merujuk ke `src/scraper.js`, yang tidak tersedia di project saat ini. Gunakan `npm run test:rss` untuk tes lokal yang tersedia.

## Penyimpanan

Storage dibuat otomatis di `data/posted.json`. Deduplikasi memakai ID dan URL yang dinormalisasi. Item hanya ditandai setelah notifikasi Discord berhasil dikirim; kegagalan pengiriman akan dicoba kembali pada pengecekan berikutnya. Data posting yang lebih lama dari 180 hari dibersihkan otomatis.

## Struktur project

```text
discord-bansos-monitor-bot/
├── src/                    # bot dan scraper AppVerse
├── data/                   # riwayat deduplikasi; persistent volume di Fly.io
├── Dockerfile
├── fly.toml
├── .dockerignore
├── .env.example
└── package.json
```

## Deploy ke Fly.io

Fly.io dapat menjalankan bot sebagai worker (tanpa HTTP service). Buat satu app dan satu volume di region yang sama, lalu deploy. Volume menjaga `data/posted.json` tetap ada setelah Machine restart; jangan jalankan lebih dari satu Machine agar cron dan notifikasi tidak terduplikasi.

```bash
fly apps create discord-bansos-monitor-bot
fly volumes create bot_data --region iad --size 1
fly secrets set DISCORD_TOKEN=<token> DISCORD_CHANNEL_ID=<channel-id>
fly deploy
```

Ganti `iad` dengan region pilihan Anda. Nama app harus unik; bila menggantinya, selaraskan nama di `fly.toml` dan command `fly apps create`. Atur `CRON_SCHEDULE` atau `WEBSITE_URL` melalui `fly secrets set` bila ingin mengubah default.

## Pemecahan masalah

- **Bot gagal login:** periksa `DISCORD_TOKEN` dan pastikan token masih aktif.
- **Channel tidak ditemukan atau pengiriman gagal:** periksa `DISCORD_CHANNEL_ID`, akses bot ke channel, dan izin kirim pesan/embed.
- **Scraper menghasilkan nol item:** situs bisa berubah, tidak tersedia, atau sedang membatasi akses. Periksa log sumber terkait.
- **Item dikirim ulang:** riwayat ada di `data/posted.json`; jangan hapus file kecuali ingin reset deduplikasi.

Jangan commit `.env` atau membagikan token bot.
