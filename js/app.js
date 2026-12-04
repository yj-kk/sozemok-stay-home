/* Page bootstrap: picks the language, renders data, wires up the small interactions. */
(function (root) {
  'use strict';

  var core = root.SozemokCore;
  var i18n = root.SozemokI18n;
  var data = root.SozemokData;
  var render = root.SozemokRender;
  var STORAGE_KEY = 'sozemok.lang';
  var COPIED_RESET_MS = 1800;

  var live = root.SozemokLive || { stays: {} };
  var stays = data.STAYS.map(function (stay) { return core.mergeLive(stay, live); });

  var state = { lang: 'en' };

  function t(key) {
    var table = i18n.MESSAGES[state.lang] || i18n.MESSAGES.en;
    return table[key] || i18n.MESSAGES.en[key] || key;
  }

  function readStoredLang() {
    try { return root.localStorage.getItem(STORAGE_KEY); } catch (err) { return null; }
  }

  function storeLang(lang) {
    try { root.localStorage.setItem(STORAGE_KEY, lang); } catch (err) { /* private mode: the choice lasts this visit only */ }
  }

  function initialLang() {
    var fromUrl = new URLSearchParams(root.location.search).get('lang');
    var candidates = [fromUrl, readStoredLang()];
    for (var i = 0; i < candidates.length; i += 1) {
      if (i18n.LANGS.indexOf(candidates[i]) !== -1) return candidates[i];
    }
    return core.resolveLang(root.navigator.language);
  }

  function setHtml(id, html) {
    document.getElementById(id).innerHTML = html;
  }

  var OG_LOCALES = { ko: 'ko_KR', en: 'en_US', 'zh-Hans': 'zh_CN', 'zh-Hant': 'zh_TW' };

  function setMeta(selector, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute('content', value);
  }

  function applyStaticText() {
    document.documentElement.lang = state.lang;
    document.title = t('meta.title');
    setMeta('meta[name="description"]', t('meta.description'));
    setMeta('meta[property="og:title"]', t('meta.title'));
    setMeta('meta[property="og:description"]', t('meta.description'));
    setMeta('meta[property="og:locale"]', OG_LOCALES[state.lang]);
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-links]').forEach(function (el) {
      el.innerHTML = core.linkHandles(t(el.getAttribute('data-i18n-links')));
    });
    document.querySelectorAll('[data-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === state.lang));
    });
    var license = document.getElementById('license');
    license.textContent = core.pickText(data.SITE.license, state.lang);
  }

  /* Show "Show more" only on reviews whose text is actually cut off. */
  function revealMoreButtons() {
    document.querySelectorAll('[data-clamp]').forEach(function (p) {
      var isCut = p.scrollHeight > p.clientHeight + 1;
      p.nextElementSibling.hidden = !isCut;
    });
  }

  function renderAll() {
    applyStaticText();
    setHtml('stay-list', stays.map(function (stay) { return render.stayCard(stay, state.lang, t, live.updatedAt); }).join(''));
    setHtml('feature-list', render.features(data.SITE, state.lang));
    setHtml('note-list', render.notes(data.SITE, state.lang));
    setHtml('location-panel', render.location(data.SITE.location, state.lang, t));
    setHtml('host-panel', render.host(data.SITE, state.lang, t));
    bindGalleries();
    bindAvatarFallbacks();
    root.requestAnimationFrame(revealMoreButtons);
  }

  function setLang(lang) {
    if (i18n.LANGS.indexOf(lang) === -1 || lang === state.lang) return;
    state = Object.assign({}, state, { lang: lang });
    storeLang(lang);
    renderAll();
  }

  function bindGalleries() {
    document.querySelectorAll('[data-gallery]').forEach(function (gallery) {
      var track = gallery.querySelector('.gallery__track');
      var dots = gallery.querySelectorAll('.gallery__dot');
      track.addEventListener('scroll', function () {
        var index = Math.round(track.scrollLeft / track.clientWidth);
        dots.forEach(function (dot, i) { dot.classList.toggle('is-active', i === index); });
      }, { passive: true });
    });
  }

  /* A reviewer photo that fails to load is replaced by the reviewer's initial. */
  function bindAvatarFallbacks() {
    document.querySelectorAll('.avatar img').forEach(function (img) {
      img.addEventListener('error', function () {
        img.parentElement.textContent = img.getAttribute('data-initial');
      }, { once: true });
    });
  }

  function stepGallery(button) {
    var track = button.closest('[data-gallery]').querySelector('.gallery__track');
    var step = Number(button.getAttribute('data-gallery-step'));
    track.scrollBy({ left: step * track.clientWidth, behavior: 'smooth' });
  }

  function toggleReview(button) {
    var text = button.previousElementSibling;
    var isOpen = text.classList.toggle('is-open');
    button.textContent = t(isOpen ? 'reviews.less' : 'reviews.more');
  }

  function copyAddress(button) {
    var address = button.getAttribute('data-copy');
    if (!root.navigator.clipboard) return;
    root.navigator.clipboard.writeText(address).then(function () {
      button.lastChild.textContent = t('location.copied');
      root.setTimeout(function () { button.lastChild.textContent = t('location.copy'); }, COPIED_RESET_MS);
    }, function () {
      button.lastChild.textContent = address;
    });
  }

  var CLICK_HANDLERS = [
    ['[data-lang]', function (el) { setLang(el.getAttribute('data-lang')); }],
    ['[data-gallery-step]', stepGallery],
    ['[data-more]', toggleReview],
    ['[data-copy]', copyAddress]
  ];

  function onClick(event) {
    for (var i = 0; i < CLICK_HANDLERS.length; i += 1) {
      var el = event.target.closest(CLICK_HANDLERS[i][0]);
      if (el) { CLICK_HANDLERS[i][1](el); return; }
    }
  }

  function renderLangSwitch() {
    setHtml('lang-switch', i18n.LANGS.map(function (lang) {
      return '<button type="button" data-lang="' + lang + '" lang="' + lang + '">' + i18n.LANG_NAMES[lang] + '</button>';
    }).join(''));
  }

  function init() {
    state = Object.assign({}, state, { lang: initialLang() });
    renderLangSwitch();
    document.getElementById('year').textContent = data.SITE.year;
    document.getElementById('hero-photo').src = data.STAYS[0].photos[0];
    document.getElementById('hero-photo-2').src = data.STAYS[1].photos[0];
    document.getElementById('hero-rating').textContent = stays.filter(function (stay) { return stay.rating != null; }).map(function (stay) { return stay.rating.toFixed(2); }).join(' · ');
    document.addEventListener('click', onClick);
    root.addEventListener('resize', revealMoreButtons);
    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})(this);
