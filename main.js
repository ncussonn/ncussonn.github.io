// Project thumbnails are still images that play a short looping video:
//   - with a mouse: while the pointer is over the card (or a link in it has keyboard focus)
//   - on touch screens: while the thumbnail is scrolled into view
// Videos use preload="none"/"metadata", so nothing large downloads until it's needed.
(() => {
  'use strict';

  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const play = (video) => {
    const result = video.play();
    if (result) result.catch(() => {});
  };

  const reset = (video) => {
    video.pause();
    video.currentTime = 0;
  };

  const whenVisible = (el, threshold, onEnter, onLeave) => {
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) onEnter(); else onLeave();
    }, { threshold }).observe(el);
  };

  document.querySelectorAll('.project').forEach((card) => {
    const thumb = card.querySelector('.thumb');
    const video = thumb && thumb.querySelector('video');
    if (!video) return;

    const start = () => { thumb.classList.add('is-playing'); play(video); };
    const stop = () => { thumb.classList.remove('is-playing'); reset(video); };

    if (canHover) {
      card.addEventListener('mouseenter', start);
      card.addEventListener('mouseleave', stop);
      card.addEventListener('focusin', start);
      card.addEventListener('focusout', stop);
    } else if (!reducedMotion) {
      whenVisible(thumb, 0.6, start, stop);
    }
  });

  // Large demo videos: play only while on screen (or show controls if motion is reduced).
  document.querySelectorAll('video[data-autoplay]').forEach((video) => {
    if (reducedMotion) {
      video.controls = true;
    } else {
      whenVisible(video, 0.4, () => play(video), () => video.pause());
    }
  });
})();
