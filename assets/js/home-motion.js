/**
 * THE CENTRE FOR POLITICS (TCP)
 * Home Page Motion Layer — loaded after main.js on index.html only.
 */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  document.addEventListener('DOMContentLoaded', () => {
    initRevealLifecycle();
    initGridStagger();
    initScrollProgress();
    initRipple();
    if (reduceMotion) {
      initHeroNetwork(true);
      return;
    }
    initHeroNetwork(false);
    initHeroParallax();
    if (finePointer) {
      initMagneticButtons();
      initCardTilt();
    }
  });

  /* -----------------------------------------------------------
   * Mark reveals as "done" once their entrance has played, so
   * hover transitions become snappy and lose stagger delays.
   * ----------------------------------------------------------- */
  function initRevealLifecycle() {
    const els = document.querySelectorAll('.reveal');
    const finish = (el) => {
      const delay = parseFloat(getComputedStyle(el).transitionDelay) || 0;
      setTimeout(() => {
        el.classList.add('reveal-done');
        el.style.transitionDelay = '';
      }, delay * 1000 + 1250);
    };

    const mo = new MutationObserver((records) => {
      records.forEach((r) => {
        const el = r.target;
        if (el.classList.contains('revealed') && !el.dataset.revealTracked) {
          el.dataset.revealTracked = '1';
          finish(el);
        }
      });
    });
    els.forEach((el) => {
      if (el.classList.contains('revealed')) {
        el.dataset.revealTracked = '1';
        finish(el);
      } else {
        mo.observe(el, { attributes: true, attributeFilter: ['class'] });
      }
    });
  }

  /* -----------------------------------------------------------
   * Stagger grid children by column so each row cascades in.
   * ----------------------------------------------------------- */
  function initGridStagger() {
    const grids = document.querySelectorAll(
      '.courses-grid, .features-grid, .domains-grid, .careers-grid, .career-pillars-grid, .audience-grid, .tcp-alumni-grid, .gallery-grid, .testimonials-grid, .contact-card-list'
    );
    grids.forEach((grid) => {
      const items = Array.from(grid.children).filter((c) => c.classList.contains('reveal'));
      if (!items.length) return;
      const firstTop = items[0].offsetTop;
      const cols = Math.max(1, items.filter((el) => el.offsetTop === firstTop).length);
      const step = grid.classList.contains('audience-grid') ? 60 : 110;
      items.forEach((el, i) => {
        el.classList.remove('delay-100', 'delay-200', 'delay-300', 'delay-400', 'delay-500', 'delay-600');
        el.style.transitionDelay = `${(i % cols) * step}ms`;
      });
    });
  }

  /* -----------------------------------------------------------
   * Thin aurora bar showing reading progress.
   * ----------------------------------------------------------- */
  function initScrollProgress() {
    const bar = document.createElement('div');
    bar.className = 'tcp-scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      bar.style.transform = `scaleX(${p})`;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  /* -----------------------------------------------------------
   * Constellation network in the hero — "connecting leaders".
   * ----------------------------------------------------------- */
  function initHeroNetwork(staticOnly) {
    const hero = document.querySelector('.hero-section');
    const host = hero && hero.querySelector('.hero-aurora-bg');
    if (!host) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'hero-network';
    host.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const LINK = 130;
    const MOUSE_LINK = 170;
    let w = 0, h = 0, dpr = 1, points = [];
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth;
      h = hero.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const density = finePointer ? 16000 : 26000;
      const count = Math.max(20, Math.min(75, Math.round((w * h) / density)));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.4 + 0.8,
        green: Math.random() < 0.3,
      }));
    }

    function draw(move) {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        if (move) {
          // gentle attraction toward the cursor
          const mdx = mouse.x - p.x, mdy = mouse.y - p.y;
          const md = Math.hypot(mdx, mdy);
          if (md < MOUSE_LINK && md > 1) {
            p.vx += (mdx / md) * 0.012;
            p.vy += (mdy / md) * 0.012;
          }
          p.vx *= 0.995; p.vy *= 0.995;
          const speed = Math.hypot(p.vx, p.vy);
          if (speed < 0.08) { p.vx *= 1.05; p.vy *= 1.05; }
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }

        for (let j = i + 1; j < points.length; j++) {
          const q = points[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const d = dx * dx + dy * dy;
          if (d < LINK * LINK) {
            const a = (1 - Math.sqrt(d) / LINK) * 0.22;
            ctx.strokeStyle = `rgba(0, 245, 155, ${a})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        const md2 = Math.hypot(mouse.x - p.x, mouse.y - p.y);
        if (md2 < MOUSE_LINK) {
          ctx.strokeStyle = `rgba(0, 201, 255, ${(1 - md2 / MOUSE_LINK) * 0.45})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.fillStyle = p.green ? 'rgba(0, 245, 155, 0.85)' : 'rgba(241, 247, 250, 0.55)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    resize();
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); if (staticOnly) draw(false); }, 150);
    });

    if (staticOnly) { draw(false); return; }

    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });

    let running = false, rafId = 0;
    const loop = () => { draw(true); rafId = requestAnimationFrame(loop); };
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) { running = true; loop(); }
      else if (!entry.isIntersecting && running) { running = false; cancelAnimationFrame(rafId); }
    }).observe(hero);
  }

  /* -----------------------------------------------------------
   * Hero depth: background drifts with scroll + cursor,
   * copy eases up and fades as you scroll away.
   * ----------------------------------------------------------- */
  function initHeroParallax() {
    const hero = document.querySelector('.hero-section');
    if (!hero) return;
    const bg = hero.querySelector('.hero-aurora-bg');
    const content = hero.querySelector('.hero-content');
    let sy = 0, mx = 0, my = 0, ticking = false;

    const apply = () => {
      const limit = hero.offsetHeight;
      if (sy <= limit) {
        if (bg) bg.style.transform = `translate3d(${mx * -18}px, ${sy * 0.35 + my * -14}px, 0)`;
        if (content) {
          content.style.transform = `translate3d(0, ${sy * 0.12}px, 0)`;
          content.style.opacity = String(Math.max(0, 1 - sy / (limit * 0.9)));
        }
      }
      ticking = false;
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(apply); } };

    window.addEventListener('scroll', () => { sy = window.scrollY; request(); }, { passive: true });
    if (finePointer) {
      hero.addEventListener('mousemove', (e) => {
        mx = e.clientX / window.innerWidth - 0.5;
        my = e.clientY / window.innerHeight - 0.5;
        request();
      });
    }
  }

  /* -----------------------------------------------------------
   * Magnetic CTAs — buttons lean toward the cursor.
   * ----------------------------------------------------------- */
  function initMagneticButtons() {
    const btns = document.querySelectorAll('.hero-actions .btn, .cta-buttons .btn, .nav-cta-group .btn-primary');
    btns.forEach((btn) => {
      btn.classList.add('btn-magnetic');
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.22}px, ${y * 0.35 - 2}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* -----------------------------------------------------------
   * Click ripple on every button.
   * ----------------------------------------------------------- */
  function initRipple() {
    if (reduceMotion) return;
    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('.btn');
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const ripple = document.createElement('span');
      ripple.className = 'tcp-ripple';
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - r.left - size / 2}px`;
      ripple.style.top = `${e.clientY - r.top - size / 2}px`;
      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  }

  /* -----------------------------------------------------------
   * 3D tilt on course & testimonial cards.
   * ----------------------------------------------------------- */
  function initCardTilt() {
    const cards = document.querySelectorAll('.course-card, .testimonial-card, .tcp-alumni-card, .career-pillar-card');
    cards.forEach((card) => {
      const lift = card.classList.contains('course-card') ? -8 : -6;
      card.addEventListener('mousemove', (e) => {
        if (!card.classList.contains('reveal-done')) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add('tilt-active');
        card.style.transform = `perspective(1000px) translateY(${lift}px) rotateX(${py * -7}deg) rotateY(${px * 7}deg)`;
      });
      card.addEventListener('mouseleave', () => {
        card.classList.remove('tilt-active');
        card.style.transform = '';
      });
    });
  }
})();
