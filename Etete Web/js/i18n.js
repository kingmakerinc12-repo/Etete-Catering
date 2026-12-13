(function (global) {
  'use strict';

  var STORAGE_KEY = 'etete_lang';
  var SUPPORTED_LANGS = ['en', 'am'];
  var state = {
    lang: 'en',
    dictionaries: {}
  };

  function getNestedValue(obj, path) {
    if (!obj || !path) return undefined;
    var parts = path.split('.');
    var current = obj;
    for (var i = 0; i < parts.length; i++) {
      if (current == null || typeof current !== 'object') {
        return undefined;
      }
      current = current[parts[i]];
    }
    return current;
  }

  function loadDictionary(lang) {
    if (state.dictionaries[lang]) {
      return Promise.resolve(state.dictionaries[lang]);
    }
    return fetch('locales/' + lang + '.json')
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Failed to load locale: ' + lang);
        }
        return response.json();
      })
      .then(function (data) {
        state.dictionaries[lang] = data;
        return data;
      });
  }

  function t(key, fallback) {
    var dict = state.dictionaries[state.lang] || state.dictionaries.en;
    var value = getNestedValue(dict, key);
    if (typeof value === 'string') {
      return value;
    }
    return fallback !== undefined ? fallback : key;
  }

  function applyTranslations() {
    var titleText = t('meta.title');
    if (titleText && titleText !== 'meta.title') {
      document.title = titleText;
    }

    var textNodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < textNodes.length; i++) {
      var key = textNodes[i].getAttribute('data-i18n');
      var translated = t(key, null);
      if (translated !== null) {
        textNodes[i].textContent = translated;
      }
    }

    var placeholderNodes = document.querySelectorAll('[data-i18n-placeholder]');
    for (var j = 0; j < placeholderNodes.length; j++) {
      var pKey = placeholderNodes[j].getAttribute('data-i18n-placeholder');
      var pText = t(pKey, null);
      if (pText !== null) {
        placeholderNodes[j].setAttribute('placeholder', pText);
      }
    }

    var altNodes = document.querySelectorAll('[data-i18n-alt]');
    for (var k = 0; k < altNodes.length; k++) {
      var aKey = altNodes[k].getAttribute('data-i18n-alt');
      var aText = t(aKey, null);
      if (aText !== null) {
        altNodes[k].setAttribute('alt', aText);
      }
    }

    var ariaNodes = document.querySelectorAll('[data-i18n-aria-label]');
    for (var m = 0; m < ariaNodes.length; m++) {
      var arKey = ariaNodes[m].getAttribute('data-i18n-aria-label');
      var arText = t(arKey, null);
      if (arText !== null) {
        ariaNodes[m].setAttribute('aria-label', arText);
      }
    }

    var titleNodes = document.querySelectorAll('[data-i18n-title]');
    for (var n = 0; n < titleNodes.length; n++) {
      var tKey = titleNodes[n].getAttribute('data-i18n-title');
      var tText = t(tKey, null);
      if (tText !== null) {
        titleNodes[n].setAttribute('title', tText);
      }
    }
  }

  function updateLanguageButtons(lang) {
    var enBtn = document.getElementById('lang-btn-en');
    var amBtn = document.getElementById('lang-btn-am');

    if (enBtn) {
      var isEn = lang === 'en';
      enBtn.classList.toggle('is-active', isEn);
      enBtn.setAttribute('aria-pressed', String(isEn));
    }

    if (amBtn) {
      var isAm = lang === 'am';
      amBtn.classList.toggle('is-active', isAm);
      amBtn.setAttribute('aria-pressed', String(isAm));
    }
  }

  function setLanguage(lang) {
    var nextLang = SUPPORTED_LANGS.indexOf(lang) !== -1 ? lang : 'en';
    var scrollX = window.scrollX;
    var scrollY = window.scrollY;

    return loadDictionary(nextLang).then(function () {
      state.lang = nextLang;
      document.documentElement.lang = nextLang;

      try {
        localStorage.setItem(STORAGE_KEY, nextLang);
      } catch (e) {
        // Ignore storage restrictions
      }

      applyTranslations();
      updateLanguageButtons(nextLang);

      document.dispatchEvent(new CustomEvent('etete:languagechange', {
        detail: { lang: nextLang }
      }));

      window.scrollTo(scrollX, scrollY);
      return nextLang;
    });
  }

  function init() {
    var savedLang = 'en';
    try {
      var stored = localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED_LANGS.indexOf(stored) !== -1) {
        savedLang = stored;
      }
    } catch (e) {
      // Ignore storage restrictions
    }

    var switchers = document.querySelectorAll('[data-lang-switch]');
    for (var i = 0; i < switchers.length; i++) {
      switchers[i].addEventListener('click', function (event) {
        var targetLang = event.currentTarget.getAttribute('data-lang-switch');
        setLanguage(targetLang);
      });
    }

    return loadDictionary('en')
      .then(function () {
        if (savedLang !== 'en') {
          return setLanguage(savedLang);
        }
        state.lang = 'en';
        document.documentElement.lang = 'en';
        applyTranslations();
        updateLanguageButtons('en');
        return 'en';
      });
  }

  global.EteteI18n = {
    init: init,
    setLanguage: setLanguage,
    getLanguage: function () { return state.lang; },
    t: t
  };
})(window);
