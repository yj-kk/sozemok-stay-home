'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const reviews = require('../scripts/lib/reviews.js');

const LONG_EN = 'Lovely stay with a great host. '.repeat(14).trim();
const LONG_KO = '숙소가 정말 깨끗하고 호스트분도 친절하셨어요. '.repeat(7).trim();

function rawReview(overrides) {
  return {
    id: '1',
    comments: LONG_EN,
    language: 'en',
    createdAt: '2026-11-20T10:00:00Z',
    rating: 5,
    reviewer: { firstName: 'Ann', pictureUrl: 'https://a0.muscache.com/im/pictures/user/a.jpg' },
    localizedReview: null,
    ...overrides
  };
}

function apiResponse(list) {
  return { data: { presentation: { stayProductDetailPage: { reviews: { reviews: list } } } } };
}

test('mapAirbnbLang maps Airbnb language codes onto the site languages', () => {
  assert.equal(reviews.mapAirbnbLang('ko'), 'ko');
  assert.equal(reviews.mapAirbnbLang('en'), 'en');
  assert.equal(reviews.mapAirbnbLang('zh-TW'), 'zh-Hant');
  assert.equal(reviews.mapAirbnbLang('zh-HK'), 'zh-Hant');
  assert.equal(reviews.mapAirbnbLang('zh'), 'zh-Hans');
  assert.equal(reviews.mapAirbnbLang('zh-CN'), 'zh-Hans');
  assert.equal(reviews.mapAirbnbLang('ja'), 'ja');
});

test('cleanComment turns Airbnb markup into plain text with line breaks', () => {
  assert.equal(reviews.cleanComment('Hi<br/>there &amp; <b>you</b>&#39;re&nbsp;great'), "Hi\nthere & you're great");
  assert.equal(reviews.cleanComment('  a<br>b  '), 'a\nb');
  assert.equal(reviews.cleanComment('\u200bHi'), 'Hi');
});

test('estimateLines counts Korean and Chinese characters as double width', () => {
  assert.equal(reviews.estimateLines('a'.repeat(72)), 1);
  assert.equal(reviews.estimateLines('a'.repeat(73)), 2);
  assert.equal(reviews.estimateLines('가'.repeat(36)), 1);
  assert.equal(reviews.estimateLines('가'.repeat(37)), 2);
  assert.equal(reviews.estimateLines('one\ntwo\nthree'), 3);
});

test('extractReviews finds the review list in the Airbnb response', () => {
  const list = reviews.extractReviews(apiResponse([rawReview(), rawReview({ id: '2' })]));
  assert.equal(list.length, 2);
  assert.deepEqual(reviews.extractReviews({ data: {} }), []);
});

test('normalizeReview keeps what the page needs', () => {
  const r = reviews.normalizeReview(rawReview({ language: 'zh-TW', comments: '很好<br/>推薦' }));
  assert.deepEqual(r, {
    id: '1',
    author: 'Ann',
    avatar: 'https://a0.muscache.com/im/pictures/user/a.jpg',
    createdAt: '2026-11-20T10:00:00Z',
    date: '2026-11',
    rating: 5,
    originalLang: 'zh-Hant',
    original: '很好\n推薦'
  });
});

test('selectReviews keeps only recent 5-star reviews of at least 5 lines, newest first', () => {
  const pool = [
    reviews.normalizeReview(rawReview({ id: 'old', createdAt: '2026-01-01T00:00:00Z' })),
    reviews.normalizeReview(rawReview({ id: 'short', comments: 'Great!' })),
    reviews.normalizeReview(rawReview({ id: 'four-stars', rating: 4 })),
    reviews.normalizeReview(rawReview({ id: 'new-ko', language: 'ko', comments: LONG_KO, createdAt: '2026-11-30T00:00:00Z' })),
    reviews.normalizeReview(rawReview({ id: 'mid', createdAt: '2026-10-01T00:00:00Z' }))
  ];
  const picked = reviews.selectReviews(pool, { max: 2 });
  assert.deepEqual(picked.map((r) => r.id), ['new-ko', 'mid']);
});

test('selectReviews does not mutate its input', () => {
  const pool = [reviews.normalizeReview(rawReview({ id: 'a' })), reviews.normalizeReview(rawReview({ id: 'b', createdAt: '2026-12-01T00:00:00Z' }))];
  const before = pool.map((r) => r.id);
  reviews.selectReviews(pool, { max: 3 });
  assert.deepEqual(pool.map((r) => r.id), before);
});

test('localize builds text for every site language from per-locale responses', () => {
  const base = [reviews.normalizeReview(rawReview({ id: '9', language: 'ko', comments: '좋아요' }))];
  const byLocale = {
    ko: [rawReview({ id: '9', language: 'ko', comments: '좋아요' })],
    en: [rawReview({ id: '9', language: 'ko', comments: '좋아요', localizedReview: { comments: 'Nice' } })],
    'zh-Hans': [rawReview({ id: '9', language: 'ko', comments: '좋아요', localizedReview: { comments: '很好' } })],
    'zh-Hant': []
  };
  const [r] = reviews.localize(base, byLocale);
  assert.deepEqual(r.text, { ko: '좋아요', en: 'Nice', 'zh-Hans': '很好', 'zh-Hant': '좋아요' });
  assert.equal(r.original, undefined);
});

test('parseAggregateRating reads rating and review count from structured data', () => {
  const jsonLd = JSON.stringify({ '@type': 'VacationRental', aggregateRating: { ratingValue: 4.99, ratingCount: '379' } });
  assert.deepEqual(reviews.parseAggregateRating([jsonLd]), { rating: 4.99, reviewCount: 379 });
  assert.equal(reviews.parseAggregateRating(['not json', '{}']), null);
});
