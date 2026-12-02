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

// night sky: twinkling stars, drifting frost and rising embers
(function sky() {
  const canvas = document.getElementById('sky');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let w, h, stars = [], embers = [], t = 0;

  function resize() {
    const r = canvas.getBoundingClientRect();
    w = canvas.width = r.width;
    h = canvas.height = r.height;
  }
  function makeEmber(initial) {
    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : h + 10,
      r: Math.random() * 1.8 + 0.5,
      vy: Math.random() * 0.8 + 0.3,
      vx: (Math.random() - 0.5) * 0.4,
      life: Math.random() * 0.6 + 0.4
    };
  }
  function init() {
    resize();
    stars = Array.from({ length: Math.min(110, Math.floor(w / 10)) }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.65,
      r: Math.random() * 1.3 + 0.2,
      p: Math.random() * Math.PI * 2,
      s: Math.random() * 0.03 + 0.01
    }));
    embers = Array.from({ length: Math.min(45, Math.floor(w / 28)) }, () => makeEmber(true));
  }
  function frame() {
    t++;
    ctx.clearRect(0, 0, w, h);
    ctx.shadowBlur = 0;
    for (const s of stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(s.p + t * s.s));
      ctx.fillStyle = 'rgba(200,235,245,' + a.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < embers.length; i++) {
      const p = embers[i];
      p.y -= p.vy;
      p.x += p.vx + Math.sin(p.y * 0.02) * 0.25;
      const a = Math.max(0, Math.min(1, (p.y / h) * p.life + 0.1));
      ctx.fillStyle = 'rgba(255,140,60,' + a.toFixed(2) + ')';
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#ff7a2f';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      if (p.y < -10) embers[i] = makeEmber(false);
    }
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize', init);
  init();
  frame();
})();
