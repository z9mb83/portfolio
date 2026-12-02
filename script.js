// ------------------------------------------------------------
// UI Logic (Menu, Scroll Reveal, Footer Year)
// ------------------------------------------------------------
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
burger.addEventListener('click', () => menu.classList.toggle('open'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));

const items = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15 });
items.forEach(el => io.observe(el));

document.getElementById('year').textContent = new Date().getFullYear();


// ------------------------------------------------------------
// Cosmic Dragon Animation Engine
// ------------------------------------------------------------
(function dragonEngine() {
  const canvas = document.getElementById('dragon-canvas');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  
  const ctx = canvas.getContext('2d');
  let W, H, DPR;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    // Ensure the canvas covers the hero section
    const rect = canvas.parentElement.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  window.addEventListener('resize', resize);
  resize();

  // Utility
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const TAU = Math.PI * 2;

  // Dragon Config (Matching CSS Variables)
  const CONFIG = {
    segments: 45,
    segmentSpacing: 8,
    waveAmplitude: 14,
    waveFrequency: 0.45,
    waveSpeed: 1.8,
    flapSpeed: 2.5,
    headRadius: 14,
    bodyWidth: 11,
    bodyTop: '#7fd4e8',       // --ice
    bodyBottom: '#173a55',    // Darker ice
    bodyGlow: 'rgba(127, 212, 232, 0.25)',
    wingTop: '#ff7a2f',       // --ember
    wingBottom: '#7a1d12',    // Dark ember
    spikeColor: '#ffa45c',    // --ember-hi
    hornColor: '#ff7a2f',
    eyeColor: '#ffd27a',
  };

  let time = 0;
  let mouseX = W / 2;
  let mouseY = H / 2;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Particle Starfield
  const PARTICLE_COUNT = 120;
  const particles = [];

  class Particle {
    constructor() { this.reset(true); }
    reset(initial = false) {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.size = Math.random() * 2 + 0.5;
      this.speed = Math.random() * 0.15 + 0.02;
      this.angle = Math.random() * TAU;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.baseAlpha = this.alpha;
      this.twinkle = Math.random() * TAU;
      this.twinkleSpeed = Math.random() * 2 + 1;
      if (!initial) {
        const edge = Math.floor(Math.random() * 4);
        if (edge === 0) { this.x = 0; this.y = Math.random() * H; }
        else if (edge === 1) { this.x = W; this.y = Math.random() * H; }
        else if (edge === 2) { this.y = 0; this.x = Math.random() * W; }
        else { this.y = H; this.x = Math.random() * W; }
      }
    }
    update(dt) {
      this.x += Math.cos(this.angle) * this.speed * dt * 60;
      this.y += Math.sin(this.angle) * this.speed * dt * 60;
      if (this.x < -10) this.x = W + 10;
      if (this.x > W + 10) this.x = -10;
      if (this.y < -10) this.y = H + 10;
      if (this.y > H + 10) this.y = -10;
      this.twinkle += this.twinkleSpeed * dt;
      this.alpha = this.baseAlpha * (0.6 + 0.4 * Math.sin(this.twinkle));
    }
    draw(ctx) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, TAU);
      ctx.fillStyle = `rgba(200, 235, 245, ${this.alpha})`;
      ctx.fill();
      if (this.size > 1.5) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 2.5, 0, TAU);
        const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 2.5);
        g.addColorStop(0, `rgba(127, 212, 232, ${this.alpha * 0.3})`);
        g.addColorStop(1, 'rgba(127, 212, 232, 0)');
        ctx.fillStyle = g;
        ctx.fill();
      }
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

  // Dragon Path Arrays
  const SEG = CONFIG.segments;
  const pathX = new Float32Array(SEG);
  const pathY = new Float32Array(SEG);
  const pathAngle = new Float32Array(SEG);

  function getHeadPosition(t) {
    const margin = 120;
    const cx = W / 2;
    const cy = H / 2;
    
    // Wide, sweeping figure-8 style movement
    const swayX = Math.sin(t * 0.35) * (W * 0.35);
    const bobY = Math.sin(t * 0.5 + 1.2) * (H * 0.2);
    
    const mx = (mouseX - W / 2) * 0.05;
    const my = (mouseY - H / 2) * 0.05;

    return { 
      x: clamp(cx + swayX + mx, margin, W - margin), 
      y: clamp(cy + bobY + my, margin, H - margin) 
    };
  }

  function computeDragonPath(t) {
    const head = getHeadPosition(t);
    pathX[0] = head.x;
    pathY[0] = head.y;

    const ahead = getHeadPosition(t + 0.08);
    pathAngle[0] = Math.atan2(ahead.y - head.y, ahead.x - head.x);

    for (let i = 1; i < SEG; i++) {
      const prevX = pathX[i - 1];
      const prevY = pathY[i - 1];
      const prevAngle = pathAngle[i - 1];

      const baseAngle = prevAngle + Math.PI;
      const wavePhase = i * CONFIG.waveFrequency - t * CONFIG.waveSpeed;
      const waveOffset = Math.sin(wavePhase) * CONFIG.waveAmplitude;
      const perpAngle = baseAngle + Math.PI / 2;

      const px = prevX + Math.cos(baseAngle) * CONFIG.segmentSpacing;
      const py = prevY + Math.sin(baseAngle) * CONFIG.segmentSpacing;

      pathX[i] = px + Math.cos(perpAngle) * waveOffset;
      pathY[i] = py + Math.sin(perpAngle) * waveOffset;
      pathAngle[i] = Math.atan2(pathY[i] - prevY, pathX[i] - prevX);
    }
  }

  // --- Drawing Functions ---

  function drawBody(ctx) {
    const leftPoints = [];
    const rightPoints = [];

    for (let i = 0; i < SEG; i++) {
      const taper = 1.0 - (i / SEG) * 0.85;
      const halfWidth = (CONFIG.bodyWidth * taper) / 2 + 1;
      const perp = pathAngle[i] + Math.PI / 2;

      leftPoints.push({ x: pathX[i] + Math.cos(perp) * halfWidth, y: pathY[i] + Math.sin(perp) * halfWidth });
      rightPoints.push({ x: pathX[i] - Math.cos(perp) * halfWidth, y: pathY[i] - Math.sin(perp) * halfWidth });
    }

    ctx.beginPath();
    ctx.moveTo(leftPoints[0].x, leftPoints[0].y);
    for (let i = 1; i < SEG; i++) ctx.lineTo(leftPoints[i].x, leftPoints[i].y);
    for (let i = SEG - 1; i >= 0; i--) ctx.lineTo(rightPoints[i].x, rightPoints[i].y);
    ctx.closePath();

    const bodyGrad = ctx.createLinearGradient(pathX[0], pathY[0], pathX[SEG - 1], pathY[SEG - 1]);
    bodyGrad.addColorStop(0, CONFIG.bodyTop);
    bodyGrad.addColorStop(1, CONFIG.bodyBottom);

    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = CONFIG.bodyGlow;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Shimmer lines
    ctx.beginPath();
    for (let i = 0; i < SEG; i += 3) {
      ctx.moveTo(leftPoints[i].x, leftPoints[i].y);
      ctx.lineTo(rightPoints[i].x, rightPoints[i].y);
    }
    ctx.strokeStyle = 'rgba(200, 240, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function drawHead(ctx) {
    ctx.save();
    ctx.translate(pathX[0], pathY[0]);
    ctx.rotate(pathAngle[0]);

    // Head shape
    const hr = CONFIG.headRadius;
    ctx.beginPath();
    ctx.ellipse(0, 0, hr * 1.2, hr, 0, 0, TAU);
    const headGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, hr * 1.5);
    headGrad.addColorStop(0, '#a3e8f7');
    headGrad.addColorStop(1, '#2a7fa0');
    ctx.fillStyle = headGrad;
    ctx.fill();

    // Eye
    ctx.beginPath();
    ctx.arc(4, -3, 3.5, 0, TAU);
    ctx.fillStyle = CONFIG.eyeColor;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(5, -3, 1.5, 0, TAU);
    ctx.fillStyle = '#1a1a2e';
    ctx.fill();
    
    // Eye Glow
    ctx.beginPath();
    ctx.arc(4, -3, 7, 0, TAU);
    const eyeGlow = ctx.createRadialGradient(4, -3, 0, 4, -3, 7);
    eyeGlow.addColorStop(0, 'rgba(255, 210, 122, 0.6)');
    eyeGlow.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = eyeGlow;
    ctx.fill();

    // Horns
    ctx.beginPath();
    ctx.moveTo(-6, -8); ctx.lineTo(-16, -18); ctx.lineTo(-8, -4); ctx.closePath();
    ctx.fillStyle = CONFIG.hornColor; ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-4, -10); ctx.lineTo(-12, -22); ctx.lineTo(-6, -6); ctx.closePath();
    ctx.fillStyle = CONFIG.hornColor; ctx.fill();

    // Snout accent
    ctx.beginPath();
    ctx.moveTo(12, -2); ctx.lineTo(18, 0); ctx.lineTo(12, 2); ctx.closePath();
    ctx.fillStyle = '#7fd4e8'; ctx.fill();

    ctx.restore();
  }

  function drawWings(ctx, t) {
    const anchorIdx = 6;
    const ax = pathX[anchorIdx], ay = pathY[anchorIdx];
    const angle = pathAngle[anchorIdx];
    const flap = Math.sin(t * CONFIG.flapSpeed) * 0.6 + 0.4;
    
    const wingSpan = 70, wingHeight = 60;
    const perpAngle = angle + Math.PI / 2;

    // Back wing
    drawSingleWing(ctx, ax, ay, perpAngle, -wingSpan * 0.9, wingHeight * 0.9, flap * 0.7, angle, 'rgba(150, 70, 20, 0.6)', 'rgba(90, 30, 10, 0.6)');
    // Front wing
    drawSingleWing(ctx, ax, ay, perpAngle, wingSpan, wingHeight, flap, angle, CONFIG.wingTop, CONFIG.wingBottom);
  }

  function drawSingleWing(ctx, ax, ay, perpAngle, span, height, flap, bodyAngle, topColor, bottomColor) {
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(bodyAngle);

    const tipX = span;
    const tipY = -height * flap;
    const ctrlX = span * 0.5, ctrlY = -height * flap * 0.8;
    const ctrl2X = span * 0.8, ctrl2Y = -height * flap * 0.3;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.quadraticCurveTo(ctrl2X, ctrl2Y, 0, 0);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, 0, tipX, tipY);
    grad.addColorStop(0, topColor);
    grad.addColorStop(0.7, bottomColor);
    grad.addColorStop(1, 'rgba(0,0,0,0.1)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Membrane lines
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.strokeStyle = 'rgba(255, 220, 160, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    for (let i = 1; i <= 3; i++) {
      const frac = i / 4;
      const vx = lerp(0, ctrlX, frac), vy = lerp(0, ctrlY, frac);
      const ex = lerp(ctrlX, tipX, frac), ey = lerp(ctrlY, tipY, frac);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(vx, vy, ex, ey);
      ctx.strokeStyle = 'rgba(255, 220, 160, 0.15)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSpikes(ctx, t) {
    for (let i = 2; i < SEG - 2; i += 3) {
      const x = pathX[i], y = pathY[i];
      const perp = pathAngle[i] - Math.PI / 2;
      const spikeLen = 7 + Math.sin(i * 0.8 + t * 2) * 3;
      const sx = x + Math.cos(perp) * spikeLen;
      const sy = y + Math.sin(perp) * spikeLen;

      ctx.beginPath();
      ctx.moveTo(x + Math.cos(perp + Math.PI / 2) * 3, y + Math.sin(perp + Math.PI / 2) * 3);
      ctx.lineTo(sx, sy);
      ctx.lineTo(x + Math.cos(perp - Math.PI / 2) * 3, y + Math.sin(perp - Math.PI / 2) * 3);
      ctx.closePath();

      const spikeGrad = ctx.createLinearGradient(x, y, sx, sy);
      spikeGrad.addColorStop(0, CONFIG.spikeColor);
      spikeGrad.addColorStop(1, '#ffd27a');
      ctx.fillStyle = spikeGrad;
      ctx.fill();
    }
  }

  function drawTail(ctx) {
    const idx = SEG - 1;
    ctx.save();
    ctx.translate(pathX[idx], pathY[idx]);
    ctx.rotate(pathAngle[idx]);

    const len = 20, w = 12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-len, -w * 0.6);
    ctx.lineTo(-len * 0.7, 0);
    ctx.lineTo(-len, w * 0.6);
    ctx.closePath();

    const tailGrad = ctx.createLinearGradient(0, 0, -len, 0);
    tailGrad.addColorStop(0, '#2a7fa0');
    tailGrad.addColorStop(1, 'rgba(40, 100, 180, 0.2)');
    ctx.fillStyle = tailGrad;
    ctx.fill();
    ctx.restore();

    // Glow
    const g = ctx.createRadialGradient(pathX[idx], pathY[idx], 0, pathX[idx], pathY[idx], 15);
    g.addColorStop(0, 'rgba(127, 212, 232, 0.4)');
    g.addColorStop(1, 'rgba(127, 212, 232, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(pathX[idx], pathY[idx], 15, 0, TAU);
    ctx.fill();
  }

  function drawHeadGlow(ctx) {
    const g = ctx.createRadialGradient(pathX[0], pathY[0], 0, pathX[0], pathY[0], 150);
    g.addColorStop(0, 'rgba(127, 212, 232, 0.15)');
    g.addColorStop(1, 'rgba(127, 212, 232, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(pathX[0], pathY[0], 150, 0, TAU);
    ctx.fill();
  }

  // Animation Loop
  let lastTime = performance.now();

  function animate(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    time += dt;

    ctx.clearRect(0, 0, W, H);

    // Draw Particles
    for (const p of particles) {
      p.update(dt);
      p.draw(ctx);
    }

    // Draw Dragon
    computeDragonPath(time);
    drawHeadGlow(ctx);
    drawWings(ctx, time);
    drawBody(ctx);
    drawSpikes(ctx, time);
    drawTail(ctx);
    drawHead(ctx);

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
})();
