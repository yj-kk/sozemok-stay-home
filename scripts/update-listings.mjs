#!/usr/bin/env node
/*
 * Refreshes rating, review count and the shown reviews for both stays, then writes js/live-data.js.
 *
 *   npm run update-listings
 *
 * Opens each Airbnb listing in headless Chrome (once per site language), reads the listing's
 * structured data for the rating, and the review list the page itself loads. Needs Google Chrome;
 * set CHROME_PATH if it is not in the default place. On any failure the old file is kept.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { STAYS } = require(join(ROOT, 'js/stays.js'));
const { LIVE: SAVED } = require(join(ROOT, 'js/live-data.js'));
const reviews = require('./lib/reviews.js');

const OUTPUT = join(ROOT, 'js/live-data.js');
const AIRBNB_LOCALES = { ko: 'ko', en: 'en', 'zh-Hans': 'zh', 'zh-Hant': 'zh-TW' };
const CHROME_PATH = process.env.CHROME_PATH || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  : 'google-chrome');
const DEBUG_PORT = 9333;
const REVIEWS_QUERY = 'StaysPdpReviewsQuery';
const PAGE_TIMEOUT_MS = 45000;
const POLL_MS = 500;
const SCROLL_EVERY_MS = 3000;
const STARTUP_TRIES = 60;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function launchChrome() {
  const profile = mkdtempSync(join(tmpdir(), 'sozemok-chrome-'));
  const proc = spawn(CHROME_PATH, [
    '--headless=new', `--remote-debugging-port=${DEBUG_PORT}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--window-size=1280,2000', 'about:blank'
  ], { stdio: 'ignore' });
  let startError = null;
  proc.on('error', (err) => { startError = err; });
  for (let i = 0; i < STARTUP_TRIES && !startError; i += 1) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json`)).json();
      const page = targets.find((t) => t.type === 'page');
      if (page) return { proc, profile, wsUrl: page.webSocketDebuggerUrl };
    } catch (err) { /* Chrome is still starting */ }
    await sleep(POLL_MS);
  }
  proc.kill();
  rmSync(profile, { recursive: true, force: true });
  throw new Error(startError ? `Could not start Chrome at ${CHROME_PATH}: ${startError.message}` : 'Chrome did not open its debugging port.');
}

async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => { ws.addEventListener('open', resolve); ws.addEventListener('error', reject); });
  let nextId = 0;
  const pending = new Map();
  const listeners = new Set();
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
      return;
    }
    listeners.forEach((fn) => fn(msg));
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    nextId += 1;
    pending.set(nextId, { resolve, reject });
    ws.send(JSON.stringify({ id: nextId, method, params }));
  });
  return { send, onEvent: (fn) => listeners.add(fn), offEvent: (fn) => listeners.delete(fn), close: () => ws.close() };
}

/* Waits for the review response the page requests, scrolling now and then so it loads. */
async function waitForReviews(cdp, state, url) {
  const started = Date.now();
  let lastScroll = 0;
  while (!state.body && Date.now() - started < PAGE_TIMEOUT_MS) {
    if (Date.now() - lastScroll > SCROLL_EVERY_MS) {
      await cdp.send('Runtime.evaluate', { expression: 'window.scrollBy(0, 1500)' }).catch(() => {});
      lastScroll = Date.now();
    }
    await sleep(POLL_MS);
  }
  if (!state.body) throw new Error(`No reviews loaded for ${url}`);
  return JSON.parse(state.body);
}

async function readJsonLd(cdp) {
  const result = await cdp.send('Runtime.evaluate', {
    expression: 'JSON.stringify([...document.querySelectorAll(\'script[type="application/ld+json"]\')].map(s => s.textContent))',
    returnByValue: true
  });
  return JSON.parse(result.result.value);
}

/* Opens one listing in one language; returns the review response and the page's JSON-LD blocks. */
async function readListing(cdp, roomId, locale) {
  const url = `https://www.airbnb.com/rooms/${roomId}?locale=${locale}`;
  const state = { requestId: null, body: null };
  const watch = async (msg) => {
    if (msg.method === 'Network.responseReceived' && msg.params.response.url.includes(REVIEWS_QUERY) &&
      reviews.listingIdFromRequestUrl(msg.params.response.url) === roomId) state.requestId = msg.params.requestId;
    if (msg.method === 'Network.loadingFinished' && msg.params.requestId === state.requestId) {
      state.body = (await cdp.send('Network.getResponseBody', { requestId: state.requestId })).body;
    }
  };
  cdp.onEvent(watch);
  try {
    await cdp.send('Page.navigate', { url });
    const reviewsJson = await waitForReviews(cdp, state, url);
    return { reviewsJson, jsonLd: await readJsonLd(cdp) };
  } finally {
    cdp.offEvent(watch);
  }
}

async function readStay(cdp, stay) {
  const byLocale = {};
  let aggregate = null;
  for (const [lang, locale] of Object.entries(AIRBNB_LOCALES)) {
    const { reviewsJson, jsonLd } = await readListing(cdp, stay.roomId, locale);
    byLocale[lang] = reviews.extractReviews(reviewsJson);
    aggregate = aggregate || reviews.parseAggregateRating(jsonLd);
    console.log(`  ${stay.name} [${locale}] ${byLocale[lang].length} reviews`);
  }
  if (!aggregate) throw new Error(`${stay.name}: rating not found on the listing page`);
  if (byLocale.en.length === 0) throw new Error(`${stay.name}: Airbnb returned no reviews`);
  return { aggregate, byLocale };
}

/* Picks each stay's newest reviews from today's list and those already on the site, leaving out any that
 * another stay was also served. */
function buildLiveStays(readings) {
  const pools = reviews.dropSharedReviews(Object.fromEntries(Object.entries(readings)
    .map(([id, reading]) => [id, reviews.withSavedReviews(reading.byLocale.en.map(reviews.normalizeReview), (SAVED.stays[id] || {}).reviews)])));
  return Object.fromEntries(Object.entries(readings).map(([id, { aggregate, byLocale }]) => {
    const selected = reviews.selectReviews(pools[id]);
    if (selected.length === 0) throw new Error(`${id}: no reviews left that belong only to this stay`);
    return [id, { ...aggregate, reviews: reviews.localize(selected, byLocale) }];
  }));
}

function writeLiveData(stays) {
  const live = { updatedAt: new Date().toISOString(), stays };
  const source = `/* Generated by scripts/update-listings.mjs on ${live.updatedAt}. Do not edit by hand. */
(function (root) {
  'use strict';
  var LIVE = ${JSON.stringify(live, null, 2)};
  if (typeof module !== 'undefined' && module.exports) module.exports = { LIVE: LIVE };
  else root.SozemokLive = LIVE;
})(this);
`;
  writeFileSync(OUTPUT, source);
}

async function main() {
  const chrome = await launchChrome();
  const cdp = await connect(chrome.wsUrl);
  try {
    await cdp.send('Network.enable');
    const readings = {};
    for (const stay of STAYS) {
      console.log(`Reading ${stay.name} (${stay.roomId})`);
      readings[stay.id] = await readStay(cdp, stay);
    }
    const result = buildLiveStays(readings);
    for (const [id, live] of Object.entries(result)) {
      console.log(`${id}: rating ${live.rating}, ${live.reviewCount} reviews, showing ${live.reviews.map((r) => r.author).join(', ')}`);
    }
    writeLiveData(result);
    console.log(`Wrote ${OUTPUT}`);
  } finally {
    await closeChrome(cdp, chrome);
  }
}

async function closeChrome(cdp, chrome) {
  cdp.close();
  const exited = new Promise((resolve) => chrome.proc.once('exit', resolve));
  chrome.proc.kill();
  await Promise.race([exited, sleep(5000)]);
  try {
    rmSync(chrome.profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch (err) {
    console.warn(`Could not remove temporary Chrome profile ${chrome.profile}: ${err.message}`);
  }
}

main().catch((err) => {
  console.error(`update-listings failed, js/live-data.js left unchanged: ${err.message}`);
  process.exitCode = 1;
});
