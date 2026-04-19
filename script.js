/* ============================================
   Màntis — GSAP + ScrollTrigger Interactions
   Mirrors Dandy's animation approach
   ============================================ */

(function () {
  'use strict';

  // Register GSAP plugins
  gsap.registerPlugin(ScrollTrigger);

  /* ==========================================
     HEADER — scroll state
     ========================================== */
  const header = document.getElementById('header');

  ScrollTrigger.create({
    start: 'top -60',
    onUpdate: (self) => {
      header.classList.toggle('header_scrolled', self.progress > 0);
    }
  });

  /* ==========================================
     MOBILE NAV
     ========================================== */
  const burger = document.getElementById('headerBurger');
  const headerNav = document.getElementById('headerNav');

  burger.addEventListener('click', () => {
    const isOpen = headerNav.classList.toggle('header__nav_open');
    const spans = burger.querySelectorAll('span');
    if (isOpen) {
      gsap.to(spans[0], { rotation: 45, y: 6.5, duration: 0.3 });
      gsap.to(spans[1], { opacity: 0, duration: 0.2 });
      gsap.to(spans[2], { rotation: -45, y: -6.5, duration: 0.3 });
    } else {
      gsap.to(spans[0], { rotation: 0, y: 0, duration: 0.3 });
      gsap.to(spans[1], { opacity: 1, duration: 0.2 });
      gsap.to(spans[2], { rotation: 0, y: 0, duration: 0.3 });
    }
  });

  // Close on link click
  headerNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      headerNav.classList.remove('header__nav_open');
      const spans = burger.querySelectorAll('span');
      gsap.to(spans[0], { rotation: 0, y: 0, duration: 0.3 });
      gsap.to(spans[1], { opacity: 1, duration: 0.2 });
      gsap.to(spans[2], { rotation: 0, y: 0, duration: 0.3 });
    });
  });

  /* ==========================================
     HERO — entrance animation (Dandy-style staggered)
     ========================================== */
  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  heroTl
    .to('.hero__content', {
      opacity: 1,
      y: 0,
      duration: 0.9,
      delay: 0.2
    })
    .to('.hero__media', {
      opacity: 1,
      y: 0,
      duration: 0.9,
    }, '-=0.6')
    .from('.hero__scroll-indicator', {
      opacity: 0,
      duration: 0.6
    }, '-=0.3');

  /* ==========================================
     HERO — Variant Toggle
     ========================================== */
  const variantPills = document.querySelectorAll('.variant-pill');
  const heroImgStandard = document.getElementById('heroImgStandard');
  const heroImgPro = document.getElementById('heroImgPro');

  variantPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const variant = pill.dataset.variant;
      variantPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      if (variant === 'pro') {
        heroImgStandard.classList.remove('active');
        heroImgPro.classList.add('active');
      } else {
        heroImgPro.classList.remove('active');
        heroImgStandard.classList.add('active');
      }
    });
  });

  /* ==========================================
     HERO — Drag to rotate
     ========================================== */
  setupDragRotation(document.getElementById('heroMediaWrapper'));
  setupDragRotation(document.getElementById('explorerImgWrap'));

  function setupDragRotation(wrap) {
    if (!wrap) return;

    let isDragging = false;
    let startX = 0;
    let rotY = 0;
    let dragDelta = 0;
    let rafId;

    function onStart(e) {
      isDragging = true;
      startX = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
      cancelAnimationFrame(rafId);
      e.preventDefault();
    }

    function onMove(e) {
      if (!isDragging) return;
      const x = e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
      dragDelta = (x - startX) * 0.25;
      const newRot = Math.max(-25, Math.min(25, rotY + dragDelta));
      applyRotation(wrap, newRot);
    }

    function onEnd() {
      if (!isDragging) return;
      isDragging = false;
      rotY = Math.max(-25, Math.min(25, rotY + dragDelta));
      dragDelta = 0;
      easeBack();
    }

    function easeBack() {
      rotY *= 0.92;
      if (Math.abs(rotY) > 0.15) {
        applyRotation(wrap, rotY);
        rafId = requestAnimationFrame(easeBack);
      } else {
        rotY = 0;
        applyRotation(wrap, 0);
      }
    }

    function applyRotation(el, ry) {
      el.querySelectorAll('img').forEach(img => {
        img.style.transform = `perspective(1200px) rotateY(${ry}deg) rotateX(1.5deg)`;
      });
    }

    wrap.addEventListener('mousedown', onStart);
    wrap.addEventListener('touchstart', onStart, { passive: false });
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchend', onEnd);
  }

  /* ==========================================
     HERO — Scroll-driven parallax tilt
     ========================================== */
  const heroWrapper = document.getElementById('heroMediaWrapper');

  if (heroWrapper) {
    ScrollTrigger.create({
      trigger: '.hero_style-scanner',
      start: 'top top',
      end: 'bottom top',
      scrub: 0.8,
      onUpdate: (self) => {
        // Only when not being dragged
        if (heroWrapper.dataset.dragging) return;
        const progress = self.progress;
        const rotY = -6 + progress * 12;
        const rotX = 1 + progress * 2;
        heroWrapper.querySelectorAll('.hero__media-img').forEach(img => {
          img.style.transform = `perspective(1200px) rotateY(${rotY}deg) rotateX(${rotX}deg)`;
        });
      }
    });
  }

  /* ==========================================
     SCROLL ANIMATIONS — Dandy-style reveals
     Uses GSAP ScrollTrigger batch for efficiency
     ========================================== */

  // Fade-up elements
  const fadeUpEls = document.querySelectorAll('.anim-fade-up');

  fadeUpEls.forEach(el => {
    gsap.to(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        once: true,
      },
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out'
    });
  });

  // Stagger intro card items
  ScrollTrigger.batch('.intro-cards__item', {
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        stagger: 0.08,
        duration: 0.7,
        ease: 'power2.out'
      });
    },
    start: 'top 85%',
    once: true
  });

  // Set initial state for cards
  gsap.set('.intro-cards__item', { opacity: 0, y: 40 });

  // Stagger chart rows
  ScrollTrigger.batch('.charts__table-row:not(.charts__table-row_header)', {
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        x: 0,
        stagger: 0.06,
        duration: 0.6,
        ease: 'power2.out'
      });
    },
    start: 'top 90%',
    once: true
  });

  gsap.set('.charts__table-row:not(.charts__table-row_header)', { opacity: 0, x: -20 });

  // Stagger spec rows
  ScrollTrigger.batch('.specs__row', {
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        x: 0,
        stagger: 0.04,
        duration: 0.5,
        ease: 'power2.out'
      });
    },
    start: 'top 90%',
    once: true
  });

  gsap.set('.specs__row', { opacity: 0, x: -15 });

  // Pricing cards entrance
  ScrollTrigger.batch('.pricing-card', {
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        scale: 1,
        stagger: 0.12,
        duration: 0.7,
        ease: 'back.out(1.2)'
      });
    },
    start: 'top 85%',
    once: true
  });

  gsap.set('.pricing-card', { opacity: 0, y: 30, scale: 0.97 });

  // Stats bar counter animation
  ScrollTrigger.create({
    trigger: '.stats-bar',
    start: 'top 85%',
    once: true,
    onEnter: () => {
      gsap.from('.stats-bar__item', {
        opacity: 0,
        y: 20,
        stagger: 0.1,
        duration: 0.6,
        ease: 'power2.out'
      });
    }
  });

  /* ==========================================
     SWITCHBACK — Parallax on visual cards
     ========================================== */
  document.querySelectorAll('.switchback__item').forEach(item => {
    const media = item.querySelector('.switchback__item-media');
    if (media) {
      gsap.to(media, {
        scrollTrigger: {
          trigger: item,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.5,
        },
        y: -30,
        ease: 'none'
      });
    }
  });

  /* ==========================================
     FORM — Waitlist submission
     ========================================== */
  const form = document.getElementById('waitlistForm');
  const formSuccess = document.getElementById('formSuccess');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Animate form out, success in
      gsap.to(form, {
        opacity: 0,
        y: -10,
        duration: 0.35,
        onComplete: () => {
          form.style.display = 'none';
          formSuccess.classList.add('visible');
          gsap.from(formSuccess, {
            opacity: 0,
            y: 15,
            duration: 0.5,
            ease: 'power2.out'
          });
        }
      });
    });
  }

  /* ==========================================
     SMOOTH SCROLL — for anchor links
     ========================================== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

})();
