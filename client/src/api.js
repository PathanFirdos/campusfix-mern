// Small helper for calling the backend API
const BASE_URL = 'http://localhost:5000/api';

export async function api(path, { method = 'GET', body, token } = {}) {
  let res;
  try {
    res = await fetch(BASE_URL + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }

  let data = {};
  try {
    data = await res.json();
  } catch {
    // empty or non-JSON body
  }

  if (!res.ok) {
    const message =
      data.error ||
      (data.errors && data.errors.map((e) => e.message).join(', ')) ||
      'Something went wrong';
    throw new Error(message);
  }
  return data;
}
