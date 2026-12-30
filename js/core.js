/* Pure helpers shared by the page and the tests. No DOM access here. */
(function (root) {
  'use strict';

  var DEFAULT_LANG = 'en';
  var FALLBACK_ORDER = ['ko', 'en'];
  var TRADITIONAL_REGIONS = ['tw', 'hk', 'mo', 'hant'];

  function resolveLang(locale) {
    var tag = String(locale || '').toLowerCase();
    if (tag.indexOf('ko') === 0) return 'ko';
    if (tag.indexOf('en') === 0) return 'en';
    if (tag.indexOf('zh') !== 0) return DEFAULT_LANG;
    var parts = tag.split(/[-_]/);
    var isTraditional = parts.some(function (part) {
      return TRADITIONAL_REGIONS.indexOf(part) !== -1;
    });
    return isTraditional ? 'zh-Hant' : 'zh-Hans';
  }

  function format(template, values) {
    return String(template).replace(/\{(\w+)\}/g, function (match, key) {
      return values && Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match;
    });
  }

  var HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function escapeHtml(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (ch) {
      return HTML_ESCAPES[ch];
    });
  }

  /* Text in the requested language, else Korean, else English, else whatever exists. */
  function pickText(texts, lang) {
    if (!texts) return '';
    var order = [lang].concat(FALLBACK_ORDER);
    for (var i = 0; i < order.length; i += 1) {
      if (texts[order[i]]) return texts[order[i]];
    }
    var keys = Object.keys(texts);
    return keys.length ? texts[keys[0]] : '';
  }

  var EMBED_ZOOM = 14;

  /*
   * place: { address?, query, lat?, lng?, label? }
   * An exact address wins; otherwise coordinates (Airbnb only publishes an approximate point);
   * Naver has no stable coordinate link, so it always searches by address or query.
   */
  function mapLinks(place) {
    var search = encodeURIComponent(place.address || place.query);
    var naver = 'https://map.naver.com/p/search/' + search;
    var hasCoords = !place.address && place.lat != null && place.lng != null;
    if (!hasCoords) {
      return {
        google: 'https://www.google.com/maps/search/?api=1&query=' + search,
        naver: naver,
        kakao: 'https://map.kakao.com/link/search/' + search,
        embed: 'https://www.google.com/maps?q=' + search + '&output=embed'
      };
    }
    var point = place.lat + ',' + place.lng;
    return {
      google: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(point),
      naver: naver,
      kakao: 'https://map.kakao.com/link/map/' + encodeURIComponent(place.label || place.query) + ',' + point,
      embed: 'https://www.google.com/maps?q=' + point + '&z=' + EMBED_ZOOM + '&output=embed'
    };
  }

  /* null when the review is shown as written, else which language it was translated from. */
  function translationNote(review, lang) {
    var shown = review.text && review.text[lang];
    var isOriginal = review.originalLang === lang || (shown && shown === review.text[review.originalLang]);
    return isOriginal ? null : { from: review.originalLang };
  }

  /* A new stay object with the latest rating, review count and reviews from the generated live data. */
  function mergeLive(stay, live) {
    var latest = live && live.stays && live.stays[stay.id];
    return Object.assign({ reviews: [] }, stay, latest || {});
  }

  /* Airbnb's own address of a listing: the one search engines index. Airbnb hides addresses with ?locale= from them. */
  function airbnbPage(stay) {
    return stay.roomId ? 'https://www.airbnb.com/rooms/' + stay.roomId : stay.airbnbUrl;
  }

  var AIRBNB_LOCALES = { 'zh-Hans': 'zh', 'zh-Hant': 'zh-TW' };

  /* Korean visitors get the host's own short link, English ones the indexed page; Chinese ones open it in their language. */
  function airbnbLink(stay, lang) {
    if (lang === 'ko' || !stay.roomId) return stay.airbnbUrl;
    var locale = AIRBNB_LOCALES[lang];
    return airbnbPage(stay) + (locale ? '?locale=' + locale : '');
  }

  /* The message an Airbnb button sends to the click log sheet (tools/click-log/Code.gs), or null. */
  function clickMessage(data, lang) {
    if (!data || !data.stay || !data.track) return null;
    return JSON.stringify({ stay: String(data.stay), lang: lang, button: data.track });
  }

  var INTL_LOCALES = { ko: 'ko-KR', en: 'en-US', 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW' };

  /* '2026-11' -> '2026년 11월' / 'November 2026' / '2026年11月'. Unparseable input is returned as is. */
  function formatMonth(yearMonth, lang) {
    var match = /^(\d{4})-(\d{2})$/.exec(yearMonth);
    if (!match) return yearMonth;
    var date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1));
    return new Intl.DateTimeFormat(INTL_LOCALES[lang] || 'en-US', { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(date);
  }

  /* Escapes text, then turns each @handle into a link to that Instagram account. */
  function linkHandles(text) {
    return escapeHtml(text).replace(/@([A-Za-z0-9_.]+[A-Za-z0-9_])/g, function (match, handle) {
      return '<a class="link" href="https://www.instagram.com/' + handle + '/" target="_blank" rel="noopener">' + match + '</a>';
    });
  }

  var TEXT_LINK = /\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g;

  /* Like linkHandles, and also turns [label](https://...) into a link. */
  function linkText(text) {
    return linkHandles(text).replace(TEXT_LINK, '<a class="link" href="$2" target="_blank" rel="noopener">$1</a>');
  }

  /* The same text without markup: 'label (https://...)'. */
  function plainText(text) {
    return String(text).replace(TEXT_LINK, function (match, label, url) {
      return url === 'https://' + label ? label : label + ' (' + url + ')';
    });
  }

  var api = {
    airbnbPage: airbnbPage,
    linkText: linkText,
    plainText: plainText,
    linkHandles: linkHandles,
    airbnbLink: airbnbLink,
    clickMessage: clickMessage,
    formatMonth: formatMonth,
    translationNote: translationNote,
    mergeLive: mergeLive,
    resolveLang: resolveLang,
    format: format,
    escapeHtml: escapeHtml,
    pickText: pickText,
    mapLinks: mapLinks
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SozemokCore = api;
})(this);
