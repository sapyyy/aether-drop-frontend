/**
 * AetherDrop Unified API Client
 * Communicates with the Express + MongoDB + Backblaze B2 backend.
 */

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = rawApiUrl 
  ? (rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`)
  : '/api';

const TOKEN_KEY = 'aether_auth_token';
const USER_KEY = 'aether_auth_user';

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (e) {
    return null;
  }
}

export function setAuthSession(token, user) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (e) {
    console.error('Failed to save session:', e);
  }
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch (e) {
    console.error(e);
  }
}

export function getSavedUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

async function request(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    ...options.headers
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Auto-set Content-Type to application/json if body is not FormData
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }
    return data;
  } catch (error) {
    console.warn(`[API Client] ${endpoint} error:`, error.message);
    throw error;
  }
}

/* ==========================================================================
   1. AUTHENTICATION & RBAC
   ========================================================================== */
export const authApi = {
  register: (payload) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),

  login: (payload) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),

  getMe: () => request('/auth/me', {
    method: 'GET'
  })
};

/* ==========================================================================
   2. DROPS & 50MB PAYLOAD RELAY
   ========================================================================== */
export const dropsApi = {
  /**
   * Uploads files to Backblaze B2 / Text to MongoDB with real-time progress callbacks
   * @param {FormData} formData
   * @param {Function} [onProgress] (percent, loadedBytes, totalBytes) => void
   */
  createDrop: (formData, onProgress = null) => {
    if (!onProgress) {
      return request('/drops/create', {
        method: 'POST',
        body: formData
      });
    }

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const token = getAuthToken();

      xhr.open('POST', `${API_BASE}/drops/create`);

      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent, event.loaded, event.total);
        }
      };

      xhr.onload = () => {
        try {
          const data = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(data);
          } else {
            reject(new Error(data.message || `Upload failed with status ${xhr.status}`));
          }
        } catch (e) {
          reject(new Error(`Failed to parse response: ${e.message}`));
        }
      };

      xhr.onerror = () => {
        reject(new Error('Network connection error during payload streaming.'));
      };

      xhr.send(formData);
    });
  },

  /**
   * Decrypt & retrieve payload by 6-digit PIN
   */
  lookupPin: (pin, pinLock = null) => request(`/drops/lookup/${pin}`, {
    method: 'POST',
    body: JSON.stringify({ pinLock })
  }),

  /**
   * Get authenticated user's active drops
   */
  getMyDrops: () => request('/drops/my-drops', {
    method: 'GET'
  }),

  /**
   * Delete user's own drop
   */
  deleteDrop: (id) => request(`/drops/${id}`, {
    method: 'DELETE'
  })
};

/* ==========================================================================
   3. ADMIN DASHBOARD & TELEMETRY
   ========================================================================== */
export const adminApi = {
  getDashboard: () => request('/admin/dashboard', {
    method: 'GET'
  }),

  getUsers: (page = 1, search = '') => 
    request(`/admin/users?page=${page}&limit=20&search=${encodeURIComponent(search)}`, {
      method: 'GET'
    }),

  updateRole: (userId, role) => request(`/admin/users/${userId}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role })
  }),

  toggleBan: (userId) => request(`/admin/users/${userId}/ban`, {
    method: 'PATCH'
  }),

  getDrops: (page = 1, search = '', type = '') => 
    request(`/admin/drops?page=${page}&limit=20&search=${encodeURIComponent(search)}${type ? `&type=${type}` : ''}`, {
      method: 'GET'
    }),

  purgeDrop: (dropId) => request(`/admin/drops/${dropId}`, {
    method: 'DELETE'
  })
};

/* ==========================================================================
   4. SERVERLESS CLEANUP CRON
   ========================================================================== */
export const cronApi = {
  triggerCleanup: () => request('/cron/cleanup', {
    method: 'POST'
  })
};
