// Subtle interactive dot-grid background (ReactBits DotGrid / Aceternity style in vanilla JS)
(function initDotGrid() {
  const canvas = document.getElementById('dot-grid-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const spacing = 28;
  const baseRadius = 1.05;
  const influenceRadius = 150;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let dots = [];

  const mouse = { x: -9999, y: -9999, targetX: -9999, targetY: -9999, active: false };

  function buildGrid() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    dots = [];
    const cols = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(height / spacing) + 1;
    const offsetX = (width - (cols - 1) * spacing) / 2;
    const offsetY = (height - (rows - 1) * spacing) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Deterministic subtle red/blue tint assignment for sparse accent dots
        const hash = (r * 31 + c * 17) % 29;
        let accent = 'neutral';
        if (hash === 3) accent = 'blue';
        else if (hash === 19) accent = 'red';

        dots.push({
          x: offsetX + c * spacing,
          y: offsetY + r * spacing,
          accent,
        });
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    if (mouse.active && !prefersReducedMotion) {
      mouse.x += (mouse.targetX - mouse.x) * 0.14;
      mouse.y += (mouse.targetY - mouse.y) * 0.14;
    }

    for (let i = 0; i < dots.length; i++) {
      const dot = dots[i];
      let alpha = 0.085;
      let radius = baseRadius;
      let color = '255, 255, 255';

      if (mouse.active && !prefersReducedMotion) {
        const dx = dot.x - mouse.x;
        const dy = dot.y - mouse.y;
        const dist = Math.hypot(dx, dy);

        if (dist < influenceRadius) {
          const t = 1 - dist / influenceRadius;
          const eased = t * t;
          alpha += eased * 0.42;
          radius += eased * 0.75;

          if (dot.accent === 'red') {
            color = '239, 68, 68';
          } else {
            color = '59, 130, 246';
          }
        }
      }

      ctx.beginPath();
      ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color}, ${alpha.toFixed(3)})`;
      ctx.fill();
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  }

  buildGrid();
  draw();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      buildGrid();
      if (prefersReducedMotion) draw();
    }, 120);
  });

  if (!prefersReducedMotion) {
    window.addEventListener('pointermove', (e) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      if (!mouse.active) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
      }
    });

    window.addEventListener('pointerleave', () => {
      mouse.active = false;
    });
  }
})();

// Mobile navigation toggle
(function initMobileNav() {
  const toggle = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (!toggle || !mobileNav) return;

  toggle.addEventListener('click', () => {
    const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isExpanded));
    mobileNav.hidden = isExpanded;
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    });
  });
})();

// Copy email button
(function initCopyEmail() {
  const btn = document.getElementById('copy-email-hero');
  const toast = document.getElementById('toast');
  if (!btn || !toast) return;

  let hideTimer;
  btn.addEventListener('click', async () => {
    const email = btn.dataset.email || 'kirandhongadi7799@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      toast.textContent = 'Email copied to clipboard';
    } catch {
      toast.textContent = email;
    }

    toast.hidden = false;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  });
})();
