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
      checks: {
        publicId: 'video_2026-12-14_10-30-04',
        badge: 'Daily Quality Checks · 01:12',
        title: 'Daily Health & Quality Checks',
        desc: 'Automated and low-contact prep equipment reduces bare-hand handling across every batch, while dedicated food-safety staff verify ingredient freshness and cooking temperatures before dispatch.'
      },
      injera: {
        publicId: 'video_2026-12-14_10-30-09',
        badge: 'Injera & Bread Craft · 00:39',
        title: 'Injera & Bread Craft',
        desc: 'Our bakers prepare over 20,000 soft teff injera and 6,000 loaves of bread daily using standardized fermentation, temperature-controlled baking, and hygienic cooling racks.'
      },
      coldchain: {
        publicId: 'video_2026-12-14_10-30-21',
        badge: 'Cold Chain & Safe Delivery · 01:41',
        title: 'Cold Chain & Safe Delivery',
        desc: 'Walk-in cold rooms and insulated transport containers protect ingredients and prepared meals from our central kitchen to service points in Dukem and Bishoftu.'
      }
    };

    cards.forEach(function (card) {
      function selectClip() {
        var key = card.getAttribute('data-clip');
        var data = clips[key];
        if (!data) return;

        stageVideo.poster = buildPosterUrl('etete-catering', data.publicId);
        stageVideo.src = buildVideoUrl('etete-catering', data.publicId);
        stageVideo.load();
        var p = stageVideo.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});

        var badgeEl = document.getElementById('stage-badge');
        var titleEl = document.getElementById('stage-title');
        var descEl = document.getElementById('stage-desc');
        if (badgeEl) badgeEl.textContent = data.badge;
        if (titleEl) titleEl.textContent = data.title;
        if (descEl) descEl.textContent = data.desc;

        cards.forEach(function (c) {
          c.classList.remove('border-2', 'border-primary');
          c.classList.add('border', 'border-outline-variant');
        });
        card.classList.remove('border', 'border-outline-variant');
        card.classList.add('border-2', 'border-primary');

        var stageSection = document.getElementById('how-we-cook-video-section');
        if (stageSection) {
          stageSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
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

  function bootstrap() {
    initBackgroundVideo();
    initClipCards();
    initPressBounce();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);