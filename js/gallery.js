(function (global) {
  'use strict';

  var galleryConfig = null;
  var currentIndex = 0;
  var isInViewport = false;
  var reducedMotion = false;

  var slides = [];
  var videos = [];
  var dots = [];

  function getLang() {
    return global.EteteI18n ? global.EteteI18n.getLanguage() : 'en';
  }

  function t(key, fallback) {
    return global.EteteI18n ? global.EteteI18n.t(key, fallback) : fallback;
  }

  function buildVideoUrl(cloudName, publicId) {
    return (
      'https://res.cloudinary.com/' +
      encodeURIComponent(cloudName) +
      '/video/upload/f_mp4,vc_h264,q_auto:eco,ac_none,w_640/' +
      encodeURIComponent(publicId) +
      '.mp4'
    );
  }

  function buildPosterUrl(cloudName, publicId) {
    return (
      'https://res.cloudinary.com/' +
      encodeURIComponent(cloudName) +
      '/video/upload/so_0,f_auto,q_auto:eco,w_640/' +
      encodeURIComponent(publicId) +
      '.jpg'
    );
  }

  function loadSlideMedia(index) {
    var video = videos[index];
    if (!video) return;

    if (!video.getAttribute('poster') && video.dataset.poster) {
      video.poster = video.dataset.poster;
    }
    if (!video.getAttribute('src') && video.dataset.src) {
      video.src = video.dataset.src;
      video.load();
    }
  }

  function unloadSlideMedia(index) {
    var video = videos[index];
    if (!video) return;

    if (!video.paused) {
      video.pause();
    }
    if (video.getAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
  }

  function playVideoSafely(video) {
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;

    var playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function () {
        // Mobile Low Power Mode or strict autoplay policy may block until user tap.
      });
    }
  }

  function syncPlayback() {
    var activeVideo = videos[currentIndex];
    if (!activeVideo) return;

    if (isInViewport && !reducedMotion) {
      loadSlideMedia(currentIndex);
      playVideoSafely(activeVideo);
    } else if (!activeVideo.paused) {
      activeVideo.pause();
    }
  }

  function goToSlide(index, direction) {
    if (!slides.length) return;
    var prevIndex = currentIndex;
    currentIndex = (index + slides.length) % slides.length;
    var dir = direction || (index >= prevIndex ? 'next' : 'prev');

    if (prevIndex !== currentIndex) {
      unloadSlideMedia(prevIndex);
      slides[prevIndex].setAttribute('hidden', '');
      slides[prevIndex].classList.remove('is-entering-next', 'is-entering-prev');
    }

    var nextSlide = slides[currentIndex];
    nextSlide.removeAttribute('hidden');
    nextSlide.classList.remove('is-entering-next', 'is-entering-prev');
    // Force reflow so rapid consecutive clicks replay the slide animation
    void nextSlide.offsetWidth;
    nextSlide.classList.add(dir === 'prev' ? 'is-entering-prev' : 'is-entering-next');

    for (var j = 0; j < dots.length; j++) {
      var isActive = j === currentIndex;
      dots[j].classList.toggle('is-active', isActive);
      dots[j].setAttribute('aria-current', isActive ? 'true' : 'false');
    }

    var activeVideo = videos[currentIndex];
    if (activeVideo) {
      loadSlideMedia(currentIndex);
      activeVideo.currentTime = 0;
      if (isInViewport && !reducedMotion) {
        playVideoSafely(activeVideo);
      }
    }
  }

  function render() {
    var viewport = document.getElementById('video-gallery-viewport');
    var dotsContainer = document.getElementById('video-gallery-dots');
    if (!viewport || !dotsContainer || !galleryConfig) return;

    var cloudName = galleryConfig.cloudName || 'etete-catering';
    var items = galleryConfig.items || [];
    if (!items.length) return;

    var lang = getLang();
    var slideLabel = t('videos.slideAria', 'Video');

    viewport.innerHTML = '';
    dotsContainer.innerHTML = '';
    slides = [];
    videos = [];
    dots = [];

    var slidesFrag = document.createDocumentFragment();
    var dotsFrag = document.createDocumentFragment();

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var article = document.createElement('article');
      article.className = 'video-slide';
      if (i !== currentIndex) {
        article.setAttribute('hidden', '');
      }

      var stage = document.createElement('div');
      stage.className = 'video-stage';

      var video = document.createElement('video');
      video.className = 'video-player';
      video.muted = true;
      video.defaultMuted = true;
      video.volume = 0;
      video.autoplay = true;
      video.playsInline = true;
      video.setAttribute('muted', '');
      video.setAttribute('autoplay', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.setAttribute('preload', 'none');
      video.setAttribute('aria-hidden', 'true');
      video.dataset.poster = buildPosterUrl(cloudName, item.publicId);
      video.dataset.src = buildVideoUrl(cloudName, item.publicId);

      // Only load the initial active poster; video src loads when scrolled into view
      if (i === currentIndex) {
        video.poster = video.dataset.poster;
      }

      (function (slideIdx, vid) {
        vid.addEventListener('ended', function () {
          if (slideIdx === currentIndex && !reducedMotion) {
            goToSlide(currentIndex + 1, 'next');
          }
        });
        vid.addEventListener('click', function () {
          if (vid.paused) {
            playVideoSafely(vid);
          }
        });
      })(i, video);

      stage.appendChild(video);

      var captionBar = document.createElement('div');
      captionBar.className = 'video-caption-bar';

      var copyDiv = document.createElement('div');
      copyDiv.className = 'video-caption-copy';

      var titleEl = document.createElement('h3');
      titleEl.className = 'type-title-md';
      titleEl.dataset.slideIndex = String(i);
      titleEl.textContent = lang === 'am' ? item.titleAm : item.titleEn;

      var descEl = document.createElement('p');
      descEl.className = 'type-body-sm text-muted';
      descEl.dataset.slideIndex = String(i);
      descEl.textContent = lang === 'am' ? item.descAm : item.descEn;

      copyDiv.appendChild(titleEl);
      copyDiv.appendChild(descEl);

      var counterEl = document.createElement('span');
      counterEl.className = 'type-label-sm video-counter tabular-nums';
      counterEl.textContent = i + 1 + ' / ' + items.length;

      captionBar.appendChild(copyDiv);
      captionBar.appendChild(counterEl);

      article.appendChild(stage);
      article.appendChild(captionBar);

      slidesFrag.appendChild(article);
      slides.push(article);
      videos.push(video);

      var dotBtn = document.createElement('button');
      dotBtn.type = 'button';
      dotBtn.className = 'video-dot' + (i === currentIndex ? ' is-active' : '');
      dotBtn.setAttribute('aria-label', slideLabel + ' ' + (i + 1));
      dotBtn.setAttribute('aria-current', i === currentIndex ? 'true' : 'false');
      dotBtn.dataset.index = String(i);
      dotBtn.addEventListener('click', function (event) {
        var idx = parseInt(event.currentTarget.dataset.index, 10);
        goToSlide(idx);
      });

      dotsFrag.appendChild(dotBtn);
      dots.push(dotBtn);
    }

    viewport.appendChild(slidesFrag);
    dotsContainer.appendChild(dotsFrag);
  }

  function updateLanguageText() {
    if (!galleryConfig || !galleryConfig.items) return;
    var items = galleryConfig.items;
    var lang = getLang();
    var slideLabel = t('videos.slideAria', 'Video');

    for (var i = 0; i < slides.length; i++) {
      var item = items[i];
      if (!item) continue;

      var titleEl = slides[i].querySelector('h3');
      var descEl = slides[i].querySelector('p');
      if (titleEl) titleEl.textContent = lang === 'am' ? item.titleAm : item.titleEn;
      if (descEl) descEl.textContent = lang === 'am' ? item.descAm : item.descEn;
      if (dots[i]) dots[i].setAttribute('aria-label', slideLabel + ' ' + (i + 1));
    }
  }

  function observeSection() {
    var section = document.getElementById('video-gallery');
    if (!section) return;

    if (!('IntersectionObserver' in global)) {
      isInViewport = true;
      syncPlayback();
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].target === section) {
            isInViewport = entries[i].isIntersecting;
            syncPlayback();
          }
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(section);
  }

  function init(config) {
    if (!config || !config.items || !config.items.length) return;
    galleryConfig = config;

    if (global.matchMedia) {
      reducedMotion = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    render();
    observeSection();

    var prevBtn = document.getElementById('video-prev-btn');
    var nextBtn = document.getElementById('video-next-btn');

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goToSlide(currentIndex - 1, 'prev');
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goToSlide(currentIndex + 1, 'next');
      });
    }

    document.addEventListener('etete:languagechange', updateLanguageText);
  }

  global.EteteGallery = {
    init: init
  };
})(window);