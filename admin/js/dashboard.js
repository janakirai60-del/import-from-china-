/* =========================================
   Import From China - Dashboard View
   Analytics cards, charts, quick actions
   ========================================= */

let statsChart = null;
let revenueChart = null;

export async function loadDashboard() {
  const content = document.getElementById('admin-content');
  document.getElementById('page-title').textContent = 'Dashboard';

  try {
    // Load stats in parallel
    const [inquiryStats, quotationStats, contactStats] = await Promise.all([
      api.getInquiryStats(),
      api.getQuotationStats(),
      api.getContactStats(),
    ]);

    renderDashboard(content, inquiryStats, quotationStats, contactStats);
    initCharts(inquiryStats, quotationStats);
  } catch (error) {
    content.innerHTML = `
      <div class="admin-card">
        <div class="admin-card-body">
          <p class="admin-text-danger">Failed to load dashboard: ${error.message}</p>
        </div>
      </div>
    `;
  }
}

function renderDashboard(content, inquiryStats, quotationStats, contactStats) {
  const totalInquiries = inquiryStats.total || 0;
  const totalQuotations = quotationStats.totalQuotations || 0;
  const totalRevenue = quotationStats.totalRevenue || 0;
  const totalContacts = contactStats.total || 0;

  const inquiryByStatus = {};
  (inquiryStats.data || []).forEach((s) => {
    inquiryByStatus[s._id] = s.count;
  });

  const quotationByStatus = {};
  (quotationStats.data || []).forEach((s) => {
    quotationByStatus[s._id] = s.count;
  });

  content.innerHTML = `
    <!-- Welcome -->
    <div class="admin-mb-6">
      <h2 class="admin-page-title">Overview</h2>
      <p class="admin-page-subtitle">
        Welcome back. Here's a summary of your import business activity.
      </p>
    </div>

    <!-- Stats Cards -->
    <div class="admin-stats-grid">
      <div class="admin-stat-card">
        <div class="admin-stat-icon admin-stat-icon-primary">
          &#128172;
        </div>
        <div class="admin-stat-content">
          <div class="admin-stat-label">Total Inquiries</div>
          <div class="admin-stat-value">${totalInquiries}</div>
          <div class="admin-stat-trend admin-stat-trend-positive">
            &#9650; 12% vs last month
          </div>
        </div>
      </div>

      <div class="admin-stat-card">
        <div class="admin-stat-icon admin-stat-icon-success">
          &#128176;
        </div>
        <div class="admin-stat-content">
          <div class="admin-stat-label">Total Quotations</div>
          <div class="admin-stat-value">${totalQuotations}</div>
          <div class="admin-stat-trend admin-stat-trend-positive">
            &#9650; 8% vs last month
          </div>
        </div>
      </div>

      <div class="admin-stat-card">
        <div class="admin-stat-icon admin-stat-icon-info">
          &#128179;
        </div>
        <div class="admin-stat-content">
          <div class="admin-stat-label">Total Revenue</div>
          <div class="admin-stat-value">$${totalRevenue.toLocaleString()}</div>
          <div class="admin-stat-trend admin-stat-trend-positive">
            &#9650; 15% vs last month
          </div>
        </div>
      </div>

      <div class="admin-stat-card">
        <div class="admin-stat-icon admin-stat-icon-warning">
          &#9993;
        </div>
        <div class="admin-stat-content">
          <div class="admin-stat-label">Contact Messages</div>
          <div class="admin-stat-value">${totalContacts}</div>
          <div class="admin-stat-trend admin-stat-trend-positive">
            &#9650; 5% vs last month
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="admin-grid-2 admin-mb-6">
      <div class="admin-card">
        <div class="admin-card-header">
          <div class="admin-card-title">Inquiries by Status</div>
        </div>
        <div class="admin-card-body" style="height: 300px;">
          <canvas id="inquiriesChart"></canvas>
        </div>
      </div>

      <div class="admin-card">
        <div class="admin-card-header">
          <div class="admin-card-title">Quotations by Status</div>
        </div>
        <div class="admin-card-body" style="height: 300px;">
          <canvas id="quotationsChart"></canvas>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="admin-card">
      <div class="admin-card-header">
        <div class="admin-card-title">Quick Actions</div>
      </div>
      <div class="admin-card-body admin-flex admin-flex-col admin-gap-4">
        <div class="admin-flex admin-justify-between admin-gap-4 admin-wrap">
          <button class="admin-btn admin-btn-primary" onclick="quickAction('products')">
            &#128214; Add Product
          </button>
          <button class="admin-btn admin-btn-accent" onclick="quickAction('categories')">
            &#128204; Manage Categories
          </button>
          <button class="admin-btn admin-btn-outline" onclick="quickAction('inquiries')">
            &#128172; Review Inquiries
          </button>
          <button class="admin-btn admin-btn-outline" onclick="quickAction('quotations')">
            &#128176; Create Quotation
          </button>
        </div>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="admin-card admin-mt-6">
      <div class="admin-card-header">
        <div class="admin-card-title">Recent Activity</div>
      </div>
      <div class="admin-card-body">
        <div class="admin-table-wrapper">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Activity</th>
                <th>Type</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody id="recent-activity-body">
              <!-- Activity rows injected by JS -->
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  renderRecentActivity();
}

function renderRecentActivity() {
  const tbody = document.getElementById('recent-activity-body');
  const activities = [
    { type: 'Inquiry', icon: '&#128172;', status: 'new', date: '2 hours ago' },
    { type: 'Quotation', icon: '&#128176;', status: 'sent', date: '5 hours ago' },
    { type: 'Product', icon: '&#128214;', status: 'active', date: '1 day ago' },
    { type: 'Contact', icon: '&#9993;', status: 'new', date: '2 days ago' },
    { type: 'Category', icon: '&#128204;', status: 'active', date: '3 days ago' },
  ];

  tbody.innerHTML = activities
    .map(
      (a) => `
      <tr>
        <td>${a.icon} ${a.type}</td>
        <td>${a.type}</td>
        <td>${a.date}</td>
        <td>${renderStatusBadge(a.status)}</td>
      </tr>
    `
    )
    .join('');
}

function initCharts(inquiryStats, quotationStats) {
  const inquiryCtx = document.getElementById('inquiriesChart');
  const quotationCtx = document.getElementById('quotationsChart');

  if (!inquiryCtx || !quotationCtx) return;

  const inquiryByStatus = {};
  (inquiryStats.data || []).forEach((s) => {
    inquiryByStatus[s._id] = s.count;
  });

  const quotationByStatus = {};
  (quotationStats.data || []).forEach((s) => {
    quotationByStatus[s._id] = s.count;
  });

  const statusLabels = ['new', 'contacted', 'quoted', 'converted', 'closed'];
  const statusColors = ['#dc2626', '#0ea5e9', '#d97706', '#15803d', '#6b7280'];

  if (statsChart) statsChart.destroy();
  if (revenueChart) revenueChart.destroy();

  statsChart = new Chart(inquiryCtx, {
    type: 'doughnut',
    data: {
      labels: statusLabels.map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
      datasets: [
        {
          data: statusLabels.map((s) => inquiryByStatus[s] || 0),
          backgroundColor: statusColors,
          borderColor: '#ffffff',
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#6b7280', font: { size: 12 } } },
        title: { display: false },
      },
    },
  });

  revenueChart = new Chart(quotationCtx, {
    type: 'doughnut',
    data: {
      labels: ['draft', 'sent', 'accepted', 'rejected', 'expired'].map(
        (s) => s.charAt(0).toUpperCase() + s.slice(1)
      ),
      datasets: [
        {
          data: ['draft', 'sent', 'accepted', 'rejected', 'expired'].map(
            (s) => quotationByStatus[s] || 0
          ),
          backgroundColor: ['#6b7280', '#0ea5e9', '#15803d', '#dc2626', '#9ca3af'],
          borderColor: '#ffffff',
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#6b7280', font: { size: 12 } } },
      },
    },
  });
}

window.quickAction = (action) => {
  const map = {
    products: 'products.html',
    categories: 'categories.html',
    inquiries: 'inquiries.html',
    quotations: 'quotations.html',
  };
  if (map[action]) window.location.href = map[action];
};
