(function (global) {
  'use strict';

  var state = {
    outlets: [],
    searchQuery: '',
    selectedId: null
  };

  function getLang() {
    return global.EteteI18n ? global.EteteI18n.getLanguage() : 'en';
  }

  function t(key, fallback) {
    return global.EteteI18n ? global.EteteI18n.t(key, fallback) : fallback;
  }

  function getOutletField(outlet, baseField) {
    var lang = getLang();
    return lang === 'am' ? outlet[baseField + 'Am'] : outlet[baseField + 'En'];
  }

  function getCityLabel() {
    return t('locations.cityAddis', 'Addis Ababa');
  }

  function getFilteredOutlets() {
    var query = state.searchQuery.trim().toLowerCase();
    return state.outlets.filter(function (outlet) {
      if (!query) {
        return true;
      }
      var searchable = [
        outlet.nameEn,
        outlet.nameAm,
        outlet.neighborhoodEn,
        outlet.neighborhoodAm
      ].join(' ').toLowerCase();
      return searchable.indexOf(query) !== -1;
    });
  }

  function updateMapPanel(outlet) {
    if (!outlet) return;

    var nameEl = document.getElementById('selected-outlet-name');
    var metaEl = document.getElementById('selected-outlet-meta');
    var dirLink = document.getElementById('selected-outlet-directions');
    var mapFrame = document.getElementById('outlet-map-frame');

    var outletName = getOutletField(outlet, 'name');
    var neighborhood = getOutletField(outlet, 'neighborhood');
    var hours = getOutletField(outlet, 'hours');
    var cityLabel = getCityLabel();
    var hoursPrefix = t('locations.hoursPrefix', 'Hours:');

    if (nameEl) {
      nameEl.textContent = outletName;
    }

    if (metaEl) {
      metaEl.textContent = cityLabel + ' • ' + neighborhood + ' • ' + hoursPrefix + ' ' + hours;
    }

    if (dirLink) {
      dirLink.href = 'https://www.openstreetmap.org/?mlat=' + outlet.lat + '&mlon=' + outlet.lng + '#map=16/' + outlet.lat + '/' + outlet.lng;
    }

    if (mapFrame) {
      var delta = 0.015;
      var bbox = [
        (outlet.lng - delta).toFixed(4),
        (outlet.lat - delta).toFixed(4),
        (outlet.lng + delta).toFixed(4),
        (outlet.lat + delta).toFixed(4)
      ].join('%2C');
      var nextSrc = 'https://www.openstreetmap.org/export/embed.html?bbox=' + bbox + '&layer=mapnik&marker=' + outlet.lat + '%2C' + outlet.lng;
      if (mapFrame.getAttribute('src') !== nextSrc) {
        mapFrame.setAttribute('src', nextSrc);
      }
    }
  }

  function renderOutletList() {
    var listEl = document.getElementById('outlet-list');
    var emptyEl = document.getElementById('outlet-empty');
    if (!listEl) return;

    var filtered = getFilteredOutlets();
    listEl.innerHTML = '';

    if (filtered.length === 0) {
      if (emptyEl) emptyEl.removeAttribute('hidden');
      return;
    }

    if (emptyEl) emptyEl.setAttribute('hidden', '');

    var selectedStillVisible = filtered.some(function (o) { return o.id === state.selectedId; });
    if (!selectedStillVisible) {
      state.selectedId = filtered[0].id;
    }

    var fragment = document.createDocumentFragment();
    var selectedOutlet = null;

    for (var i = 0; i < filtered.length; i++) {
      var outlet = filtered[i];
      var isSelected = outlet.id === state.selectedId;
      if (isSelected) selectedOutlet = outlet;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'outlet-card' + (isSelected ? ' is-selected' : '');
      btn.setAttribute('data-outlet-id', outlet.id);
      btn.setAttribute('aria-pressed', String(isSelected));

      var header = document.createElement('div');
      header.className = 'outlet-card-header';

      var title = document.createElement('h3');
      title.className = 'type-title-md';
      title.textContent = getOutletField(outlet, 'name');

      var cityTag = document.createElement('span');
      cityTag.className = 'type-label-sm outlet-city-tag';
      cityTag.textContent = getCityLabel();

      header.appendChild(title);
      header.appendChild(cityTag);

      var meta = document.createElement('p');
      meta.className = 'type-body-sm outlet-meta';
      meta.textContent = getOutletField(outlet, 'neighborhood') + ' • ' + getOutletField(outlet, 'hours');

      btn.appendChild(header);
      btn.appendChild(meta);

      btn.addEventListener('click', (function (clickedOutlet) {
        return function () {
          state.selectedId = clickedOutlet.id;
          renderOutletList();
        };
      })(outlet));

      fragment.appendChild(btn);
    }

    listEl.appendChild(fragment);
    updateMapPanel(selectedOutlet || filtered[0]);
  }

  function prefillInquiryForSelectedOutlet() {
    var selected = state.outlets.filter(function (o) { return o.id === state.selectedId; })[0];
    if (!selected) return;

    var messageEl = document.getElementById('inquiry-message');
    if (messageEl && !messageEl.value.trim()) {
      var outletName = getOutletField(selected, 'name');
      messageEl.value = (getLang() === 'am' ? 'ስለ ' : 'Inquiry regarding ') + outletName + ': ';
    }
  }

  function init(outletsData) {
    state.outlets = Array.isArray(outletsData) ? outletsData : [];
    if (state.outlets.length > 0) {
      state.selectedId = state.outlets[0].id;
    }

    var searchInput = document.getElementById('outlet-search');
    if (searchInput) {
      searchInput.addEventListener('input', function (event) {
        state.searchQuery = event.target.value || '';
        renderOutletList();
      });
    }

    var resetBtn = document.getElementById('reset-outlet-filter');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.searchQuery = '';
        if (searchInput) searchInput.value = '';
        renderOutletList();
      });
    }

    var inquireBtn = document.getElementById('selected-outlet-inquire');
    if (inquireBtn) {
      inquireBtn.addEventListener('click', prefillInquiryForSelectedOutlet);
    }

    document.addEventListener('etete:languagechange', function () {
      renderOutletList();
    });

    renderOutletList();
  }

  global.EteteOutlets = {
    init: init,
    render: renderOutletList
  };
})(window);
