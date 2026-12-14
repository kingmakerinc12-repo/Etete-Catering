(function (global) {
  'use strict';

  var siteConfig = null;

  function getLang() {
    return global.EteteI18n ? global.EteteI18n.getLanguage() : 'en';
  }

  function t(key, fallback) {
    return global.EteteI18n ? global.EteteI18n.t(key, fallback) : fallback;
  }

  function applySiteConfig() {
    if (!siteConfig) return;
    var lang = getLang();
    var company = siteConfig.company || {};
    var assets = siteConfig.assets || {};

    // Brand & visual assets
    if (assets.logo) {
      var headerLogo = document.getElementById('header-logo');
      var footerLogo = document.getElementById('footer-logo');
      if (headerLogo) headerLogo.src = assets.logo;
      if (footerLogo) footerLogo.src = assets.logo;
    }
    if (assets.heroImage) {
      var heroVisual = document.getElementById('hero-visual');
      if (heroVisual) heroVisual.src = assets.heroImage;
    }
    if (assets.aboutImage) {
      var aboutVisual = document.getElementById('about-visual');
      if (aboutVisual) aboutVisual.src = assets.aboutImage;
    }

    // Contact details
    var phoneLink = document.getElementById('contact-phone-link');
    var footerPhone = document.getElementById('footer-phone');
    if (phoneLink && company.phoneDisplay) {
      phoneLink.textContent = company.phoneDisplay;
      if (company.phoneHref) phoneLink.href = company.phoneHref;
    }
    if (footerPhone && company.phoneDisplay) {
      footerPhone.textContent = company.phoneDisplay;
    }

    var emailLink = document.getElementById('contact-email-link');
    if (emailLink && company.email) {
      emailLink.textContent = company.email;
      emailLink.href = 'mailto:' + company.email;
    }

    var hqEl = document.getElementById('contact-hq-address');
    if (hqEl) {
      hqEl.textContent = lang === 'am' ? company.hqAddressAm : company.hqAddressEn;
    }

    var hoursText = lang === 'am' ? company.hoursAm : company.hoursEn;
    var contactHours = document.getElementById('contact-hours');
    var footerHours = document.getElementById('footer-hours');
    if (contactHours && hoursText) contactHours.textContent = hoursText;
    if (footerHours && hoursText) footerHours.textContent = hoursText;

    // Sample Daily Menu
    renderSampleMenu(siteConfig.sampleMenu || []);
  }

  function renderSampleMenu(items) {
    var listEl = document.getElementById('sample-menu-list');
    if (!listEl) return;

    var lang = getLang();
    listEl.innerHTML = '';
    var fragment = document.createDocumentFragment();

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var li = document.createElement('li');
      li.className = 'menu-item';

      var nameSpan = document.createElement('span');
      nameSpan.className = 'type-body-sm';
      nameSpan.textContent = lang === 'am' ? item.nameAm : item.nameEn;

      var priceSpan = document.createElement('span');
      priceSpan.className = 'type-label-md menu-item-price tabular-nums';
      priceSpan.textContent = lang === 'am' ? item.priceAm : item.priceEn;

      li.appendChild(nameSpan);
      li.appendChild(priceSpan);
      fragment.appendChild(li);
    }

    listEl.appendChild(fragment);
  }

  function initMobileMenu() {
    var toggleBtn = document.getElementById('mobile-menu-toggle');
    var drawer = document.getElementById('mobile-nav-drawer');
    var icon = document.getElementById('mobile-menu-icon');

    if (!toggleBtn || !drawer || !icon) return;

    function syncMenuButtonLabel(isOpen) {
      var labelKey = isOpen ? 'a11y.closeMenu' : 'a11y.openMenu';
      var fallback = isOpen ? 'Close navigation menu' : 'Open navigation menu';
      toggleBtn.setAttribute('aria-label', t(labelKey, fallback));
    }

    function closeDrawer() {
      drawer.setAttribute('hidden', '');
      toggleBtn.setAttribute('aria-expanded', 'false');
      icon.textContent = 'menu';
      syncMenuButtonLabel(false);
    }

    function openDrawer() {
      drawer.removeAttribute('hidden');
      toggleBtn.setAttribute('aria-expanded', 'true');
      icon.textContent = 'close';
      syncMenuButtonLabel(true);
    }

    toggleBtn.addEventListener('click', function () {
      var isHidden = drawer.hasAttribute('hidden');
      if (isHidden) {
        openDrawer();
      } else {
        closeDrawer();
      }
    });

    var drawerLinks = drawer.querySelectorAll('[data-drawer-link]');
    for (var i = 0; i < drawerLinks.length; i++) {
      drawerLinks[i].addEventListener('click', closeDrawer);
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !drawer.hasAttribute('hidden')) {
        closeDrawer();
        toggleBtn.focus();
      }
    });

    document.addEventListener('etete:languagechange', function () {
      var isOpen = !drawer.hasAttribute('hidden');
      syncMenuButtonLabel(isOpen);
    });

    syncMenuButtonLabel(false);
  }

  function initInquiryPresets() {
    var presetLinks = document.querySelectorAll('[data-inquiry-preset]');
    var selectEl = document.getElementById('inquiry-type');
    if (!selectEl) return;

    for (var i = 0; i < presetLinks.length; i++) {
      presetLinks[i].addEventListener('click', function (event) {
        var preset = event.currentTarget.getAttribute('data-inquiry-preset');
        if (preset) {
          selectEl.value = preset;
        }
      });
    }
  }

  function loadSiteConfig() {
    return fetch('data/site-config.json')
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Failed to load site-config.json');
        }
        return response.json();
      })
      .then(function (config) {
        siteConfig = config;
        return config;
      });
  }

  function initPressBounce() {
    var selector = '.btn, .btn-icon, .lang-btn, .footer-lang-btn, .brand-link, .filter-pill, .video-dot';
    document.addEventListener('click', function (event) {
      var target = event.target.closest(selector);
      if (!target) return;

      target.classList.remove('is-bouncing');
      void target.offsetWidth;
      target.classList.add('is-bouncing');
    });

    document.addEventListener('animationend', function (event) {
      if (event.animationName === 'uiPressBounce' && event.target) {
        event.target.classList.remove('is-bouncing');
      }
    });
  }

  function bootstrap() {
    initMobileMenu();
    initInquiryPresets();
    initPressBounce();

    if (global.EteteContactForm) {
      global.EteteContactForm.init();
    }

    var i18nReady = global.EteteI18n ? global.EteteI18n.init() : Promise.resolve('en');
    var configReady = loadSiteConfig().catch(function (err) {
      console.error(err);
      return null;
    });

    Promise.all([i18nReady, configReady]).then(function (results) {
      var config = results[1];
      if (config) {
        applySiteConfig();
        if (global.EteteOutlets) {
          global.EteteOutlets.init(config.outlets);
        }
        if (global.EteteGallery) {
          global.EteteGallery.init(config.videoGallery);
        }
      }
    });

    document.addEventListener('etete:languagechange', applySiteConfig);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);