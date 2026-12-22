(function (global) {
  'use strict';

  function buildVideoUrl(cloudName, publicId) {
    return (
      'https://res.cloudinary.com/' +
      encodeURIComponent(cloudName) +
      '/video/upload/f_mp4,vc_h264,q_auto:eco,ac_none,w_720/' +
      encodeURIComponent(publicId) +
      '.mp4'
    );
  }

  function buildPosterUrl(cloudName, publicId) {
    return (
      'https://res.cloudinary.com/' +
      encodeURIComponent(cloudName) +
      '/video/upload/so_0,f_auto,q_auto:eco,w_720/' +
      encodeURIComponent(publicId) +
      '.jpg'
    );
  }

  function initBackgroundVideo() {
    var sections = document.querySelectorAll('#kitchen-video-section, #how-we-cook-video-section');
    if (!sections.length) return;

    fetch('data/site-config.json')
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (config) {
        if (!config || !config.videoGallery || !config.videoGallery.items || !config.videoGallery.items.length) {
          return;
        }

        var cloudName = config.videoGallery.cloudName || 'etete-catering';
        var items = config.videoGallery.items;

        sections.forEach(function (section) {
          var video = section.querySelector('video');
          if (!video) return;

          var index = 0;
          video.muted = true;
          video.defaultMuted = true;
          video.volume = 0;
          video.loop = false;
          video.removeAttribute('loop');
          video.playsInline = true;
          video.setAttribute('muted', '');
          video.setAttribute('playsinline', '');
          video.setAttribute('webkit-playsinline', '');

          function playIndex(i) {
            index = (i + items.length) % items.length;
            var item = items[index];
            video.poster = buildPosterUrl(cloudName, item.publicId);
            video.src = buildVideoUrl(cloudName, item.publicId);
            video.load();
            var p = video.play();
            if (p && typeof p.catch === 'function') {
              p.catch(function () {});
            }
          }

          video.addEventListener('ended', function () {
            playIndex(index + 1);
          });

          section.addEventListener('click', function () {
            if (video.paused) {
              var p = video.play();
              if (p && typeof p.catch === 'function') {
                p.catch(function () {});
              }
            }
          });

          playIndex(0);
        });
      })
      .catch(function () {});
  }

  function initPressBounce() {
    var style = document.createElement('style');
    style.textContent =
      'html{scroll-behavior:smooth}' +
      '@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}' +
      '@keyframes stitchBounce{0%{transform:scale(1)}35%{transform:scale(0.93)}70%{transform:scale(1.04)}100%{transform:scale(1)}}' +
      '.stitch-bouncing{animation:stitchBounce 320ms cubic-bezier(0.34,1.56,0.64,1)}' +
      '@media(prefers-reduced-motion:reduce){.stitch-bouncing{animation:none}}';
    document.head.appendChild(style);

    document.addEventListener('click', function (e) {
      var target = e.target.closest('a, button');
      if (!target) return;
      target.classList.remove('stitch-bouncing');
      void target.offsetWidth;
      target.classList.add('stitch-bouncing');
    });

    document.addEventListener('animationend', function (e) {
      if (e.animationName === 'stitchBounce' && e.target) {
        e.target.classList.remove('stitch-bouncing');
      }
    });
  }

  function initClipCards() {
    var cards = document.querySelectorAll('.clip-card');
    var stageVideo = document.getElementById('stage-video');
    if (!cards.length || !stageVideo) return;

    var clips = {
      'raw-prep': {
        publicId: 'video_2026-12-14_10-30-04',
        badge: '02:00 AM · Raw Prep',
        title: 'Raw Prep',
        desc: 'Prep begins at 2:00 AM using our 5,000 kg washing/peeling unit and 1,000 kg/hr chopper to ready ingredients for the day’s cooking.'
      },
      'injera-baking': {
        publicId: 'video_2026-12-14_10-30-09',
        badge: '04:00 PM – 02:00 AM · Injera & Bread Baking',
        title: 'Injera & Bread Baking',
        desc: 'Overnight baking runs from 4:00 PM to 2:00 AM, turning out 20,000+ soft teff injera and 6,000+ loaves of bread for the next day’s distribution.'
      },
      'bulk-cooking': {
        publicId: 'video_2026-12-14_10-30-13',
        badge: '02:00 AM – 10:30 AM · Bulk Cooking',
        title: 'Bulk Cooking',
        desc: 'Main dishes, rich stews, and side dishes are cooked in bulk across our production lines through 10:30 AM.'
      },
      'packing': {
        publicId: 'video_2026-12-14_10-30-17',
        badge: 'Until 10:30 AM · Packing',
        title: 'Packing',
        desc: 'Freshly prepared meals are portioned, sealed, and organized by bureau order directly from the cooking lines to lock in freshness.'
      },
      'box-loading': {
        publicId: 'video_2026-12-14_10-30-21',
        badge: 'By 10:30 AM · Insulated Box Loading',
        title: 'Insulated Box Loading',
        desc: 'Packed orders are loaded into 400 insulated boxes and staged for dispatch, wrapping up on schedule by 10:30 AM.'
      },
      'delivery': {
        publicId: 'video_2026-12-14_10-37-00',
        badge: '11:00 AM – 11:45 AM · Delivery',
        title: 'Delivery',
        desc: 'Four custom food trucks complete multi-bureau deliveries between 11:00 AM and 11:45 AM—ahead of the 12:00 PM lunch bell.'
      }
    };

    function openSquirclePlayer(publicId) {
      var existing = document.getElementById('clip-squircle-modal');
      if (existing) existing.remove();

      var backdrop = document.createElement('div');
      backdrop.id = 'clip-squircle-modal';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.style.cssText =
        'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,0.78);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);';

      var box = document.createElement('div');
      box.style.cssText =
        'width:100%;max-width:860px;aspect-ratio:16/9;border-radius:36px;overflow:hidden;background:#000;box-shadow:0 25px 50px -12px rgba(0,0,0,0.6);';

      var vid = document.createElement('video');
      vid.autoplay = true;
      vid.muted = true;
      vid.defaultMuted = true;
      vid.volume = 0;
      vid.loop = true;
      vid.playsInline = true;
      vid.setAttribute('muted', '');
      vid.setAttribute('playsinline', '');
      vid.setAttribute('webkit-playsinline', '');
      vid.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
      vid.poster = buildPosterUrl('etete-catering', publicId);
      vid.src = buildVideoUrl('etete-catering', publicId);

      box.appendChild(vid);
      backdrop.appendChild(box);
      document.body.appendChild(backdrop);

      var p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});

      function closeModal() {
        vid.pause();
        vid.removeAttribute('src');
        backdrop.remove();
        document.removeEventListener('keydown', onKeyDown);
      }

      function onKeyDown(e) {
        if (e.key === 'Escape') closeModal();
      }

      box.addEventListener('click', function (e) {
        e.stopPropagation();
      });
      backdrop.addEventListener('click', closeModal);
      document.addEventListener('keydown', onKeyDown);
    }

    cards.forEach(function (card) {
      function selectClip() {
        var key = card.getAttribute('data-clip');
        var data = clips[key];
        if (!data) return;

        cards.forEach(function (c) {
          c.classList.remove('border-2', 'border-primary');
          c.classList.add('border', 'border-outline-variant');
        });
        card.classList.remove('border', 'border-outline-variant');
        card.classList.add('border-2', 'border-primary');

        openSquirclePlayer(data.publicId);
      }

      card.addEventListener('click', selectClip);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectClip();
        }
      });
    });
  }

  function initStoriesCarousel() {
    var track = document.getElementById('stories-track');
    var prevBtn = document.getElementById('stories-prev');
    var nextBtn = document.getElementById('stories-next');
    if (!track) return;

    var originalCards = Array.prototype.slice.call(track.querySelectorAll('.clip-card'));
    if (originalCards.length > 0) {
      originalCards.slice(0, 3).forEach(function (card) {
        var clone = card.cloneNode(true);
        clone.removeAttribute('data-component-id');
        clone.removeAttribute('data-component-type');
        clone.removeAttribute('data-component-variant');
        clone.setAttribute('data-clone', 'true');
        track.appendChild(clone);
      });
    }

    if (originalCards.length <= 1) return;

    var total = originalCards.length;
    var currentIndex = 0;
    var animFrame = null;
    var autoPaused = false;

    function getStep() {
      return originalCards[1].offsetLeft - originalCards[0].offsetLeft;
    }

    function animateTo(targetLeft, onDone) {
      if (animFrame) cancelAnimationFrame(animFrame);
      var startLeft = track.scrollLeft;
      var delta = targetLeft - startLeft;
      var duration = 500;
      var startTime = null;
      function stepFrame(ts) {
        if (!startTime) startTime = ts;
        var progress = Math.min((ts - startTime) / duration, 1);
        var eased = progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        track.scrollLeft = startLeft + delta * eased;
        if (progress < 1) {
          animFrame = requestAnimationFrame(stepFrame);
        } else {
          animFrame = null;
          if (onDone) onDone();
        }
      }
      animFrame = requestAnimationFrame(stepFrame);
    }

    function scrollStories(dir) {
      var step = getStep();
      if (step <= 0) return;
      if (dir > 0) {
        currentIndex += 1;
        animateTo(currentIndex * step, function () {
          if (currentIndex >= total) {
            currentIndex = 0;
            track.scrollLeft = 0;
          }
        });
      } else {
        if (currentIndex <= 0) {
          currentIndex = total;
          track.scrollLeft = total * step;
        }
        currentIndex -= 1;
        animateTo(currentIndex * step);
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { scrollStories(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { scrollStories(1); });

    track.addEventListener('mouseenter', function () { autoPaused = true; });
    track.addEventListener('mouseleave', function () { autoPaused = false; });
    track.addEventListener('focusin', function () { autoPaused = true; });
    track.addEventListener('focusout', function () { autoPaused = false; });
    track.addEventListener('touchstart', function () { autoPaused = true; }, { passive: true });
    track.addEventListener('touchend', function () { autoPaused = false; }, { passive: true });

    setInterval(function () {
      if (!autoPaused) scrollStories(1);
    }, 3000);
  }

  function bootstrap() {
    initBackgroundVideo();
    initStoriesCarousel();
    initClipCards();
    initPressBounce();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);