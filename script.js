// mobile menu
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
burger.addEventListener('click', () => menu.classList.toggle('open'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));

// reveal on scroll (also fills skill bars)
const items = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15 });
items.forEach(el => io.observe(el));

// footer year
document.getElementById('year').textContent = new Date().getFullYear();

// profile photo fallback: show initials if the GitHub avatar fails to load
const avatar = document.getElementById('avatar');
const fallback = document.getElementById('avatar-fallback');
avatar.addEventListener('error', () => {
  avatar.hidden = true;
  fallback.hidden = false;
});

// drifting embers behind the hero
(function embers() {
  const canvas = document.getElementById('embers');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let w, h, parts = [];

  function resize() {
    const r = canvas.getBoundingClientRect();
    w = canvas.width = r.width;
    h = canvas.height = r.height;
  }
  function spawn(initial) {
    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : h + 10,
      r: Math.random() * 2 + 0.6,
      vy: Math.random() * 0.7 + 0.25,
      vx: (Math.random() - 0.5) * 0.4,
      life: Math.random() * 0.6 + 0.4,
      gold: Math.random() < 0.3
    };
  }
  function init() {
    resize();
    const n = Math.min(70, Math.floor(w / 18));
    parts = Array.from({ length: n }, () => spawn(true));
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.y -= p.vy;
      p.x += p.vx + Math.sin(p.y * 0.02) * 0.2;
      const a = Math.max(0, Math.min(1, (p.y / h) * p.life + 0.1));
      ctx.beginPath();
      ctx.fillStyle = p.gold ? 'rgba(230,196,111,' + a + ')' : 'rgba(224,40,58,' + a + ')';
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.gold ? '#c9a24b' : '#e0283a';
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      if (p.y < -10) parts[i] = spawn(false);
    }
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize', init);
  init();
  frame();
})();
