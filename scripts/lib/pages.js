/* Pure helpers that turn the page template and site data into one static page per language. No I/O. */
'use strict';

const { createHash } = require('node:crypto');
const core = require('../../js/core.js');
const i18n = require('../../js/i18n.js');
const render = require('../../js/render.js');

const SITE_URL = 'https://www.sozemokstay.com';
const PAGE_PATHS = { ko: '/', en: '/en/', 'zh-Hans': '/zh-hans/', 'zh-Hant': '/zh-hant/' };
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

function pageUrl(lang) {
  return SITE_URL + PAGE_PATHS[lang];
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

function stayAccommodation(stay, t) {
  return {
    '@type': 'Accommodation',
    name: core.format(t('stay.name'), { n: stay.number }),
    url: stay.airbnbUrl,
    image: stay.photos.map(largePhoto),
    occupancy: { '@type': 'QuantitativeValue', maxValue: stay.specs.guests },
    numberOfBedrooms: stay.specs.bedrooms,
    numberOfBathroomsTotal: stay.specs.baths,
    bed: { '@type': 'BedDetails', numberOfBeds: stay.specs.beds }
  };
}

/* schema.org description of the place and its FAQ, in the page's language. */
function structuredData(lang, t, site, stays) {
  const loc = site.location;
  const lodging = {
    '@type': 'LodgingBusiness',
    '@id': `${SITE_URL}/#lodging`,
    name: t('meta.title').split(/[｜|]/)[0].trim(),
    alternateName: ['Sozemok Stay', '소제목스테이', '小济木民宿', '小濟木民宿'],
    description: t('meta.description'),
    url: pageUrl(lang),
    image: stays.map((stay) => largePhoto(stay.photos[0])),
    address: {
      '@type': 'PostalAddress',
      streetAddress: lang === 'ko' ? loc.address : loc.addressEn,
      addressRegion: lang === 'ko' ? '제주특별자치도' : 'Jeju-do',
      addressCountry: 'KR'
    },
    geo: { '@type': 'GeoCoordinates', latitude: loc.lat, longitude: loc.lng },
    hasMap: core.mapLinks(loc).google,
    sameAs: stays.map((stay) => stay.airbnbUrl).concat([
      `https://www.instagram.com/${site.instagram}/`,
      site.kakaoChannel
    ]),
    amenityFeature: site.features.map((feature) => ({
      '@type': 'LocationFeatureSpecification',
      name: core.pickText(feature.title, lang),
      value: true
    })),
    petsAllowed: false,
    knowsLanguage: ['ko', 'en'],
    containsPlace: stays.map((stay) => stayAccommodation(stay, t))
  };
  const faqPage = {
    '@type': 'FAQPage',
    '@id': `${pageUrl(lang)}#faq`,
    inLanguage: lang,
    mainEntity: site.faq.map((item) => ({
      '@type': 'Question',
      name: core.pickText(item.q, lang),
      acceptedAnswer: { '@type': 'Answer', text: core.pickText(item.a, lang) }
    }))
  };
  return { '@context': 'https://schema.org', '@graph': [lodging, faqPage] };
}

/* JSON inside <script> must not contain "</" or it could close the tag early. */
function jsonForScript(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function headHtml(lang, t, site, stays) {
  const url = pageUrl(lang);
  const image = largePhoto(stays[0].photos[0]);
  const alternates = i18n.LANGS.map((code) => `  <link rel="alternate" hreflang="${code}" href="${pageUrl(code)}">`)
    .concat([`  <link rel="alternate" hreflang="x-default" href="${pageUrl('ko')}">`]);
  return [
    `  <title>${esc(t('meta.title'))}</title>`,
    `  <meta name="description" content="${esc(t('meta.description'))}">`,
    '  <meta name="theme-color" content="#ffffff">',
    `  <link rel="canonical" href="${url}">`,
    ...alternates,
    '  <meta property="og:type" content="website">',
    '  <meta property="og:site_name" content="Sozemok Stay">',
    `  <meta property="og:title" content="${esc(t('meta.title'))}">`,
    `  <meta property="og:description" content="${esc(t('meta.description'))}">`,
    `  <meta property="og:url" content="${url}">`,
    `  <meta property="og:locale" content="${OG_LOCALES[lang]}">`,
    `  <meta property="og:image" content="${esc(image)}">`,
    '  <meta name="twitter:card" content="summary_large_image">',
    `  <script type="application/ld+json">${jsonForScript(structuredData(lang, t, site, stays))}</script>`
  ].join('\n');
}

function heroRating(stays) {
  return stays.filter((stay) => stay.rating != null).map((stay) => stay.rating.toFixed(2)).join(' · ');
}

/* Builds the full HTML of one language's page. */
function renderPage({ lang, template, site, staysData, live, assetVersions = {} }) {
  const t = translator(lang);
  const stays = staysData.map((stay) => core.mergeLive(stay, live));
  const values = {
    lang,
    clickLogUrl: esc(site.clickLogUrl || ''),
    head: headHtml(lang, t, site, stays),
    langSwitch: render.langSwitch(lang, PAGE_PATHS),
    heroPhoto1: esc(stays[0].photos[0]),
    heroPhoto2: esc(stays[1].photos[0]),
    heroAlt1: esc(core.format(t('stay.name'), { n: stays[0].number })),
    heroAlt2: esc(core.format(t('stay.name'), { n: stays[1].number })),
    heroRating: esc(heroRating(stays)),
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
function pageFile(lang) {
  return PAGE_PATHS[lang].slice(1) + 'index.html';
}

function sitemap(lastmod) {
  const alternates = i18n.LANGS.map((code) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${pageUrl(code)}"/>`).join('\n');
  const urls = i18n.LANGS.map((lang) => [
    '  <url>',
    `    <loc>${pageUrl(lang)}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    alternates,
    '  </url>'
  ].join('\n')).join('\n');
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
