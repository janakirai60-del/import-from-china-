/* =========================================
   Import From China - Admin UI Module
   Sidebar, user info, navigation, utils
   ========================================= */

/**
 * Initialize sidebar toggle and collapse
 */
export function initSidebar() {
  const sidebar = document.getElementById('admin-sidebar');
  const toggleBtn = document.getElementById('admin-sidebar-toggle');
  const collapseBtn = document.getElementById('sidebar-collapse-btn');
  const backdrop = document.getElementById('admin-backdrop');
  const main = document.getElementById('admin-main');

  let isCollapsed = false;

  function setCollapsed(collapsed) {
    isCollapsed = collapsed;
    if (collapsed) {
      sidebar.classList.add('collapsed');
      main.classList.add('collapsed');
    } else {
      sidebar.classList.remove('collapsed');
      main.classList.remove('collapsed');
    }
  }

  toggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    backdrop.classList.toggle('open');
  });

  backdrop.addEventListener('click', () => {
    sidebar.classList.remove('open');
    backdrop.classList.remove('open');
  });

  collapseBtn.addEventListener('click', () => {
    setCollapsed(!isCollapsed);
  });

  // Close sidebar on resize if desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) {
      sidebar.classList.remove('open');
      backdrop.classList.remove('open');
    }
  });
}

/**
 * Initialize user info from API
 */
export function initUserInfo() {
  const user = api.getUser();
  if (user) {
    document.getElementById('admin-user-name').textContent = user.name || 'Admin';
    document.getElementById('admin-user-role').textContent = (user.role || 'admin').charAt(0).toUpperCase() + (user.role || 'admin').slice(1);
    const initials = (user.name || 'AD')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    document.getElementById('admin-user-avatar').textContent = initials;
  }
}

/**
 * Initialize logout button
 */
export function initLogout() {
  document.getElementById('admin-btn-logout').addEventListener('click', async () => {
    if (confirm('Are you sure you want to logout?')) {
      await api.logout();
      window.location.href = 'login.html';
    }
  });
}

/**
 * Initialize navigation highlighting
 */
export function initNavigation() {
  const links = document.querySelectorAll('.sidebar-menu-link');
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  links.forEach((link) => {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/**
 * Format currency
 */
export function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Format date
 */
export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format datetime
 */
export function formatDateTime(dateString) {
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Show alert toast
 */
export function showAlert(message, type = 'info') {
  const alert = document.createElement('div');
  alert.className = `admin-alert admin-alert-${type}`;
  alert.textContent = message;
  alert.style.position = 'fixed';
  alert.style.top = '20px';
  alert.style.right = '20px';
  alert.style.zIndex = '1000';
  alert.style.padding = '1rem 1.5rem';
  alert.style.borderRadius = '0.75rem';
  alert.style.boxShadow = '0 10px 15px -3px rgba(10, 25, 47, 0.2)';
  alert.style.color = '#fff';
  alert.style.fontWeight = '600';
  alert.style.fontSize = '0.9375rem';

  const colors = {
    success: 'var(--color-success)',
    danger: 'var(--color-danger)',
    warning: 'var(--color-warning)',
    info: 'var(--color-info)',
  };
  alert.style.backgroundColor = colors[type] || colors.info;

  document.body.appendChild(alert);

  setTimeout(() => {
    alert.style.opacity = '0';
    alert.style.transition = 'opacity 0.3s ease';
    setTimeout(() => alert.remove(), 300);
  }, 4000);
}

/**
 * Render status badge
 */
export function renderStatusBadge(status) {
  const badgeMap = {
    new: 'admin-badge-new',
    contacted: 'admin-badge-contacted',
    quoted: 'admin-badge-quoted',
    converted: 'admin-badge-converted',
    closed: 'admin-badge-closed',
    draft: 'admin-badge-draft',
    sent: 'admin-badge-sent',
    accepted: 'admin-badge-accepted',
    rejected: 'admin-badge-rejected',
    expired: 'admin-badge-expired',
  };
  const cls = badgeMap[status] || 'admin-badge-new';
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return `<span class="admin-badge ${cls}">${label}</span>`;
}

/**
 * Create loading spinner
 */
export function showLoading(container) {
  container.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:center;padding:3rem;">
      <div style="width:40px;height:40px;border:4px solid var(--color-border);border-top-color:var(--color-accent);border-radius:50%;animation:spin 1s linear infinite;"></div>
    </div>
  `;
}
