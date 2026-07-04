const BASE = import.meta.env.VITE_API_URL || '/api';

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export const api = {
  machines: () => get('/machines'),
  machine: (id) => get(`/machines/${encodeURIComponent(id)}`),
  telemetry: (id, { hours = 24, limit = 2000 } = {}) =>
    get(`/machines/${encodeURIComponent(id)}/telemetry?hours=${hours}&limit=${limit}`),
  segments: (id, { hours = 24 } = {}) =>
    get(`/machines/${encodeURIComponent(id)}/segments?hours=${hours}`),
  history: (id, { limit = 50, skip = 0 } = {}) =>
    get(`/machines/${encodeURIComponent(id)}/history?limit=${limit}&skip=${skip}`),
};
