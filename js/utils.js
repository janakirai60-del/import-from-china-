/* =========================================
   Import From China - WhatsApp Configuration
   ========================================= */

/**
 * WhatsApp phone number (international format, without + or spaces).
 * Update this value to change the WhatsApp number site-wide.
 * Example: "97715551234" for Nepal, "8613800138000" for China.
 */
export const WHATSAPP_NUMBER = "8617875480617";

/**
 * Build a WhatsApp click-to-chat URL.
 * @param {string} message - Pre-filled message text
 * @returns {string} WhatsApp web URL
 */
export function buildWhatsAppUrl(message = "") {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
}

/**
 * Open WhatsApp chat with a pre-filled message.
 * @param {string} message - Pre-filled message text
 */
export function openWhatsApp(message = "") {
  window.open(buildWhatsAppUrl(message), "_blank", "noopener");
}

/**
 * Build a quotation inquiry message from form data.
 * @param {Object} data - Form data
 * @returns {string} Formatted WhatsApp message
 */
export function buildQuotationMessage(data) {
  const lines = [
    "*New Import Quotation Request*",
    "",
    `*Name:* ${data.name || "Not provided"}`,
    `*Company:* ${data.company || "Not provided"}`,
    `*Email:* ${data.email || "Not provided"}`,
    `*Phone:* ${data.phone || "Not provided"}`,
    "",
    "*Product Requirements:*",
    data.requirements || "Not specified",
    "",
    "*Product Category:*",
    data.category || "Not specified",
    "",
    "*Additional Details:*",
    data.details || "None",
    "",
    "Please send me a quotation.",
  ];
  return lines.join("\n");
}

/**
 * Build a category inquiry message.
 * @param {string} category - Product category name
 * @returns {string} Formatted WhatsApp message
 */
export function buildCategoryInquiryMessage(category) {
  return `Hello! I'm interested in importing the following product category from China:\n\n*Category:* ${category}\n\nPlease share details, pricing, and MOQ. Thank you!`;
}

/**
 * Debounce function to limit rate of function execution.
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function to limit rate of function execution.
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
export function throttle(func, limit) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Select an element or null.
 * @param {string} selector - CSS selector
 * @param {Element} [scope=document] - Scope to search within
 * @returns {Element|null}
 */
export function $(selector, scope = document) {
  return scope.querySelector(selector);
}

/**
 * Select all elements matching selector.
 * @param {string} selector - CSS selector
 * @param {Element} [scope=document] - Scope to search within
 * @returns {NodeList}
 */
export function $$(selector, scope = document) {
  return scope.querySelectorAll(selector);
}

/**
 * Add class to element.
 * @param {Element} el - Element
 * @param {string} className - Class name to add
 */
export function addClass(el, className) {
  if (el && className) el.classList.add(className);
}

/**
 * Remove class from element.
 * @param {Element} el - Element
 * @param {string} className - Class name to remove
 */
export function removeClass(el, className) {
  if (el && className) el.classList.remove(className);
}

/**
 * Toggle class on element.
 * @param {Element} el - Element
 * @param {string} className - Class name to toggle
 * @param {boolean} [force] - Force add/remove
 */
export function toggleClass(el, className, force) {
  if (el) el.classList.toggle(className, force);
}

/**
 * Check if element has class.
 * @param {Element} el - Element
 * @param {string} className - Class name to check
 * @returns {boolean}
 */
export function hasClass(el, className) {
  return el ? el.classList.contains(className) : false;
}

/**
 * Create an element with attributes.
 * @param {string} tag - Tag name
 * @param {Object} [attrs] - Attributes to set
 * @returns {Element}
 */
export function createEl(tag, attrs = {}) {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (key === "text") {
      el.textContent = value;
    } else if (key === "html") {
      el.innerHTML = value;
    } else if (key === "events") {
      Object.entries(value).forEach(([event, handler]) => {
        el.addEventListener(event, handler);
      });
    } else {
      el.setAttribute(key, value);
    }
  });
  return el;
}

/**
 * Format a number with commas.
 * @param {number} num - Number to format
 * @returns {string}
 */
export function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Smooth scroll to element.
 * @param {string|Element} target - Selector or element
 * @param {number} [offset=0] - Offset in pixels
 */
export function scrollToElement(target, offset = 0) {
  const el =
    typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return;
  const elementPosition = el.getBoundingClientRect().top;
  const offsetPosition = elementPosition + window.pageYOffset - offset;
  window.scrollTo({ top: offsetPosition, behavior: "smooth" });
}

/**
 * Animate a number counting up.
 * @param {Element} el - Element to display number
 * @param {number} end - Target number
 * @param {number} [duration=1000] - Duration in ms
 * @param {Object} [options] - Options
 */
export function countUp(el, end, duration = 1000, options = {}) {
  const { prefix = "", suffix = "", decimals = 0, start = 0 } = options;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const current = Math.floor(start + (end - start) * progress);
    const formatted = formatNumber(current).replace(
      /\B(?=(\d{3})+(?!\d))/g,
      ","
    );
    el.textContent = `${prefix}${formatted}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

/**
 * IntersectionObserver helper for reveal-on-scroll.
 * @param {NodeList|Element[]} elements - Elements to observe
 * @param {Object} [options] - Observer options
 * @returns {IntersectionObserver}
 */
export function observeReveal(elements, options = {}) {
  const { threshold = 0.1, rootMargin = "0px 0px -50px 0px" } = options;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold, rootMargin }
  );

  elements.forEach((el) => observer.observe(el));
  return observer;
}
