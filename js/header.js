/* =========================================
   Import From China - Header JavaScript
   Mobile menu • Smooth scroll • Sticky state • Scroll spy
   ========================================= */

/**
 * Toggle mobile navigation menu with backdrop.
 */
function initMobileMenu() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const menu = document.querySelector('[data-nav-menu]');
  const overlay = document.querySelector('.mobile-overlay');
  const links = document.querySelectorAll('.navbar-link');

  if (!toggle || !menu) return;

  function closeMenu() {
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('open');
    if (overlay) overlay.classList.remove('visible');
    document.body.style.overflow = '';
  }

  function openMenu() {
    toggle.setAttribute('aria-expanded', 'true');
    menu.classList.add('open');
    if (overlay) overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    isOpen ? closeMenu() : openMenu();
  });

  links.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  if (overlay) {
    overlay.addEventListener('click', closeMenu);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
    }
  });
}

/**
 * Smooth scroll to anchor targets, accounting for fixed header height.
 */
function initSmoothScroll() {
  const getHeaderHeight = () => {
    const header = document.querySelector('.site-header');
    return header ? header.offsetHeight : 0;
  };

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const headerHeight = getHeaderHeight();
      const targetPosition = target.getBoundingClientRect().top + window.pageYOffset;

      window.scrollTo({
        top: targetPosition - headerHeight,
        behavior: 'smooth',
      });
    });
  });
}

/**
 * Update active nav link based on scroll position (scroll spy).
 */
function initScrollSpy() {
  const links = document.querySelectorAll('.navbar-link[href^="#"]');
  if (!links.length) return;

  const observerOptions = {
    threshold: 0.28,
    rootMargin: `-80px 0% -60% 0%`,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        links.forEach((link) => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, observerOptions);

  links.forEach((link) => {
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) {
      const target = document.querySelector(href);
      if (target) observer.observe(target);
    }
  });
}

/**
 * Toggle .scrolled class on header based on scroll position.
 */
function initHeaderScrollState() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const update = () => {
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/**
 * Initialize all header behaviors.
 */
export function initHeader() {
  initMobileMenu();
  initSmoothScroll();
  initScrollSpy();
  initHeaderScrollState();
}
