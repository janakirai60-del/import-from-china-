/* =========================================
   Import From China - Main Application
   ========================================= */

import { initHeader } from './header.js';
import {
  debounce,
  throttle,
  observeReveal,
  countUp,
  WHATSAPP_NUMBER,
  buildWhatsAppUrl,
  openWhatsApp,
  buildQuotationMessage,
  buildCategoryInquiryMessage,
} from './utils.js';

/**
 * Initialize reveal-on-scroll animations.
 */
function initRevealAnimations() {
  const revealElements = document.querySelectorAll('[data-reveal]');
  observeReveal(revealElements, { threshold: 0.15 });
}

/**
 * Initialize animated counters for stats section.
 */
function initCounters() {
  const statNumbers = document.querySelectorAll('[data-count]');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const end = parseInt(el.getAttribute('data-count'), 10);
          const prefix = el.getAttribute('data-prefix') || '';
          const suffix = el.getAttribute('data-suffix') || '';
          countUp(el, end, 1500, { prefix, suffix });
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );
  statNumbers.forEach((el) => observer.observe(el));
}

/**
 * Initialize floating WhatsApp button visibility on scroll.
 */
function initFloatingWhatsapp() {
  const btn = document.querySelector('.whatsapp-float');
  if (!btn) return;

  const updateVisibility = () => {
    if (window.scrollY > 200) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  };

  btn.addEventListener('click', () => {
    const message = `Hello Import From China! I would like to inquire about your importing services. Please share details and pricing.`;
    openWhatsApp(message);
  });

  window.addEventListener('scroll', updateVisibility, { passive: true });
  updateVisibility();
}

/**
 * Initialize product category WhatsApp buttons with configurable number.
 */
function initCategoryWhatsapp() {
  const whatsappButtons = document.querySelectorAll(
    '.category-cta .btn-whatsapp'
  );

  whatsappButtons.forEach((btn) => {
    const card = btn.closest('.category-card');
    const categoryTitle = card
      ? card.querySelector('h3')?.textContent.trim()
      : '';
    const category = card ? card.getAttribute('data-category') || '' : '';

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const message = buildCategoryInquiryMessage(categoryTitle || category);
      openWhatsApp(message);
    });
  });

  // Hero WhatsApp button
  const heroWhatsapp = document.querySelector('#hero-whatsapp');
  if (heroWhatsapp) {
    heroWhatsapp.addEventListener('click', (e) => {
      e.preventDefault();
      const message = `Hello Import From China! I saw your website and would like to inquire about your importing services from China to Nepal. Please share details and pricing.`;
      openWhatsApp(message);
    });
  }
}

/**
 * Initialize contact form to generate WhatsApp quotation message.
 */
function initContactForm() {
  const form = document.querySelector('#contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const data = {
      name: formData.get('contact-name') || '',
      email: formData.get('contact-email') || '',
      company: formData.get('contact-company') || '',
      phone: formData.get('contact-phone') || '',
      category: formData.get('contact-category') || '',
      requirements: formData.get('contact-message') || '',
      details: formData.get('contact-details') || '',
    };

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;

    btn.textContent = 'Opening WhatsApp...';
    btn.disabled = true;

    setTimeout(() => {
      const message = buildQuotationMessage(data);
      openWhatsApp(message);

      btn.textContent = originalText;
      btn.disabled = false;
      form.reset();
    }, 600);
  });
}

/**
 * Initialize newsletter signup form.
 */
function initNewsletterForm() {
  const form = document.querySelector('#newsletter-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = form.querySelector('input[type="email"]').value;
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;

    btn.textContent = 'Subscribing...';
    btn.disabled = true;

    setTimeout(() => {
      btn.textContent = 'Subscribed!';
      form.reset();
      setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
      }, 1500);
    }, 1000);
  });
}

/**
 * Initialize category search filtering.
 */
function initCategorySearch() {
  const searchInput = document.querySelector('#category-search');
  const categoryCards = document.querySelectorAll('.category-card');

  if (!searchInput || !categoryCards.length) return;

  const handleSearch = debounce((e) => {
    const query = e.target.value.toLowerCase().trim();

    categoryCards.forEach((card) => {
      const category = card.getAttribute('data-category') || '';
      const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
      const matches =
        !query ||
        category.includes(query) ||
        title.includes(query);

      card.style.display = matches ? '' : 'none';
      card.style.opacity = matches ? '1' : '0';
      card.style.transform = matches ? 'translateY(0)' : 'translateY(-20px)';
      card.style.transition = 'all 0.3s ease';

      if (matches) {
        card.style.display = 'flex';
      }
    });
  }, 200);

  searchInput.addEventListener('input', handleSearch);
}

/**
 * Initialize all application modules.
 */
function init() {
  initHeader();
  initRevealAnimations();
  initCounters();
  initFloatingWhatsapp();
  initCategoryWhatsapp();
  initContactForm();
  initNewsletterForm();
  initCategorySearch();
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Expose openWhatsApp globally for inline HTML handlers
window.openWhatsApp = openWhatsApp;
