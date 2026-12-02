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
// Video autoplay, retaining the poster if playback fails
const video = document.querySelector('.hero-media video');
if (video) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) video.pause();
  else { video.muted = true; const playback = video.play(); if (playback) playback.catch(() => {}); }
}
