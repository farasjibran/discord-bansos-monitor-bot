import assert from 'node:assert/strict';
import test from 'node:test';
import { load } from 'cheerio';
import AppVerseScraper from './appverse-scraper.js';

const monthNames = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function formatDate(date) {
  return `Senin, ${date.getDate()} ${monthNames[date.getMonth()]} ` +
    date.getFullYear();
}

function card(title, dateText) {
  return `<article><h3>${title}</h3>` +
    `<a href="/bansos-ai/resources/${title}">Link</a>` +
    `<p>Dibuat pada: ${dateText}</p></article>`;
}

test('scrape only returns items dated within the last 30 days', async () => {
  const today = new Date();
  const recent = new Date(today);
  recent.setDate(today.getDate() - 10);
  const old = new Date(today);
  old.setDate(today.getDate() - 31);
  const future = new Date(today);
  future.setDate(today.getDate() + 1);

  const scraper = new AppVerseScraper();
  scraper.fetchPage = async () => ({
    success: true,
    $: load([
      card('recent-item', formatDate(recent)),
      card('old-item', formatDate(old)),
      card('future-item', formatDate(future)),
      card('undated-item', 'tanggal tidak diketahui'),
    ].join('')),
  });

  const result = await scraper.scrape();

  assert.deepEqual(result.items.map(item => item.title), ['recent-item']);
});
