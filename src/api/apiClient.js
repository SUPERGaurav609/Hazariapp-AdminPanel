const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export async function apiRequest(path, { method = 'GET', body, token, signal } = {}) {
  if (!API_BASE_URL) {
    throw new Error('API address is not configured. Set VITE_API_BASE_URL in admin/.env.local and restart the app.');
  }

  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (fetchError) {
    if (signal?.aborted || fetchError?.name === 'AbortError') throw fetchError
    throw new Error('Could not reach the server. Check the API URL and network connection.')
  }

  if (response.status === 401 && token && typeof window !== 'undefined') {
    window.dispatchEvent(new Event('admin:unauthorized'))
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `Request failed (${response.status})`);
  return payload;
}



