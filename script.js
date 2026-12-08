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
// Play the background video on every screen unless reduced motion is requested.
const heroVideo = document.querySelector('.hero-media video');
const introDialog = document.getElementById('introDialog');
const introPlayer = document.getElementById('introPlayer');
const desktopMotion = window.matchMedia('(prefers-reduced-motion: no-preference)');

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

function startIntro() {
  const portrait = window.matchMedia('(max-width: 780px), (pointer: coarse)').matches;
  const needsEdgeFill = window.matchMedia(portrait
    ? '(max-aspect-ratio: 1/2), (min-aspect-ratio: 2/3)'
    : '(max-aspect-ratio: 8/5), (min-aspect-ratio: 2/1)');
  const edgeFill = introDialog.querySelector('.intro-fill');
  const context = edgeFill.getContext('2d');
  const requestFrame = introPlayer.requestVideoFrameCallback?.bind(introPlayer) ?? window.requestAnimationFrame.bind(window);
  const cancelFrame = introPlayer.cancelVideoFrameCallback?.bind(introPlayer) ?? window.cancelAnimationFrame.bind(window);
  let edgeFrame;
  let bufferingTimeout;

  edgeFill.width = portrait ? 90 : 160;
  edgeFill.height = portrait ? 160 : 90;
  introDialog.dataset.format = portrait ? 'portrait' : 'landscape';

  function paintEdges() {
    if (introPlayer.readyState >= 2) context.drawImage(introPlayer, 0, 0, edgeFill.width, edgeFill.height);
    edgeFrame = requestFrame(paintEdges);
  }

  function updateFraming() {
    if (edgeFrame !== undefined) cancelFrame(edgeFrame);
    const extendEdges = context && needsEdgeFill.matches;
    introDialog.dataset.framing = extendEdges ? 'extended' : 'cover';
    edgeFrame = extendEdges ? requestFrame(paintEdges) : undefined;
  }

  let finished = false;
  // Clean up directly: some mobile browsers never fire the dialog's close event.
  function closeIntro() {
    if (finished) return;
    finished = true;
    if (introDialog.open) introDialog.close();
    clearTimeout(bufferingTimeout);
    needsEdgeFill.removeEventListener('change', updateFraming);
    if (edgeFrame !== undefined) cancelFrame(edgeFrame);
    introPlayer.pause();
    introPlayer.removeAttribute('src');
    introPlayer.load();
    if (heroVideo) syncHeroVideo();
  }

  function watchForStall() {
    clearTimeout(bufferingTimeout);
    bufferingTimeout = setTimeout(closeIntro, 12000);
  }

  // Esc or the Skip button ends the intro; once it has played it stays off for this tab.
  introDialog.addEventListener('cancel', event => { event.preventDefault(); closeIntro(); });
  document.getElementById('introSkip')?.addEventListener('click', closeIntro);
  introPlayer.addEventListener('waiting', watchForStall);
  introPlayer.addEventListener('playing', () => {
    clearTimeout(bufferingTimeout);
    introDialog.classList.remove('needs-tap');
    try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
  });

  // Phones in low-power or data-saver mode block autoplay: wait for a tap instead of skipping.
  function askForTap() {
    clearTimeout(bufferingTimeout);
    introDialog.classList.add('needs-tap');
    bufferingTimeout = setTimeout(closeIntro, 15000);
  }
  introDialog.addEventListener('click', event => {
    if (!introDialog.classList.contains('needs-tap') || event.target.closest('#introSkip')) return;
    introPlayer.play().catch(closeIntro);
  });
  introPlayer.addEventListener('error', closeIntro);

  introPlayer.addEventListener('timeupdate', () => {
    // Buffer the background after the intro reaches its dragon shot.
    if (introPlayer.currentTime < 5.65 || !heroVideo || !desktopMotion.matches || heroVideo.hasAttribute('src')) return;
    heroVideo.preload = 'auto';
    heroVideo.src = heroVideo.dataset.src;
  });

  introPlayer.addEventListener('ended', () => {
    // Continue the background at the last frame shown in the intro.
    if (heroVideo?.readyState >= 1 && desktopMotion.matches) heroVideo.currentTime = 6.6;
    closeIntro();
  });

  introDialog.addEventListener('close', closeIntro, { once: true });

  introDialog.showModal();
  needsEdgeFill.addEventListener('change', updateFraming);
  updateFraming();
  introPlayer.muted = true;
  introPlayer.src = portrait ? introPlayer.dataset.portrait : introPlayer.dataset.landscape;
  watchForStall();
  introPlayer.play().catch(askForTap);
}

const page = document.documentElement;
if (page.classList.contains('intro-pending') && !reducedMotion.matches && introDialog && introPlayer) startIntro();
page.classList.remove('intro-pending');

if (heroVideo) {
  syncHeroVideo();
  desktopMotion.addEventListener('change', syncHeroVideo);
}
