/* ================================================================
   Heet Gala Portfolio | script.js
   Section order: home → about → experience → certifications →
                  research → projects → earlier-work → skills →
                  blog → activities → contact
   ================================================================ */

'use strict';

/* ── 1. Theme Toggle ─────────────────────────────────────────── */
const html        = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

// Default = dark. Restore saved preference.
const savedTheme = localStorage.getItem('hg-theme');
if (savedTheme === 'light') {
  html.classList.add('light');
}

themeToggle?.addEventListener('click', () => {
  const isLight = html.classList.toggle('light');
  localStorage.setItem('hg-theme', isLight ? 'light' : 'dark');
});

/* ── 2. Smooth Scroll with Navbar Offset ──────────────────────
   Intercept ALL anchor clicks that point to an id on the page.
   We read the nav height at click time so it works even if the
   nav height changes (e.g. on resize). CSS scroll-padding-top
   is also set as a backup.
─────────────────────────────────────────────────────────────── */
const navEl = document.getElementById('nav');

function getNavHeight() {
  return navEl ? navEl.offsetHeight : 64;
}

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const top = target.getBoundingClientRect().top + window.scrollY - getNavHeight() - 8;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

document.addEventListener('click', (e) => {
  // Walk up the DOM in case click was on a child element of an <a>
  const anchor = e.target.closest('a[href^="#"]');
  if (!anchor) return;

  const href = anchor.getAttribute('href');
  if (!href || href === '#') return; // plain # links: do nothing special

  const id = href.slice(1); // strip the '#'
  const target = document.getElementById(id);
  if (!target) return;

  e.preventDefault();
  scrollToSection(id);

  // Close mobile nav if open
  mobileNavEl?.classList.remove('open');
  navToggleBtn?.setAttribute('aria-expanded', 'false');
});

/* ── 3. Mobile Nav Toggle ─────────────────────────────────────── */
const navToggleBtn = document.getElementById('navToggle');
const mobileNavEl  = document.getElementById('mobileNav');

navToggleBtn?.addEventListener('click', () => {
  const open = mobileNavEl.classList.toggle('open');
  navToggleBtn.setAttribute('aria-expanded', String(open));
});

/* ── 4. Active Nav Link on Scroll ────────────────────────────── */
// ALL section IDs in page order
const SECTION_IDS = [
  'home', 'about', 'experience', 'certifications',
  'research', 'projects', 'earlier-work', 'skills',
  'blog', 'activities', 'contact'
];

function updateActiveNav() {
  // Find the last section whose top is above the midpoint of the viewport
  const midpoint = getNavHeight() + 80;
  let current = SECTION_IDS[0];

  SECTION_IDS.forEach(id => {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= midpoint) {
      current = id;
    }
  });

  // Update desktop nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    const sec = link.dataset.section;
    // Map nav sections to page IDs (some nav items cover multiple sections)
    const matches = sec === current ||
      (sec === 'projects' && (current === 'projects' || current === 'earlier-work' || current === 'skills')) ||
      (sec === 'experience' && (current === 'experience' || current === 'certifications'));
    link.classList.toggle('active', matches);
  });

  // Update mobile bottom nav links
  document.querySelectorAll('.bnav-link').forEach(link => {
    const href = link.getAttribute('href')?.slice(1);
    link.classList.toggle('active', href === current);
  });
}

window.addEventListener('scroll', () => {
  // Nav shadow
  navEl?.classList.toggle('scrolled', window.scrollY > 20);
  updateActiveNav();
}, { passive: true });

/* ── 5. Scroll-triggered Fade-In Animations ──────────────────── */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animationPlayState = 'running';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.07 });

document.querySelectorAll(
  '.card, .skill-card, .skill-tag, .cert-card, .activity-card, .research-card'
).forEach(el => {
  el.style.animationPlayState = 'paused';
  observer.observe(el);
});

/* ── 6. Blog Carousel ────────────────────────────────────────── */
const carousel   = document.getElementById('blogCarousel');
const dots       = document.querySelectorAll('.carousel-dots .dot');
const blogCards  = carousel ? [...carousel.querySelectorAll('.blog-card')] : [];
let   currentIdx = 0;

function carouselScrollTo(idx) {
  if (!carousel || !blogCards.length) return;
  currentIdx = Math.max(0, Math.min(idx, blogCards.length - 1));
  blogCards[currentIdx].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
  dots.forEach((d, i) => d.classList.toggle('active', i === currentIdx));
}

document.getElementById('carouselPrev')?.addEventListener('click', () => carouselScrollTo(currentIdx - 1));
document.getElementById('carouselNext')?.addEventListener('click', () => carouselScrollTo(currentIdx + 1));
dots.forEach(d => d.addEventListener('click', () => carouselScrollTo(Number(d.dataset.idx))));

// Sync dots when user manually swipes/scrolls
if (carousel) {
  let scrollTimer;
  carousel.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      let closest = 0, minDist = Infinity;
      blogCards.forEach((c, i) => {
        const dist = Math.abs(c.getBoundingClientRect().left - carousel.getBoundingClientRect().left);
        if (dist < minDist) { minDist = dist; closest = i; }
      });
      currentIdx = closest;
      dots.forEach((d, i) => d.classList.toggle('active', i === closest));
    }, 80);
  }, { passive: true });
}

/* ── 7. Ticker Pause on Hover ────────────────────────────────── */
const tickerEl = document.querySelector('.ticker');
if (tickerEl) {
  const wrap = tickerEl.closest('.ticker-wrap');
  wrap?.addEventListener('mouseenter', () => { tickerEl.style.animationPlayState = 'paused'; });
  wrap?.addEventListener('mouseleave', () => { tickerEl.style.animationPlayState = 'running'; });
}

/* ── 8. Contact Form ─────────────────────────────────────────── */
document.getElementById('submitBtn')?.addEventListener('click', handleSubmit);

function handleSubmit() {
  const name  = document.getElementById('formName')?.value.trim()  || '';
  const email = document.getElementById('formEmail')?.value.trim() || '';
  const msg   = document.getElementById('formMsg')?.value.trim()   || '';

  if (!name || !email || !msg) {
    showToast('Please fill in all fields ✍️');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showToast('Please enter a valid email address 📧');
    return;
  }

  const subject = encodeURIComponent(`Portfolio Contact from ${name}`);
  const body    = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${msg}`);
  window.location.href = `mailto:hgala7056@gmail.com?subject=${subject}&body=${body}`;

  // Clear fields
  ['formName', 'formEmail', 'formMsg'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  showToast('Opening your email client 🚀');

  // Give the mail client a moment to launch, then show the thank-you page
  setTimeout(() => { window.location.href = '/thank-you.html'; }, 1500);
}

// Also support legacy onclick="handleSubmit()" in markup
window.handleSubmit = handleSubmit;

/* ── 9. Toast ────────────────────────────────────────────────── */
function showToast(message) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = message;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

/* ── 10. Init ────────────────────────────────────────────────── */
updateActiveNav();
