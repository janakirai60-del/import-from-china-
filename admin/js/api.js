/* =========================================
   Import From China - Admin API Service
   ========================================= */

const API_BASE = '/api';

class ApiService {
  constructor() {
    this.token = null;
    this.user = null;
    this._loadToken();
  }

  _loadToken() {
    try {
      const stored = localStorage.getItem('ifc_token');
      const user = localStorage.getItem('ifc_user');
      if (stored) this.token = stored;
      if (user) this.user = JSON.parse(user);
    } catch (e) {
      // ignore
    }
  }

  _saveToken(token, user) {
    this.token = token;
    this.user = user;
    localStorage.setItem('ifc_token', token);
    localStorage.setItem('ifc_user', JSON.stringify(user));
  }

  _clearToken() {
    this.token = null;
    this.user = null;
    localStorage.removeItem('ifc_token');
    localStorage.removeItem('ifc_user');
  }

  _headers(includeAuth = true) {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (includeAuth && this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  async _request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const config = {
      ...options,
      headers: this._headers(options.includeAuth !== false),
    };
    delete config.includeAuth;

    const response = await fetch(url, config);

    if (response.status === 401) {
      this._clearToken();
      window.location.href = 'login.html';
      throw new Error('Session expired');
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(data.message || 'Request failed');
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  }

  // Auth
  async login(email, password) {
    const data = await this._request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this._saveToken(data.token, data.data);
    return data.data;
  }

  async register(userData) {
    const data = await this._request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    this._saveToken(data.token, data.data);
    return data.data;
  }

  async logout() {
    try {
      await this._request('/auth/logout', { method: 'POST' });
    } catch (e) {
      // ignore
    }
    this._clearToken();
  }

  async getMe() {
    const data = await this._request('/auth/me');
    this.user = data.data;
    return data.data;
  }

  async getUsers() {
    return this._request('/auth/users');
  }

  async updateUserRole(id, role) {
    return this._request(`/auth/users/${id}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  }

  async toggleUserActive(id) {
    return this._request(`/auth/users/${id}/toggle-active`, {
      method: 'PUT',
    });
  }

  // Categories
  async getCategories(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this._request(`/categories?${qs}`);
  }

  async getCategory(id) {
    return this._request(`/categories/${id}`);
  }

  async createCategory(data) {
    return this._request('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCategory(id, data) {
    return this._request(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCategory(id) {
    return this._request(`/categories/${id}`, { method: 'DELETE' });
  }

  // Products
  async getProducts(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this._request(`/products?${qs}`);
  }

  async getProduct(id) {
    return this._request(`/products/${id}`);
  }

  async createProduct(data) {
    return this._request('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProduct(id, data) {
    return this._request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteProduct(id) {
    return this._request(`/products/${id}`, { method: 'DELETE' });
  }

  async getFeaturedProducts() {
    return this._request('/products/featured');
  }

  async getProductsByCategory(categoryId) {
    return this._request(`/products/category/${categoryId}`);
  }

  // Inquiries
  async createInquiry(data) {
    return this._request('/inquiries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getInquiries(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this._request(`/inquiries?${qs}`);
  }

  async getInquiry(id) {
    return this._request(`/inquiries/${id}`);
  }

  async updateInquiry(id, data) {
    return this._request(`/inquiries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteInquiry(id) {
    return this._request(`/inquiries/${id}`, { method: 'DELETE' });
  }

  async getInquiryStats() {
    return this._request('/inquiries/stats');
  }

  // Quotations
  async createQuotation(data) {
    return this._request('/quotations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getQuotations(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this._request(`/quotations?${qs}`);
  }

  async getQuotation(id) {
    return this._request(`/quotations/${id}`);
  }

  async updateQuotation(id, data) {
    return this._request(`/quotations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteQuotation(id) {
    return this._request(`/quotations/${id}`, { method: 'DELETE' });
  }

  async getQuotationStats() {
    return this._request('/quotations/stats');
  }

  // Contacts
  async createContact(data) {
    return this._request('/contacts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getContacts(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this._request(`/contacts?${qs}`);
  }

  async getContact(id) {
    return this._request(`/contacts/${id}`);
  }

  async updateContact(id, data) {
    return this._request(`/contacts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteContact(id) {
    return this._request(`/contacts/${id}`, { method: 'DELETE' });
  }

  async getContactStats() {
    return this._request('/contacts/stats');
  }

  // Health
  async health() {
    return this._request('/health', { includeAuth: false });
  }

  isAuthenticated() {
    return !!this.token;
  }

  getUser() {
    return this.user;
  }
}

const api = new ApiService();

// Global redirect if not on login page and not authenticated
if (!api.isAuthenticated() && !window.location.pathname.includes('login.html')) {
  // Allow redirect to be handled by page scripts
}

window.api = api;
