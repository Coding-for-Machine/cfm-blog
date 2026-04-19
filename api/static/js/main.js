/* ═══════════════════════════════════════════════════════════
   INKWELL — Main JS
   ═══════════════════════════════════════════════════════════ */

// ── THEME ────────────────────────────────────────────────────────────────────
(function () {
  const saved = localStorage.getItem('iw_theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcon(theme);

  document.getElementById('themeToggle')?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('iw_theme', next);
    updateThemeIcon(next);
  });

  function updateThemeIcon(theme) {
    const sun = document.getElementById('themeIconSun');
    const moon = document.getElementById('themeIconMoon');
    if (!sun || !moon) return;
    sun.style.display  = theme === 'dark'  ? 'none' : 'block';
    moon.style.display = theme === 'light' ? 'none' : 'block';
  }
})();

// ── NAVBAR SCROLL ─────────────────────────────────────────────────────────────
(function () {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        nav.classList.toggle('scrolled', window.scrollY > 10);
        ticking = false;
      });
      ticking = true;
    }
  });
})();

// ── DROPDOWN ─────────────────────────────────────────────────────────────────
(function () {
  const btn = document.getElementById('avatarBtn');
  const menu = document.getElementById('dropdown');
  if (!btn || !menu) return;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.classList.toggle('open');
  });

  document.addEventListener('click', () => menu.classList.remove('open'));
})();

// ── MOBILE MENU ──────────────────────────────────────────────────────────────
(function () {
  const btn = document.getElementById('mobileMenuBtn');
  const nav = document.getElementById('mobileNav');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    // Animate hamburger to X
    const spans = btn.querySelectorAll('span');
    if (open) {
      spans[0].style.transform = 'rotate(45deg) translate(4px, 4px)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(4px, -4px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });
})();

// ── SCROLL TO TOP ─────────────────────────────────────────────────────────────
(function () {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

// ── TOAST ─────────────────────────────────────────────────────────────────────
window.showToast = function (msg, type = '') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast' + (type ? ' ' + type : '');
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    toast.style.transition = 'all .3s';
    setTimeout(() => toast.remove(), 350);
  }, 3000);
};

// ── WELCOME TOAST ─────────────────────────────────────────────────────────────
(function () {
  const params = new URLSearchParams(location.search);
  if (params.get('welcome') === '1') {
    setTimeout(() => showToast('🎉 Xush kelibsiz! Hisob yaratildi.', 'success'), 400);
    // clean URL
    const url = new URL(location.href);
    url.searchParams.delete('welcome');
    history.replaceState({}, '', url);
  }
})();

// ── ACTIVE NAV LINK ───────────────────────────────────────────────────────────
(function () {
  const path = location.pathname;
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === '/' && path === '/') link.classList.add('active');
    else if (href !== '/' && path.startsWith(href)) link.classList.add('active');
  });
})();

// ── SMOOTH ANCHOR ─────────────────────────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ── FORM LOADING STATE ────────────────────────────────────────────────────────
document.querySelectorAll('form').forEach(form => {
  form.addEventListener('submit', function () {
    const btn = this.querySelector('button[type="submit"]');
    if (btn && !btn.disabled) {
      btn.disabled = true;
      const originalText = btn.innerHTML;
      btn.innerHTML = '<span style="display:inline-flex;align-items:center;gap:.4rem"><span style="width:14px;height:14px;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite;display:inline-block"></span> Yuklanmoqda...</span>';
      // re-enable after 8s (failsafe)
      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = originalText;
      }, 8000);
    }
  });
});

// ── IMAGE LAZY LOAD ───────────────────────────────────────────────────────────
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        }
        observer.unobserve(img);
      }
    });
  });
  document.querySelectorAll('img[data-src]').forEach(img => observer.observe(img));
}

// ── POST CARD KEYBOARD ACCESSIBILITY ─────────────────────────────────────────
document.querySelectorAll('.post-card, .featured-card').forEach(card => {
  if (card.getAttribute('onclick')) {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  }
});
