// Mobile navigation
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
if (burger && menu) {
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  });
}
// Reveal content, including on browsers without IntersectionObserver
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.1 });
  items.forEach(el => observer.observe(el));
} else { items.forEach(el => el.classList.add('in')); }
// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
// Keep the background video off touch and reduced-motion layouts.
const heroVideo = document.querySelector('.hero-media video');
const introTrigger = document.getElementById('introTrigger');
const introDialog = document.getElementById('introDialog');
const introPlayer = document.getElementById('introPlayer');
const introStatus = document.getElementById('introStatus');
const desktopMotion = window.matchMedia('(min-width: 781px) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

function syncHeroVideo() {
  if (!desktopMotion.matches) {
    if (heroVideo.hasAttribute('src')) {
      heroVideo.pause();
      heroVideo.removeAttribute('src');
      heroVideo.load();
    }
    return;
  }
  if (introDialog?.open) {
    heroVideo.pause();
    return;
  }
  if (!heroVideo.hasAttribute('src')) heroVideo.src = heroVideo.dataset.src;
  heroVideo.play().catch(() => {});
}

if (heroVideo) {
  syncHeroVideo();
  desktopMotion.addEventListener('change', syncHeroVideo);
}

if (introTrigger && introDialog && introPlayer && typeof introDialog.showModal === 'function') {
  const portraitLayout = window.matchMedia('(max-width: 780px) and (orientation: portrait), (pointer: coarse) and (orientation: portrait)');
  introTrigger.setAttribute('aria-haspopup', 'dialog');
  introTrigger.setAttribute('aria-controls', introDialog.id);

  introTrigger.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const portrait = portraitLayout.matches;
    introDialog.dataset.format = portrait ? 'portrait' : 'landscape';
    introStatus.hidden = true;
    introDialog.showModal();
    if (heroVideo) syncHeroVideo();
    introPlayer.src = portrait ? introTrigger.dataset.portrait : introTrigger.href;
    introPlayer.play().catch(() => {});
  });

  introPlayer.addEventListener('error', () => {
    if (introDialog.open) introStatus.hidden = false;
  });

  introPlayer.addEventListener('ended', () => {
    // Continue the desktop background at the last frame shown in the intro.
    if (heroVideo?.readyState >= 1 && desktopMotion.matches) heroVideo.currentTime = 6.6;
    introDialog.close();
  });

  introDialog.addEventListener('close', () => {
    introPlayer.pause();
    introPlayer.removeAttribute('src');
    introPlayer.load();
    if (heroVideo) syncHeroVideo();
    introTrigger.focus({ preventScroll: true });
  });
}
