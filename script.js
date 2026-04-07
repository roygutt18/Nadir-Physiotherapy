/* =====================================================
   NADIR PHYSIOTHERAPY – JAVASCRIPT
   ===================================================== */

(function () {
  'use strict';

  /* ---- STICKY HEADER ---- */
  const header = document.getElementById('site-header');
  const SCROLL_THRESHOLD = 60;

  function onScroll() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- HAMBURGER MENU ---- */
  const hamburger = document.getElementById('hamburger');
  const mainNav   = document.getElementById('main-nav');

  hamburger.addEventListener('click', function () {
    const isOpen = mainNav.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on nav link click
  mainNav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      mainNav.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', function (e) {
    if (mainNav.classList.contains('open') &&
        !mainNav.contains(e.target) &&
        !hamburger.contains(e.target)) {
      mainNav.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  /* ---- SMOOTH SCROLL ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const headerH = header.offsetHeight;
        const top = target.getBoundingClientRect().top + window.scrollY - headerH - 8;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ---- SCROLL ANIMATIONS (Intersection Observer) ---- */
  const animatables = document.querySelectorAll('.animate-on-scroll');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    animatables.forEach(function (el) { observer.observe(el); });
  } else {
    // Fallback for older browsers
    animatables.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---- HERO IMAGE PARALLAX ---- */
  const heroImg = document.querySelector('.hero-img');
  if (heroImg) {
    heroImg.classList.add('loaded');

    window.addEventListener('scroll', function () {
      if (window.scrollY < window.innerHeight) {
        heroImg.style.transform = 'scale(1) translateY(' + (window.scrollY * 0.25) + 'px)';
      }
    }, { passive: true });
  }

  /* ---- TESTIMONIALS CAROUSEL ---- */
  const track  = document.getElementById('testimonials-track');
  const dots   = document.querySelectorAll('.nav-dot');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');

  if (track && dots.length) {
    let current = 0;
    let autoTimer = null;
    const cards = track.querySelectorAll('.testimonial-card');
    const total = cards.length;

    function getVisibleCount() {
      return window.innerWidth <= 768 ? 1 : 2;
    }

    function getCardWidth() {
      const visible = getVisibleCount();
      const gap = 24;
      const wrapWidth = track.parentElement.offsetWidth;
      return (wrapWidth - (gap * (visible - 1))) / visible;
    }

    function goTo(index) {
      const visible = getVisibleCount();
      const maxIndex = total - visible;
      current = Math.max(0, Math.min(index, maxIndex));

      const cardW = getCardWidth();
      const gap = 24;
      const offset = current * (cardW + gap);

      // RTL: reverse direction
      track.style.transform = 'translateX(' + offset + 'px)';

      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === current);
      });
    }

    function next() { goTo(current + 1 >= total - getVisibleCount() + 1 ? 0 : current + 1); }
    function prev() { goTo(current <= 0 ? total - getVisibleCount() : current - 1); }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () { goTo(parseInt(this.dataset.index, 10)); });
    });

    if (prevBtn) prevBtn.addEventListener('click', prev);
    if (nextBtn) nextBtn.addEventListener('click', next);

    // Touch / swipe support
    let touchStartX = 0;
    track.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    track.addEventListener('touchend', function (e) {
      const diff = touchStartX - e.changedTouches[0].clientX;
      // RTL: swipe right → previous, swipe left → next
      if (Math.abs(diff) > 40) { diff > 0 ? next() : prev(); }
    }, { passive: true });

    function startAuto() {
      autoTimer = setInterval(next, 4500);
    }
    function stopAuto() {
      clearInterval(autoTimer);
    }

    track.parentElement.addEventListener('mouseenter', stopAuto);
    track.parentElement.addEventListener('mouseleave', startAuto);

    startAuto();

    // Recalculate on resize
    window.addEventListener('resize', function () { goTo(current); });
  }

  /* ---- CARD HOVER RIPPLE ---- */
  document.querySelectorAll('.why-card, .service-card, .btn-primary, .btn-whatsapp').forEach(function (el) {
    el.addEventListener('click', function (e) {
      const ripple = document.createElement('span');
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top  - size / 2;

      ripple.style.cssText = [
        'position:absolute',
        'border-radius:50%',
        'pointer-events:none',
        'width:' + size + 'px',
        'height:' + size + 'px',
        'left:' + x + 'px',
        'top:' + y + 'px',
        'background:rgba(255,255,255,0.18)',
        'transform:scale(0)',
        'animation:ripple-anim 0.55s ease-out forwards'
      ].join(';');

      el.style.position = 'relative';
      el.style.overflow = 'hidden';
      el.appendChild(ripple);
      setTimeout(function () { ripple.remove(); }, 600);
    });
  });

  // Inject ripple keyframes
  const style = document.createElement('style');
  style.textContent = '@keyframes ripple-anim { to { transform:scale(2.5); opacity:0; } }';
  document.head.appendChild(style);

  /* ---- STICKY CTA – hide when contact section is visible ---- */
  const stickyCta = document.getElementById('sticky-cta');
  const contactSection = document.getElementById('contact');

  if (stickyCta && contactSection && 'IntersectionObserver' in window) {
    const ctaObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        stickyCta.style.opacity = entry.isIntersecting ? '0' : '1';
        stickyCta.style.pointerEvents = entry.isIntersecting ? 'none' : 'all';
      });
    }, { threshold: 0.2 });
    ctaObserver.observe(contactSection);
  }

})();
