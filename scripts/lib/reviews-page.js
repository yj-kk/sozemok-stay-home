/* Pure helpers for the review pages. No I/O. Ratings are shown as text only: Google does not allow
 * review stars in search results for reviews a business publishes about itself, so none are marked up. */
'use strict';

const core = require('../../js/core.js');
const { LANGS } = require('../../js/i18n.js');
const { icon } = require('../../js/icons.js');
const render = require('../../js/render.js');
const { READ, THEME_GROUPS, THEMES, REVIEWS_FAQ, REVIEWS_TEXT } = require('../../data/reviews-text.js');
const guide = require('./guide.js');
const pages = require('./pages.js');

const esc = core.escapeHtml;

/* The numbers used in the texts: Airbnb's for each stay, and this page's own counts. */
function numbers(stays) {
  const perStay = stays.flatMap((stay) => {
    if (stay.rating == null || stay.reviewCount == null) throw new Error(`${stay.id} has no rating for the review page`);
    return [[`rating${stay.number}`, stay.rating.toFixed(2)], [`count${stay.number}`, stay.reviewCount]];
  });
  const themes = THEMES.map((theme) => [theme.id, theme.count]);
  return Object.fromEntries([...perStay, ...themes, ['sum', guide.reviewTotal(stays)],
    ['percent', Math.floor((READ.five / READ.total) * 100)]]);
}

function wording(lang, stays) {
  const values = numbers(stays);
  const month = core.formatMonth(READ.date.slice(0, 7), lang);
  return (key, extra = {}) => core.format(REVIEWS_TEXT[key][lang], { ...values, month, ...extra });
}

function faqItems(stays) {
  const values = numbers(stays);
  const fill = (text) => Object.fromEntries(LANGS.map((lang) => [lang, core.format(text[lang], values)]));
  return REVIEWS_FAQ.map((item) => ({ q: item.q, a: fill(item.a) }));
}

/* The headline numbers, each as name, number and note; a stay's card leads to its latest reviews. */
function statCards(stays, lang, t, w) {
  const { sum, percent } = numbers(stays);
  const orMore = `<span class="stats__plus" role="img" aria-label="${esc(w('orMore'))}">${icon('plus')}</span>`;
  const card = (name, value, note, mark = '') => `<span class="stats__name">${esc(name)}</span><strong>${esc(value)}${mark}</strong>` +
    `<span class="stats__note">${esc(note)}</span>`;
  const stayCards = stays.map((stay) => `<li><a href="#${esc(stay.id)}">${card(core.format(t('stay.name'), { n: stay.number }),
    `★ ${stay.rating.toFixed(2)}`, w('statStayNote', { count: stay.reviewCount }))}</a></li>`);
  return [`<li>${card(w('statAll'), sum, w('statAllNote'), orMore)}</li>`,
    `<li>${card(w('statFive'), `${percent}%`, w('statFiveNote'))}</li>`, ...stayCards].join('');
}

function themeCard(theme, lang, w) {
  const link = theme.link === 'guide' ? `<p class="place__links"><a href="${pages.GUIDE_PATHS[lang]}">${esc(w('guide'))}</a></p>` : '';
  return `<li class="place"><p class="theme__count">${esc(w('count', { n: theme.count }))}</p><h4>${esc(theme.title[lang])}</h4>` +
    `<p class="place__text">${esc(theme.text[lang])}</p>${link}</li>`;
}

function themeGroup(group, lang, w) {
  return `<h3 class="theme-group" id="${esc(group.id)}">${esc(group.title[lang])}</h3>` +
    `<ul class="places places--themes">${group.themes.map((theme) => themeCard(theme, lang, w)).join('')}</ul>`;
}

/* The same newest reviews as on the home page, with the button to all of them on Airbnb. */
function latestReviews(stay, lang, t, w, updatedAt) {
  const name = core.format(t('stay.name'), { n: stay.number });
  return `<section class="section section--line" id="${esc(stay.id)}"><div class="container">` +
    `<div class="section__head"><h2>${esc(w('latest', { stay: name }))}</h2></div>` +
    render.reviewsBlock(stay, lang, t, updatedAt) +
    render.externalLink(core.airbnbLink(stay, lang), 'btn btn--outline latest__all',
      icon('airbnb') + esc(core.format(t('reviews.all'), { n: stay.reviewCount })), { button: 'reviews', stay: stay.number }) +
    '</div></section>';
}

function structuredData(lang, t, g, w, site, stays) {
  const url = pages.pageUrl(lang, pages.REVIEWS_PATHS);
  const page = {
    '@type': 'WebPage',
    '@id': url,
    url,
    name: w('title'),
    description: w('description'),
    inLanguage: lang,
    publisher: { '@id': pages.LODGING_ID },
    about: { '@id': pages.LODGING_ID }
  };
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: g('home'), item: pages.pageUrl(lang) },
      { '@type': 'ListItem', position: 2, name: w('here'), item: url }
    ]
  };
  return { '@context': 'https://schema.org', '@graph': [page, breadcrumb, pages.faqData(lang, faqItems(stays), url), pages.lodgingData(lang, t, site, stays)] };
}

/* The themes as text for llms.txt, in English. */
function llmsLines(stays) {
  const lang = 'en';
  const w = wording(lang, stays);
  return [`## ${w('heading')}`, '',
    ...LANGS.map((code) => `- [${wording(code, stays)('title')}](${pages.pageUrl(code, pages.REVIEWS_PATHS)})`), '',
    w('method'), '',
    ...THEME_GROUPS.flatMap((group) => [`### ${group.title[lang]}`, '',
      ...group.themes.map((theme) => `- ${theme.title[lang]} (${w('count', { n: theme.count })}): ${theme.text[lang]}`), '']),
    ...faqItems(stays).map((item) => `- **${item.q[lang]}** ${item.a[lang]}`)];
}

/* Builds the full HTML of one language's review page. */
function renderReviews({ lang, template, site, stays, updatedAt, assetVersions = {} }) {
  const t = pages.translator(lang);
  const g = guide.wording(lang);
  const w = wording(lang, stays);
  const own = Object.fromEntries(['here', 'eyebrow', 'heading', 'themes', 'method', 'bookTitle', 'bookText'].map((key) => [`r.${key}`, esc(w(key))]));
  const shared = Object.fromEntries(['home', 'faq.title'].map((key) => [`g.${key}`, esc(g(key))]));
  const values = {
    ...own,
    ...shared,
    lang,
    head: pages.headTags({
      lang,
      paths: pages.REVIEWS_PATHS,
      title: w('title'),
      description: w('description'),
      image: stays[0].photos[0],
      data: structuredData(lang, t, g, w, site, stays)
    }),
    homeHref: pages.PAGE_PATHS[lang],
    guideHref: pages.GUIDE_PATHS[lang],
    clickLogUrl: esc(site.clickLogUrl || ''),
    lead: guide.linkStayName(esc(w('lead')), lang, g),
    langSwitch: render.langSwitch(lang, pages.REVIEWS_PATHS),
    stats: statCards(stays, lang, t, w),
    themes: THEME_GROUPS.map((group) => themeGroup(group, lang, w)).join(''),
    latest: stays.map((stay) => latestReviews(stay, lang, t, w, updatedAt)).join('\n'),
    faq: render.faq({ faq: faqItems(stays) }, lang),
    siteLink: guide.siteLink(lang),
    stayLinks: guide.stayLinks(lang, t, stays),
    year: esc(site.year),
    license: esc(core.pickText(site.license, lang))
  };
  return pages.versionAssets(pages.fillTemplate(template, values, t), assetVersions);
}

module.exports = { numbers, renderReviews, llmsLines };
