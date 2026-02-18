/* ============================================================
   AutoEdge — script.js
   Vanilla JavaScript: nav scroll, mobile menu, reveal,
   smooth scroll, form validation
   ============================================================ */

'use strict';

/* ── Utilities ──────────────────────────────────────────────── */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ── Navbar: scroll state ───────────────────────────────────── */
(function initNavbar() {
  const navbar = qs('#navbar');
  if (!navbar) return;

  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on load
})();

/* ── Mobile menu toggle ─────────────────────────────────────── */
(function initMobileMenu() {
  const toggle   = qs('#navToggle');
  const navLinks = qs('#navLinks');
  if (!toggle || !navLinks) return;

  function closeMenu() {
    navLinks.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close on nav link click
  qsa('.nav-link', navLinks).forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && !toggle.contains(e.target)) {
      closeMenu();
    }
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
})();

/* ── Hero reveal animation ──────────────────────────────────── */
(function initHeroReveal() {
  const items = qsa('[data-reveal]');
  if (!items.length) return;

  // Stagger in after a short paint delay
  requestAnimationFrame(() => {
    items.forEach((el, i) => {
      setTimeout(() => el.classList.add('revealed'), i * 120);
    });
  });
})();

/* ── Section scroll reveal (IntersectionObserver) ──────────── */
(function initScrollReveal() {
  // Add .reveal-item to cards and notable elements dynamically
  const targets = qsa([
    '.service-card',
    '.pricing-card',
    '.about-copy',
    '.about-visual',
    '.contact-info',
    '.contact-form-wrap',
    '.map-placeholder',
    '.section-header',
  ].join(','));

  targets.forEach(el => {
    // Don't add to hero (handled separately)
    if (!el.closest('.hero')) el.classList.add('reveal-item');
  });

  if (!('IntersectionObserver' in window)) {
    // Fallback: show everything
    qsa('.reveal-item').forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const siblings = [...(el.parentElement?.children || [])];
        const index = siblings.indexOf(el);

        // Stagger siblings that enter together
        el.style.transitionDelay = `${index * 60}ms`;
        el.classList.add('visible');
        observer.unobserve(el);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  });

  qsa('.reveal-item').forEach(el => observer.observe(el));
})();

/* ── Smooth scroll for anchor links (polyfill for older iOS) ── */
(function initSmoothScroll() {
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    const id = anchor.getAttribute('href');
    if (id === '#') return;

    const target = qs(id);
    if (!target) return;

    e.preventDefault();

    const navH = parseInt(getComputedStyle(document.documentElement)
      .getPropertyValue('--nav-h'), 10) || 72;

    const top = target.getBoundingClientRect().top + window.scrollY - navH;

    window.scrollTo({ top, behavior: 'smooth' });
  });
})();

/* ── Active nav link on scroll ──────────────────────────────── */
(function initActiveNav() {
  const sections = qsa('section[id]');
  const links    = qsa('.nav-link');
  if (!sections.length || !links.length) return;

  const navH = parseInt(getComputedStyle(document.documentElement)
    .getPropertyValue('--nav-h'), 10) || 72;

  function updateActive() {
    let current = '';

    sections.forEach(section => {
      const top = section.getBoundingClientRect().top;
      if (top <= navH + 80) current = section.id;
    });

    links.forEach(link => {
      const href = link.getAttribute('href')?.replace('#', '');
      link.style.color = href === current
        ? 'var(--c-white)'
        : '';
      if (href === current) {
        link.style.setProperty('--after-width', '100%');
      }
    });
  }

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
})();

/* ── Contact form validation & submission ───────────────────── */
(function initContactForm() {
  const form    = qs('#contactForm');
  const success = qs('#formSuccess');
  if (!form) return;

  const requiredFields = qsa('[required]', form);

  function validateField(field) {
    let valid = true;

    if (field.tagName === 'SELECT') {
      valid = field.value !== '';
    } else if (field.type === 'email') {
      valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
    } else {
      valid = field.value.trim() !== '';
    }

    field.classList.toggle('invalid', !valid);
    return valid;
  }

  // Live validation on blur
  requiredFields.forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('invalid')) validateField(field);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let allValid = true;

    requiredFields.forEach(field => {
      if (!validateField(field)) allValid = false;
    });

    if (!allValid) {
      // Focus first invalid field
      const firstInvalid = qs('.invalid', form);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Simulate async submission
    const submitBtn = qs('[type="submit"]', form);
    const origText  = submitBtn.textContent;
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;

    setTimeout(() => {
      form.reset();
      submitBtn.textContent = origText;
      submitBtn.disabled = false;

      if (success) {
        success.removeAttribute('hidden');
        success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        setTimeout(() => success.setAttribute('hidden', ''), 6000);
      }
    }, 1200);
  });
})();

/* ── Footer year ────────────────────────────────────────────── */
(function setYear() {
  const el = qs('#year');
  if (el) el.textContent = new Date().getFullYear();
})();
