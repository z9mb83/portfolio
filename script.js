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
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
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

if (introTrigger && introDialog && introPlayer && typeof introDialog.showModal === 'function') {
  const portraitLayout = window.matchMedia('(max-width: 780px), (pointer: coarse)');
  const introLabel = document.getElementById('introTriggerLabel');
  const introStatus = document.getElementById('introStatus');
  let automatic = false;
  let playback;
  introTrigger.setAttribute('aria-haspopup', 'dialog');
  introTrigger.setAttribute('aria-controls', introDialog.id);

  function openIntro(autoplay = false) {
    if (introDialog.open) return;
    const portrait = portraitLayout.matches;
    automatic = autoplay;
    introDialog.dataset.format = portrait ? 'portrait' : 'landscape';
    introStatus.hidden = true;
    introDialog.showModal();
    if (heroVideo) syncHeroVideo();
    introPlayer.muted = true;
    introPlayer.src = portrait ? introTrigger.dataset.portrait : introTrigger.href;
    const attempt = introPlayer.play();
    playback = attempt;
    attempt.catch(() => {
      if (autoplay && playback === attempt && introDialog.open) introDialog.close();
    });
  }

  introTrigger.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openIntro();
  });

  introPlayer.addEventListener('playing', () => {
    if (introLabel) introLabel.textContent = 'Replay the Prologue';
  });

  introPlayer.addEventListener('timeupdate', () => {
    // Buffer the desktop background after the intro reaches its dragon shot.
    if (introPlayer.currentTime < 5.65 || !heroVideo || !desktopMotion.matches || heroVideo.hasAttribute('src')) return;
    heroVideo.preload = 'auto';
    heroVideo.src = heroVideo.dataset.src;
  });

  introPlayer.addEventListener('error', () => {
    if (!introDialog.open) return;
    if (automatic) introDialog.close();
    else introStatus.hidden = false;
  });

  introPlayer.addEventListener('ended', () => {
    // Continue the desktop background at the last frame shown in the intro.
    if (heroVideo?.readyState >= 1 && desktopMotion.matches) heroVideo.currentTime = 6.6;
    introDialog.close();
  });

  introDialog.addEventListener('close', () => {
    if (introDialog.open) return;
    playback = null;
    introPlayer.pause();
    introPlayer.removeAttribute('src');
    introPlayer.load();
    if (heroVideo) syncHeroVideo();
    introTrigger.focus({ preventScroll: true });
  });

  if ((!location.hash || location.hash === '#home') && !reducedMotion.matches) openIntro(true);
}

if (heroVideo) {
  syncHeroVideo();
  desktopMotion.addEventListener('change', syncHeroVideo);
}
