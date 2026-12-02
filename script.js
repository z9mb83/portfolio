// ------------------------------------------------------------
// UI Logic (Menu, Scroll Reveal, Footer Year)
// ------------------------------------------------------------

// Mobile menu toggle
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
if (burger && menu) {
  burger.addEventListener('click', () => menu.classList.toggle('open'));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
}

// Reveal on scroll (also fills skill bars)
const items = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { 
    if (e.isIntersecting) { 
      e.target.classList.add('in'); 
      io.unobserve(e.target); 
    } 
  });
}, { threshold: 0.15 });
items.forEach(el => io.observe(el));

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// ------------------------------------------------------------
// Video Background Handling
// ------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const video = document.querySelector('.hero-media video');
  if (video) {
    // Ensure video plays smoothly
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        // Auto-play prevented by browser
        console.log("Video autoplay prevented by browser.", error);
      });
    }
  }
});
