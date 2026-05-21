/* ================================================================
   JAYA UNI'ANG — main.js
   Slider · Reveal · Header · Mobile · Back to top
   ================================================================ */

(function () {
  'use strict';

  // ─── HEADER scroll state ──────────────────────────────────────
  const hdr = document.getElementById('hdr');
  const backTop = document.getElementById('backTop');

  function onScroll() {
    if (window.scrollY > 60) {
      hdr && hdr.classList.add('scrolled');
    } else {
      hdr && hdr.classList.remove('scrolled');
    }
    if (window.scrollY > 600) {
      backTop && backTop.classList.add('show');
    } else {
      backTop && backTop.classList.remove('show');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ─── MOBILE NAV ────────────────────────────────────────────────
  const mobBtn = document.getElementById('mobBtn');
  const navLinks = document.getElementById('navLinks');
  if (mobBtn && navLinks) {
    mobBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  // ─── REVEAL on scroll ──────────────────────────────────────────
  const reveals = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('on');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('on'));
  }

  // ─── SLIDER ────────────────────────────────────────────────────
  const slider = document.querySelector('.slider');
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll('.slide'));
  const dots = Array.from(slider.querySelectorAll('.dot'));
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const progressBar = document.getElementById('progressBar');
  const slideCurr = document.getElementById('slideCurr');
  const slideTotal = document.getElementById('slideTotal');

  if (!slides.length) return;

  let index = 0;
  let paused = false;
  let timer = null;
  const DURATION = 6500; // ms per slide
  let progressStart = 0;
  let progressPaused = 0;
  let rafId = null;

  function pad(n) { return String(n).padStart(2, '0'); }

  function setActive(newIndex, opts = {}) {
    index = (newIndex + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
    dots.forEach((d, i) => d.classList.toggle('is-active', i === index));
    if (slideCurr) slideCurr.textContent = pad(index + 1);
    if (!opts.skipProgress) resetProgress();
  }

  function next() { setActive(index + 1); }
  function prev() { setActive(index - 1); }

  // Progress bar
  function runProgress() {
    progressStart = performance.now() - progressPaused;
    cancelAnimationFrame(rafId);

    function tick(now) {
      if (paused) return;
      const elapsed = now - progressStart;
      const pct = Math.min(elapsed / DURATION, 1);
      if (progressBar) progressBar.style.width = (pct * 100) + '%';
      if (pct < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        next();
      }
    }
    rafId = requestAnimationFrame(tick);
  }

  function resetProgress() {
    progressPaused = 0;
    if (progressBar) progressBar.style.width = '0%';
    if (!paused) runProgress();
  }

  function pauseSlider() {
    paused = true;
    cancelAnimationFrame(rafId);
    progressPaused = performance.now() - progressStart;
    pauseBtn && pauseBtn.classList.add('is-paused');
  }

  function resumeSlider() {
    paused = false;
    pauseBtn && pauseBtn.classList.remove('is-paused');
    runProgress();
  }

  // Init
  if (slideTotal) slideTotal.textContent = pad(slides.length);
  setActive(0, { skipProgress: true });
  runProgress();

  // Controls
  prevBtn && prevBtn.addEventListener('click', () => { setActive(index - 1); });
  nextBtn && nextBtn.addEventListener('click', () => { setActive(index + 1); });
  dots.forEach(d => {
    d.addEventListener('click', () => {
      const i = parseInt(d.dataset.index, 10);
      if (!isNaN(i)) setActive(i);
    });
  });
  pauseBtn && pauseBtn.addEventListener('click', () => {
    if (paused) resumeSlider(); else pauseSlider();
  });

  // Pause on hover (desktop only)
  if (window.matchMedia('(hover: hover)').matches) {
    slider.addEventListener('mouseenter', () => { if (!paused) { pauseSlider(); slider._auto = true; } });
    slider.addEventListener('mouseleave', () => { if (slider._auto) { slider._auto = false; resumeSlider(); } });
  }

  // Keyboard
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowLeft')  { prev(); }
    if (e.key === 'ArrowRight') { next(); }
    if (e.key === ' ' && document.activeElement === pauseBtn) { e.preventDefault(); }
  });

  // Touch swipe
  let touchX = null;
  slider.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) { dx > 0 ? prev() : next(); }
    touchX = null;
  });

  // Pause when tab hidden
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (!paused) pauseSlider(); }
    else { if (paused && !slider._auto) resumeSlider(); }
  });

})();
