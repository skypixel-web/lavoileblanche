// Header: transparent over the hero, solid cream after it
const header = document.getElementById('header');
const hero = document.querySelector('.hero');
const setHeader = () => {
  header.classList.toggle('solid', !hero || window.scrollY > hero.offsetHeight - 80);
};
setHeader();
window.addEventListener('scroll', setHeader, { passive: true });

// Menu overlay
const menuBtn = document.getElementById('menuBtn');
const overlay = document.getElementById('overlay');
const toggleMenu = (open) => {
  document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  overlay.setAttribute('aria-hidden', !open);
  document.body.style.overflow = open ? 'hidden' : '';
};
menuBtn.addEventListener('click', () => toggleMenu(!document.body.classList.contains('menu-open')));
overlay.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });

// Photo strip arrow
const strip = document.getElementById('strip');
const stripNext = document.getElementById('stripNext');
if (strip && stripNext) stripNext.addEventListener('click', () => {
  const step = strip.querySelector('figure').offsetWidth + 12;
  const atEnd = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4;
  strip.scrollTo({ left: atEnd ? 0 : strip.scrollLeft + step, behavior: 'smooth' });
});

// Illustrations: gentle parallax, and the white sail crossing as you scroll
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const layers = [...document.querySelectorAll('.parallax')];
const sail = document.getElementById('sailboat');
const lane = sail && sail.parentElement;
let ticking = false;
const animateArt = () => {
  ticking = false;
  const vh = window.innerHeight;
  layers.forEach(el => {
    const r = el.parentElement.getBoundingClientRect();
    const mid = r.top + r.height / 2 - vh / 2;       // 0 when the section is centred
    const y = -mid * parseFloat(el.dataset.speed || 0);
    const x = -mid * parseFloat(el.dataset.x || 0);
    const flip = el.classList.contains('events-swallows') ? ' scaleX(-1)' : '';
    el.style.transform = `translate3d(${x}px, ${y}px, 0)${flip}`;
  });
  if (lane) {
    const r = lane.getBoundingClientRect();
    // 0 when the lane enters at the bottom, 1 when it leaves at the top
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    const travel = lane.clientWidth - sail.clientWidth;
    const bob = Math.sin(p * Math.PI * 6) * 3;
    sail.style.transform = `translate3d(${(-0.15 + p * 1.15) * travel}px, ${bob}px, 0) rotate(${bob * 0.4}deg)`;
  }
};
if (!reduce) {
  animateArt();
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(animateArt); } }, { passive: true });
  window.addEventListener('resize', animateArt);
}

// Fade and soften in on scroll
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Draft review note: hide on tap, stay hidden for this visit
const draftNote = document.getElementById('draftNote');
if (draftNote) {
  try { if (sessionStorage.getItem('lvbDraftNote') === 'hidden') draftNote.classList.add('hide'); } catch (e) {}
  document.getElementById('draftClose').addEventListener('click', () => {
    draftNote.classList.add('hide');
    try { sessionStorage.setItem('lvbDraftNote', 'hidden'); } catch (e) {}
  });
}
