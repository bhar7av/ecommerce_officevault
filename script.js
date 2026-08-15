/* ============================================
   OFFICEVAULT — Interactions & Form Logic
   ============================================ */

(function () {
  'use strict';

  // ========== CUSTOM CURSOR ==========
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!isTouchDevice) {
    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    let mouseX = -100, mouseY = -100;
    let ringX = -100, ringY = -100;

    document.body.classList.add('cursor-ready');

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = mouseX + 'px';
      dot.style.top = mouseY + 'px';
    });

    // Ring lerp
    function animateRing() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.left = ringX + 'px';
      ring.style.top = ringY + 'px';
      requestAnimationFrame(animateRing);
    }
    animateRing();

    // Hover/press states
    const interactiveEls = 'a, button, input, textarea, select, label, .product-card, .pricing-card';

    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveEls)) {
        document.body.classList.add('cursor-hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveEls)) {
        document.body.classList.remove('cursor-hover');
      }
    });
    document.addEventListener('mousedown', () => document.body.classList.add('cursor-press'));
    document.addEventListener('mouseup', () => document.body.classList.remove('cursor-press'));

    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      dot.style.opacity = '1';
      ring.style.opacity = '0.55';
    });
  }

  // ========== MAGNETIC BUTTONS ==========
  if (!isTouchDevice) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        const maxPull = 10;
        const pullX = Math.max(-maxPull, Math.min(maxPull, x * 0.2));
        const pullY = Math.max(-maxPull, Math.min(maxPull, y * 0.2));
        btn.style.transform = `translate(${pullX}px, ${pullY}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
      });
    });
  }

  // ========== PULSE GRAPH ==========
  const mainTrace = document.getElementById('mainTrace');
  const ghostTrace = document.getElementById('ghostTrace');

  if (mainTrace && ghostTrace && !prefersReducedMotion) {
    let phase = 0;
    let ghostPhase = Math.PI * 0.7;
    const width = 800;
    const height = 120;
    const points = 100;

    // Noise offsets for organic feel
    let noiseA = Math.random() * 100;
    let noiseB = Math.random() * 100;

    function simplerNoise(x) {
      return Math.sin(x * 1.1) * 0.5 + Math.sin(x * 2.3) * 0.3 + Math.sin(x * 4.7) * 0.2;
    }

    function generateTrace(currentPhase, noiseOffset) {
      let pts = [];
      for (let i = 0; i <= points; i++) {
        const t = i / points;
        const x = t * width;
        const base = Math.sin(t * Math.PI * 3 + currentPhase) * 25;
        const noise = simplerNoise(t * 6 + noiseOffset) * 15;
        const y = height / 2 + base + noise;
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return pts.join(' ');
    }

    function animatePulse() {
      phase += 0.035;
      ghostPhase += 0.025;
      noiseA += 0.008;
      noiseB += 0.006;
      mainTrace.setAttribute('points', generateTrace(phase, noiseA));
      ghostTrace.setAttribute('points', generateTrace(ghostPhase, noiseB));
      requestAnimationFrame(animatePulse);
    }
    animatePulse();
  } else if (mainTrace && ghostTrace) {
    // Static traces for reduced motion
    let pts1 = [], pts2 = [];
    for (let i = 0; i <= 100; i++) {
      const t = i / 100;
      const x = t * 800;
      pts1.push(`${x},${60 + Math.sin(t * Math.PI * 3) * 20}`);
      pts2.push(`${x},${60 + Math.sin(t * Math.PI * 3 + 1) * 15}`);
    }
    mainTrace.setAttribute('points', pts1.join(' '));
    ghostTrace.setAttribute('points', pts2.join(' '));
  }

  // ========== LIVE READOUT TICKING ==========
  if (!prefersReducedMotion) {
    const slotsEl = document.getElementById('readoutSlots');
    if (slotsEl) {
      let slots = 48;
      setInterval(() => {
        // Random small fluctuation
        const delta = Math.random() < 0.5 ? -1 : 1;
        slots = Math.max(12, Math.min(99, slots + delta));
        slotsEl.textContent = slots;
      }, 3000 + Math.random() * 2000);
    }
  }

  // ========== MOBILE MENU ==========
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      hamburger.textContent = isOpen ? '✕' : '☰';
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        hamburger.textContent = '☰';
      });
    });
  }

  // ========== FORM HANDLING ==========
  const form = document.getElementById('ticketForm');
  const formSuccess = document.getElementById('formSuccess');
  const submitBtn = document.getElementById('submitBtn');
  const accessKeyInput = document.getElementById('accessKey');

  // Check if real access key is set
  const hasRealKey = accessKeyInput && accessKeyInput.value !== 'YOUR_ACCESS_KEY_HERE' && accessKeyInput.value.length > 10;

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Validate
      const name = document.getElementById('fullName').value.trim();
      const email = document.getElementById('email').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const social = document.getElementById('social').value.trim();
      const plan = document.getElementById('plan').value;

      if (!name || !email || !phone || !social || !plan) {
        shakeButton();
        return;
      }

      // Generate ticket ID
      const ticketNum = 'OV-' + Date.now().toString(36).toUpperCase();

      // Add ticket ID as hidden field
      let ticketInput = form.querySelector('input[name="ticket_id"]');
      if (!ticketInput) {
        ticketInput = document.createElement('input');
        ticketInput.type = 'hidden';
        ticketInput.name = 'ticket_id';
        form.appendChild(ticketInput);
      }
      ticketInput.value = ticketNum;

      // UI loading state
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner"></span> Submitting...';

      if (hasRealKey) {
        // Real submission via Web3Forms
        try {
          const formData = new FormData(form);
          const response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            body: formData,
          });
          const result = await response.json();

          if (result.success) {
            showSuccess(ticketNum);
          } else {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Ticket';
            alert('Something went wrong. Please try again.');
          }
        } catch (err) {
          console.error('Form submission error:', err);
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Ticket';
          alert('Network error. Please check your connection and try again.');
        }
      } else {
        // Demo mode — log to console
        console.log('=== DEMO MODE — Ticket Submitted ===');
        console.log('Ticket ID:', ticketNum);
        console.log('Name:', name);
        console.log('Email:', email);
        console.log('Phone:', phone);
        console.log('Social:', social);
        console.log('Plan:', plan);
        console.log('Message:', document.getElementById('message').value);
        console.log('====================================');
        console.log('To enable real email delivery:');
        console.log('1. Sign up at https://web3forms.com');
        console.log('2. Replace YOUR_ACCESS_KEY_HERE in index.html');

        // Simulate network delay
        setTimeout(() => showSuccess(ticketNum), 800);
      }
    });
  }

  function showSuccess(ticketNum) {
    form.classList.add('form-hidden');
    formSuccess.classList.add('show');
    document.getElementById('ticketId').textContent = ticketNum;
    // Scroll into view
    formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function shakeButton() {
    submitBtn.style.animation = 'shake 0.4s ease';
    setTimeout(() => (submitBtn.style.animation = ''), 400);
  }

  // Reset form for another submission
  window.resetForm = function () {
    form.reset();
    form.classList.remove('form-hidden');
    formSuccess.classList.remove('show');
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Ticket';
  };

  // ========== SMOOTH SCROLL FOR NAV ==========
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navHeight = document.querySelector('.nav').offsetHeight;
        const top = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 16;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ========== INTERSECTION OBSERVER — FADE IN ==========
  const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -40px 0px' };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Add fade-in to sections
  document.querySelectorAll('.product-card, .pricing-card, .stat-item, .ticket-form-wrapper, .step-card, .troubleshoot-panel, .dashboard-preview').forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });

  // CSS class for visible state
  const style = document.createElement('style');
  style.textContent = `
    .visible { opacity: 1 !important; transform: translateY(0) !important; }
    .spinner {
      display: inline-block; width: 16px; height: 16px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: #fff; border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-6px); }
      75% { transform: translateX(6px); }
    }
  `;
  document.head.appendChild(style);

  // Stagger fade-in
  document.querySelectorAll('.products-grid .product-card').forEach((card, i) => {
    card.style.transitionDelay = (i * 0.07) + 's';
  });

})();
