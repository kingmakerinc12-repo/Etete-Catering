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

  function bootstrap() {
    initBackgroundVideo();
    initPressBounce();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);