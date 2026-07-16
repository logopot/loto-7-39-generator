// Fetches official Loto 7/39 draw results from the State Lottery of Serbia
// (lutrija.rs) and merges them into data/lotoHistory.json.
//
// The site (www.lutrija.rs/rezultati) is a Blazor WebAssembly app; results
// are not present in the static HTML. They're loaded by the client from an
// internal REST endpoint:
//
//   POST https://www.lutrija.rs/api/results
//   body: { game: "LOTO", startDate, endDate, page, pageSize, lang }
//
// This was found by extracting string constants from the compiled client
// assembly (_framework/ILPlatform.Client.*.wasm) and probing routes. "LOTO"
// is the game code for Loto 7/39 (there's no auth/token required). The API
// accepts any startDate/endDate range - including years before any data
// we've stored locally - so both incremental updates and historical
// backfills use the same fetch/merge path below.
//
// Default usage (no args): incrementally fetch from the day after the
// latest stored draw through today - this is what `npm run scrape` does.
//
// Backfill usage: `node scripts/scrapeLotoResults.mjs --start=2024-01-01 --end=2025-12-31`
// fetches that explicit range instead (e.g. to backfill prior years). Safe
// to run repeatedly / with overlapping ranges - merging is dedupe-then-sort,
// not append-only.
//
// Note: the "Round" (kolo) number the API returns resets to 1 at the start
// of each calendar year, so records here are de-duplicated by draw date,
// not by round number - date is a stronger key than year+kolo since it
// doesn't depend on trusting the API's Year field to always be consistent.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '..', 'data', 'lotoHistory.json');

const API_URL = 'https://www.lutrija.rs/api/results';
const GAME_CODE = 'LOTO';
const LANG = 'sr-Latn-RS';
const PAGE_SIZE = 100;
const EARLIEST_DATE = '2026-01-01';
const REQUEST_DELAY_MS = 200;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function parseCliArgs(argv) {
  const args = {};
  for (const arg of argv) {
    const match = /^--(start|end)=(\d{4}-\d{2}-\d{2})$/.exec(arg);
    if (!match) continue;
    args[match[1]] = match[2];
  }
  return args;
}

async function loadExistingHistory() {
  try {
    const raw = await readFile(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

function nextStartDate(existing) {
  if (existing.length === 0) return EARLIEST_DATE;
  const latestDate = existing.reduce((max, entry) => (entry.date > max ? entry.date : max), existing[0].date);
  const next = new Date(`${latestDate}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

async function fetchDrawsPage(startDate, endDate, page) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      game: GAME_CODE,
      startDate,
      endDate,
      page,
      pageSize: PAGE_SIZE,
      lang: LANG,
    }),
  });

  if (!response.ok) {
    throw new Error(`Results API request failed with HTTP ${response.status}`);
  }

  const payload = await response.json();
  if (payload.Err && payload.Err !== 'OK') {
    throw new Error(`Results API returned an error: ${payload.Err}`);
  }

  return payload;
}

async function fetchAllDraws(startDate, endDate) {
  const draws = [];
  let page = 1;
  let totalPages = 1;

  do {
    const payload = await fetchDrawsPage(startDate, endDate, page);
    draws.push(...payload.data);
    totalPages = payload.TotalPages || 1;
    page += 1;
    if (page <= totalPages) await sleep(REQUEST_DELAY_MS);
  } while (page <= totalPages);

  return draws;
}

// Prize `Category` strings from the API are inconsistently pluralized
// ("7 pogodaka" vs "4 pogotka"), so we extract just the hit count and
// build our own consistent Serbian labels in the UI layer. Loto categories
// lead with the digit ("7 pogodaka"); Joker categories trail with it
// ("Joker 6"), so we look for a digit at either end.
function toPrizeEntries(prizeList) {
  if (!Array.isArray(prizeList)) return [];

  return prizeList
    .map((prize) => {
      const hitsMatch = /^(\d+)|(\d+)$/.exec(prize.Category || '');
      if (!hitsMatch) return null;
      return {
        hits: Number(hitsMatch[1] ?? hitsMatch[2]),
        winners: prize.Winners ?? 0,
        amount: prize.Amount ?? 0,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.hits - a.hits);
}

function toRecord(draw) {
  const lotoPrizes = toPrizeEntries(draw.LotoPrizes);
  const lotoJackpot = lotoPrizes.find((prize) => prize.hits === 7);

  // The API only ever exposes 3 Joker tiers (6/5/4 hits) - there is no
  // "Joker 3/2/1" data to scrape, despite Joker games elsewhere sometimes
  // having lower tiers.
  const jokerPrizes = toPrizeEntries(draw.JokerPrizes);
  const jokerJackpot = jokerPrizes.find((prize) => prize.hits === 6);

  return {
    round: draw.Round,
    date: draw.Date.slice(0, 10),
    numbers: [...draw.LotoNumbers].sort((a, b) => a - b),
    lotoPlusNumbers: Array.isArray(draw.LotoPlusNumbers)
      ? [...draw.LotoPlusNumbers].sort((a, b) => a - b)
      : [],
    joker: Array.isArray(draw.JokerDigits) && draw.JokerDigits.length > 0 ? draw.JokerDigits.join('') : '',
    lotoPrizes,
    jackpotWon: Boolean(lotoJackpot && lotoJackpot.winners > 0),
    jokerPrizes,
    jokerJackpotWon: Boolean(jokerJackpot && jokerJackpot.winners > 0),
  };
}

async function main() {
  const cliArgs = parseCliArgs(process.argv.slice(2));
  const existing = await loadExistingHistory();
  const existingDates = new Set(existing.map((entry) => entry.date));

  const isBackfill = Boolean(cliArgs.start || cliArgs.end);
  const startDate = cliArgs.start ?? nextStartDate(existing);
  const endDate = cliArgs.end ?? todayIso();

  if (!isBackfill && startDate > endDate) {
    console.log(`Already up to date (${existing.length} draws stored, latest date checked: ${startDate}).`);
    return;
  }

  console.log(`Fetching Loto 7/39 results from ${startDate} to ${endDate}${isBackfill ? ' (backfill)' : ''}...`);
  const remoteDraws = await fetchAllDraws(startDate, endDate);

  const newRecords = remoteDraws.map(toRecord).filter((record) => !existingDates.has(record.date));

  if (newRecords.length === 0) {
    console.log('No new draws found. Local history is already current.');
    return;
  }

  // Dedupe-then-sort rather than append-only, so this is safe to call with
  // an explicit --start/--end range that lands before, after, or
  // overlapping the existing data (e.g. backfilling prior years).
  const merged = [...existing, ...newRecords].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  await mkdir(path.dirname(DATA_FILE), { recursive: true });
  await writeFile(DATA_FILE, `${JSON.stringify(merged, null, 2)}\n`, 'utf-8');

  console.log(`Added ${newRecords.length} new draw(s). Total draws stored: ${merged.length}.`);
}

main().catch((err) => {
  console.error('Failed to update Loto history:', err);
  process.exitCode = 1;
});
