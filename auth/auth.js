/* =========================================
   Import From China - Authentication JavaScript
   Demo mode: Frontend-only, no real authentication
   ========================================= */

const DEMO_MODE = true;

const IS_VALID_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IS_VALID_NEPAL_PHONE = /^9[0-9]{9}$/;

/**
 * Show a message in the message container
 */
function showMessage(containerId, text, type = 'error') {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.textContent = text;
  container.className = `auth-message ${type}`;
  container.style.display = 'flex';

  setTimeout(() => {
    container.style.display = 'none';
  }, 5000);
}

/**
 * Hide message container
 */
function hideMessage(containerId) {
  const container = document.getElementById(containerId);
  if (container) container.style.display = 'none';
}

/**
 * Validate email
 */
function validateEmail(email) {
  return IS_VALID_EMAIL.test(email.trim());
}

/**
 * Validate Nepal phone number (9 digits starting with 9)
 */
function validateNepalPhone(phone) {
  const cleaned = phone.replace(/\s/g, '');
  return IS_VALID_NEPAL_PHONE.test(cleaned);
}

/**
 * Validate password strength
 * Returns { score: 0-4, feedback: string }
 */
function getPasswordStrength(password) {
  let score = 0;
  const feedback = [];

  if (password.length >= 8) score++;
  else feedback.push('At least 8 characters');

  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  else feedback.push('Mix of uppercase and lowercase');

  if (/\d/.test(password)) score++;
  else feedback.push('At least one number');

  if (/[^a-zA-Z0-9]/.test(password)) score++;
  else feedback.push('At least one special character');

  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score], feedback };
}

/**
 * Toggle password visibility
 */
function initPasswordToggle(inputId, toggleId) {
  const input = document.getElementById(inputId);
  const toggle = document.getElementById(toggleId);
  if (!input || !toggle) return;

  toggle.addEventListener('click', () => {
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    toggle.innerHTML = isPassword ? '&#128065;' : '&#128064;';
    toggle.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
  });
}

/**
 * Initialize password strength indicator
 */
function initPasswordStrength(inputId, barId, textId) {
  const input = document.getElementById(inputId);
  const bar = document.getElementById(barId);
  const text = document.getElementById(textId);
  if (!input || !bar) return;

  input.addEventListener('input', () => {
    const { score, label } = getPasswordStrength(input.value);
    bar.className = 'password-strength-bar';
    if (score === 0) {
      bar.style.width = '0%';
    } else if (score === 1) {
      bar.classList.add('weak');
    } else if (score === 2) {
      bar.classList.add('fair');
    } else if (score === 3) {
      bar.classList.add('good');
    } else {
      bar.classList.add('strong');
    }
    if (text) text.textContent = label;
  });
}

/**
 * Validate a single field and show error
 */
function validateField(input, validator, errorMessage) {
  const value = input.value.trim();
  const isValid = validator(value);
  const errorEl = input.parentElement.querySelector('.field-error');

  if (!isValid && value !== '') {
    input.classList.add('error');
    input.classList.remove('success');
    if (errorEl) {
      errorEl.textContent = errorMessage;
      errorEl.style.display = 'block';
    }
    return false;
  }

  input.classList.remove('error');
  if (value !== '') {
    input.classList.add('success');
  }
  if (errorEl) errorEl.style.display = 'none';
  return true;
}

/**
 * Initialize field validation on blur
 */
function initFieldValidation(formSelector) {
  const form = document.querySelector(formSelector);
  if (!form) return;

  const inputs = form.querySelectorAll('input');
  inputs.forEach((input) => {
    input.addEventListener('blur', () => {
      const type = input.type;
      const value = input.value.trim();

      if (type === 'email') {
        validateField(input, validateEmail, 'Please enter a valid email address');
      } else if (type === 'tel') {
        validateField(input, validateNepalPhone, 'Please enter a valid Nepal phone number (9 digits)');
      } else if (type === 'password') {
        if (value.length < 8) {
          input.classList.add('error');
          input.classList.remove('success');
        } else {
          input.classList.remove('error');
          input.classList.add('success');
        }
      } else if (type === 'text') {
        if (value.length < 2) {
          input.classList.add('error');
          input.classList.remove('success');
        } else {
          input.classList.remove('error');
          input.classList.add('success');
        }
      }
    });
  });
}

/**
 * Format phone number input
 */
function formatPhoneInput(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;

  input.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 9) value = value.slice(0, 9);
    e.target.value = value;
  });
}

/**
 * Submit form handler (demo mode)
 */
function initAuthForm(formId, options = {}) {
  const form = document.getElementById(formId);
  const messageId = options.messageId || 'auth-message';
  const submitBtn = form.querySelector('button[type="submit"]');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage(messageId);

    // Collect form data
    const formData = new FormData(form);
    const data = {};
    for (let [key, value] of formData.entries()) {
      data[key] = value;
    }

    // Basic validation
    let isValid = true;

    // Check required fields
    const requiredFields = form.querySelectorAll('input[required]');
    requiredFields.forEach((field) => {
      if (!field.value.trim()) {
        field.classList.add('error');
        field.classList.remove('success');
        isValid = false;
      }
    });

    // Validate email if present
    const emailField = form.querySelector('input[type="email"]');
    if (emailField && emailField.value.trim()) {
      if (!validateEmail(emailField.value)) {
        emailField.classList.add('error');
        emailField.classList.remove('success');
        showMessage(messageId, 'Please enter a valid email address');
        isValid = false;
      }
    }

    // Validate phone if present
    const phoneField = form.querySelector('input[type="tel"]');
    if (phoneField && phoneField.value.trim()) {
      if (!validateNepalPhone(phoneField.value)) {
        phoneField.classList.add('error');
        phoneField.classList.remove('success');
        showMessage(messageId, 'Please enter a valid Nepal phone number (9 digits starting with 9)');
        isValid = false;
      }
    }

    // Validate password match if confirm password present
    const passwordField = form.querySelector('input[name="password"]');
    const confirmField = form.querySelector('input[name="confirm-password"]');
    if (passwordField && confirmField && passwordField.value !== confirmField.value) {
      confirmField.classList.add('error');
      confirmField.classList.remove('success');
      showMessage(messageId, 'Passwords do not match');
      isValid = false;
    }

    // Validate terms checkbox
    const termsField = form.querySelector('input[name="terms"]');
    if (termsField && !termsField.checked) {
      showMessage(messageId, 'Please accept the terms and conditions');
      isValid = false;
    }

    if (!isValid) return;

    // Demo mode - simulate API call
    if (DEMO_MODE) {
      submitBtn.disabled = true;
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Processing...';

      await new Promise((resolve) => setTimeout(resolve, 1500));

      submitBtn.disabled = false;
      submitBtn.textContent = originalText;

      // Show success
      showMessage(messageId, options.successMessage || 'Action completed successfully!', 'success');

      // Redirect on success if specified
      if (options.redirectOnSuccess) {
        setTimeout(() => {
          window.location.href = options.redirectOnSuccess;
        }, 1500);
      }
    } else {
      // Real backend integration would go here
      console.log('Form data:', data);
      showMessage(messageId, 'Backend not configured. Demo mode active.', 'error');
    }
  });
}

/**
 * Initialize Google login button (UI only)
 */
function initGoogleLogin(buttonId) {
  const btn = document.getElementById(buttonId);
  if (!btn) return;

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    showMessage('auth-message', 'Google login is not configured in demo mode. This would open Google OAuth in production.', 'error');
  });
}

/**
 * Toggle between login and signup forms
 */
function initFormSwitch(loginLinkId, signupLinkId) {
  const loginLink = document.getElementById(loginLinkId);
  const signupLink = document.getElementById(signupLinkId);

  if (loginLink && signupLink) {
    loginLink.addEventListener('click', (e) => {
      e.preventDefault();
      // This is handled by navigation between pages
    });
    signupLink.addEventListener('click', (e) => {
      e.preventDefault();
    });
  }
}
