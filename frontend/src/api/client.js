const TOKEN_KEY = 'notes_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const request = async (path, { method = 'GET', body } = {}) => {
  const token = tokenStore.get();
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // An expired token logs the user out wherever the request came from.
    if (response.status === 401 && token) window.dispatchEvent(new Event('auth:expired'));
    throw new Error(data.message || 'Request failed');
  }
  return data;
};
