/* Tiny fetch wrapper around the local service catalog API. */

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'REQUEST_FAILED', fields = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields || {};
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = { Accept: 'application/json' };
  const options = { method, headers, signal };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(path, options);
  } catch (error) {
    if (error && error.name === 'AbortError') throw error;
    throw new ApiError('We couldn’t reach the service catalog. Check that the server is running and try again.', {
      status: 0,
      code: 'NETWORK_ERROR'
    });
  }

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const apiError = payload && payload.error ? payload.error : {};
    throw new ApiError(apiError.message || `The request could not be completed (error ${response.status}).`, {
      status: response.status,
      code: apiError.code || 'REQUEST_FAILED',
      fields: apiError.fields || null
    });
  }

  return payload;
}

export const api = {
  async getHealth(options) {
    return request('/api/health', options);
  },

  async listServices(options) {
    const payload = await request('/api/services', options);
    return Array.isArray(payload && payload.services) ? payload.services : [];
  },

  async createService(input) {
    const payload = await request('/api/services', { method: 'POST', body: input });
    return payload.service;
  },

  async updateService(id, input) {
    const payload = await request(`/api/services/${encodeURIComponent(id)}`, { method: 'PUT', body: input });
    return payload.service;
  },

  async deleteService(id) {
    await request(`/api/services/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  async reorderServices(order) {
    const payload = await request('/api/services/order', { method: 'PUT', body: { order } });
    return Array.isArray(payload && payload.services) ? payload.services : [];
  }
};
