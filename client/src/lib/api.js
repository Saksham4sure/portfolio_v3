const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const headers = {
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers || {}),
  };
  const config = {
    credentials: 'include',
    ...options,
    headers,
  };

  const isFormData = typeof FormData !== 'undefined' && config.body instanceof FormData;
  if (!isFormData && config.body && typeof config.body !== 'string') {
    headers['Content-Type'] = 'application/json';
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${API_BASE}${path}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  health: () => request('/health'),

  site: {
    get: () => request('/site'),
    update: (payload) => request('/site', { method: 'PATCH', body: payload }),
  },

  auth: {
    status: () => request('/auth/status'),
    me: () => request('/auth/me'),
    login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
    logout: () => request('/auth/logout', { method: 'POST' }),
  },

  projects: {
    list: (featuredOnly = false) =>
      request(`/projects${featuredOnly ? '?featured=true' : ''}`),
    listAdmin: () => request('/projects/admin'),
    getBySlug: (slug) => request(`/projects/${encodeURIComponent(slug)}`),
    uploadImage: (file) => {
      const formData = new FormData();
      formData.append('image', file);
      return request('/projects/upload-image', { method: 'POST', body: formData });
    },
    create: (payload) => request('/projects', { method: 'POST', body: payload }),
    update: (id, payload) =>
      request(`/projects/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload }),
    remove: (id) =>
      request(`/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  },

  contact: {
    submit: (payload) => request('/contact', { method: 'POST', body: payload }),
    list: () => request('/contact'),
    markRead: (id, isRead = true) =>
      request(`/contact/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: { isRead },
      }),
    remove: (id) =>
      request(`/contact/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  },
};
