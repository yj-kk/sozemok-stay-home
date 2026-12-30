/* Pure helpers that turn the page template and site data into one static page per language. No I/O. */
'use strict';

const { createHash } = require('node:crypto');
const core = require('../../js/core.js');
const i18n = require('../../js/i18n.js');
const render = require('../../js/render.js');

const SITE_URL = 'https://www.sozemokstay.com';
const PAGE_PATHS = { ko: '/', en: '/en/', 'zh-Hans': '/zh-hans/', 'zh-Hant': '/zh-hant/' };
/* The host's recommended places (scripts/lib/guide.js). */
const GUIDE_PATHS = { ko: '/guide/', en: '/en/guide/', 'zh-Hans': '/zh-hans/guide/', 'zh-Hant': '/zh-hant/guide/' };
/* The host's 3-day course (scripts/lib/course.js). */
const COURSE_PATHS = Object.fromEntries(Object.entries(GUIDE_PATHS).map(([lang, path]) => [lang, `${path}east-jeju-3-days/`]));
/* What guests say (scripts/lib/reviews-page.js). */
const REVIEWS_PATHS = Object.fromEntries(Object.entries(PAGE_PATHS).map(([lang, path]) => [lang, `${path}reviews/`]));
const LODGING_ID = `${SITE_URL}/#lodging`;
const OG_LOCALES = { ko: 'ko_KR', en: 'en_US', 'zh-Hans': 'zh_CN', 'zh-Hant': 'zh_TW' };
const OG_IMAGE_WIDTH = 1200;
const ASSET_VERSION_LENGTH = 10;
const ASSET_LINK = /(href|src)="(\/(?:css|js)\/[^"?]+)"/g;
const TOKEN = /\{\{(?:(t|links):)?([\w.-]+)\}\}/g;
const esc = core.escapeHtml;

function translator(lang) {
  const table = i18n.MESSAGES[lang];
  if (!table) throw new Error(`Unknown language: ${lang}`);
  return (key) => {
    const text = table[key] != null ? table[key] : i18n.MESSAGES.en[key];
    if (text == null) throw new Error(`Missing message "${key}" for ${lang}`);
    return text;
  };
}

function pageUrl(lang, paths = PAGE_PATHS) {
  return SITE_URL + paths[lang];
}

function postalAddress(lang, loc) {
  return {
    '@type': 'PostalAddress',
    streetAddress: lang === 'ko' ? loc.address : loc.addressEn,
    addressRegion: lang === 'ko' ? '제주특별자치도' : 'Jeju-do',
    addressCountry: 'KR'
  };
}

/* Replaces {{name}}, {{t:key}} (escaped message) and {{links:key}} (message with @handles linked). */
function fillTemplate(template, values, t) {
  return template.replace(TOKEN, (match, kind, name) => {
    if (kind === 't') return esc(t(name));
    if (kind === 'links') return core.linkHandles(t(name));
    if (!Object.prototype.hasOwnProperty.call(values, name)) throw new Error(`No value for template token ${match}`);
    return values[name];
  });
}

function largePhoto(url) {
  return url.replace(/im_w=\d+/, `im_w=${OG_IMAGE_WIDTH}`);
}

function stayAccommodation(stay, t, lang, { beds, location: loc }) {
  return {
    '@type': 'Accommodation',
    name: core.format(t('stay.name'), { n: stay.number }),
    url: core.airbnbPage(stay),
    sameAs: [stay.shortUrl, stay.airbnbUrl],
    address: postalAddress(lang, loc),
    image: stay.photos.map(largePhoto),
    occupancy: { '@type': 'QuantitativeValue', maxValue: stay.specs.guests },
    numberOfBedrooms: stay.specs.bedrooms,
    numberOfBathroomsTotal: stay.specs.baths,
    bed: beds.map((bed) => ({ '@type': 'BedDetails', typeOfBed: bed.type, numberOfBeds: bed.count }))
  };
}

/* schema.org description of the place, in the page's language. */
function lodgingData(lang, t, site, stays) {
  const loc = site.location;
  return {
    '@type': 'LodgingBusiness',
    '@id': LODGING_ID,
    name: t('meta.title').split(/[｜|]/)[0].trim(),
    alternateName: ['Sozemok Stay', '소제목스테이', '小济木民宿', '小濟木民宿'],
    description: t('meta.description'),
    url: pageUrl(lang),
    image: stays.map((stay) => largePhoto(stay.photos[0])),
    address: postalAddress(lang, loc),
    geo: { '@type': 'GeoCoordinates', latitude: loc.lat, longitude: loc.lng },
    hasMap: core.mapLinks(loc).google,
    sameAs: stays.flatMap((stay) => [core.airbnbPage(stay), stay.shortUrl, stay.airbnbUrl]).concat([
      `https://www.instagram.com/${site.instagram}/`,
      site.kakaoChannel
    ]),
    amenityFeature: site.features.map((feature) => ({
      '@type': 'LocationFeatureSpecification',
      name: core.pickText(feature.title, lang),
      value: true
    })),
    checkinTime: site.checkin,
    checkoutTime: site.checkout,
    petsAllowed: false,
    knowsLanguage: ['ko', 'en'],
    containsPlace: stays.map((stay) => stayAccommodation(stay, t, lang, site))
  };
}

/* items: [{ q, a }] with a text per language. */
function faqData(lang, items, url) {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    inLanguage: lang,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: core.pickText(item.q, lang),
      acceptedAnswer: { '@type': 'Answer', text: core.plainText(core.pickText(item.a, lang)) }
    }))
  };
}

function structuredData(lang, t, site, stays) {
  return { '@context': 'https://schema.org', '@graph': [lodgingData(lang, t, site, stays), faqData(lang, site.faq, pageUrl(lang))] };
}

/* JSON inside <script> must not contain "</" or it could close the tag early. */
function jsonForScript(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/* Title, search, language and sharing tags. paths: where this page lives in each language. */
function headTags({ lang, paths, title, description, image, data }) {
  const url = pageUrl(lang, paths);
  const alternates = i18n.LANGS.map((code) => `  <link rel="alternate" hreflang="${code}" href="${pageUrl(code, paths)}">`)
    .concat([`  <link rel="alternate" hreflang="x-default" href="${pageUrl('ko', paths)}">`]);
  return [
    `  <title>${esc(title)}</title>`,
    `  <meta name="description" content="${esc(description)}">`,
    '  <meta name="theme-color" content="#ffffff">',
    `  <link rel="canonical" href="${url}">`,
    ...alternates,
    '  <meta property="og:type" content="website">',
    '  <meta property="og:site_name" content="Sozemok Stay">',
    `  <meta property="og:title" content="${esc(title)}">`,
    `  <meta property="og:description" content="${esc(description)}">`,
    `  <meta property="og:url" content="${url}">`,
    `  <meta property="og:locale" content="${OG_LOCALES[lang]}">`,
    `  <meta property="og:image" content="${esc(largePhoto(image))}">`,
    '  <meta name="twitter:card" content="summary_large_image">',
    `  <script type="application/ld+json">${jsonForScript(data)}</script>`
  ].join('\n');
}

function heroRating(stays) {
  return stays.filter((stay) => stay.rating != null).map((stay) => stay.rating.toFixed(2)).join(' · ');
}

/* Builds the full HTML of one language's page. */
function renderPage({ lang, template, site, staysData, live, guidePreview = '', reviewsLink = '', assetVersions = {} }) {
  const t = translator(lang);
  const stays = staysData.map((stay) => core.mergeLive(stay, live));
  const values = {
    lang,
    clickLogUrl: esc(site.clickLogUrl || ''),
    head: headTags({
      lang,
      paths: PAGE_PATHS,
      title: t('meta.title'),
      description: t('meta.description'),
      image: stays[0].photos[0],
      data: structuredData(lang, t, site, stays)
    }),
    guideHref: GUIDE_PATHS[lang],
    guidePreview,
    reviewsLink,
    langSwitch: render.langSwitch(lang, PAGE_PATHS),
    heroPhoto1: esc(stays[0].photos[0]),
    heroPhoto2: esc(stays[1].photos[0]),
    heroAlt1: esc(core.format(t('stay.name'), { n: stays[0].number })),
    heroAlt2: esc(core.format(t('stay.name'), { n: stays[1].number })),
    heroRating: esc(heroRating(stays)),
    compareStays: render.compareStays(stays, lang, t),
    stays: stays.map((stay) => render.stayCard(stay, lang, t, live.updatedAt)).join(''),
    features: render.features(site, lang),
    notes: render.notes(site, lang),
    faq: render.faq(site, lang),
    location: render.location(site.location, lang, t),
    host: render.host(site, lang, t),
    year: esc(site.year),
    license: esc(core.pickText(site.license, lang))
  };
  return versionAssets(fillTemplate(template, values, t), assetVersions);
}

/* Short fingerprint of a file's content: it changes only when the file does. */
function assetVersion(content) {
  return createHash('sha256').update(content).digest('hex').slice(0, ASSET_VERSION_LENGTH);
}

/* Adds ?v=<version> to /css and /js links that have a version, so browsers fetch them again after a change. */
function versionAssets(html, versions) {
  return html.replace(ASSET_LINK, (match, attr, path) =>
    (versions[path] ? `${attr}="${path}?v=${versions[path]}"` : match));
}

/* Where each page is written, relative to the site root. */
function pageFile(lang, paths = PAGE_PATHS) {
  return paths[lang].slice(1) + 'index.html';
}

function sitemapUrls(paths, lastmod) {
  const alternates = i18n.LANGS.map((code) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${pageUrl(code, paths)}"/>`).join('\n');
  return i18n.LANGS.map((lang) => [
    '  <url>',
    `    <loc>${pageUrl(lang, paths)}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    alternates,
    '  </url>'
  ].join('\n')).join('\n');
}

/* guideLastmod, courseLastmod, reviewsLastmod: when those pages last changed; pages without a date are left out. */
function sitemap(lastmod, guideLastmod, courseLastmod, reviewsLastmod) {
  const urls = [sitemapUrls(PAGE_PATHS, lastmod)]
    .concat(guideLastmod ? [sitemapUrls(GUIDE_PATHS, guideLastmod)] : [])
    .concat(courseLastmod ? [sitemapUrls(COURSE_PATHS, courseLastmod)] : [])
    .concat(reviewsLastmod ? [sitemapUrls(REVIEWS_PATHS, reviewsLastmod)] : []).join('\n');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    urls + '\n</urlset>\n';
}

/* Search engines and AI assistants are all welcome. */
function robots() {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    ''
  ].join('\n');
}

module.exports = {
  SITE_URL,
  PAGE_PATHS,
  GUIDE_PATHS,
  COURSE_PATHS,
  REVIEWS_PATHS,
  LODGING_ID,
  lodgingData,
  faqData,
  headTags,
  translator,
  fillTemplate,
  structuredData,
  renderPage,
  assetVersion,
  versionAssets,
  pageFile,
  pageUrl,
  sitemap,
  robots
};
