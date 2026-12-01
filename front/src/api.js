// Адреса бэкенда (uvicorn запускается на 8000 порту).
export const API_URL = 'http://localhost:8000';
export const WS_URL = 'ws://localhost:8000/ws';

async function request(path, { method = 'GET', body, clientName = 'Гость' } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Client-Name': encodeURIComponent(clientName),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    let detail = data?.detail;
    if (Array.isArray(detail)) {
      detail = detail[0]?.msg;
    }
    if (typeof detail === 'string') {
      detail = detail.replace(/^Value error, /, '');
    }
    throw new Error(detail || `Ошибка запроса (${response.status})`);
  }

  return data;
}

export const getTasks = (clientName) => request('/tasks/', { clientName });

export const createTask = (payload, clientName) =>
  request('/tasks/', { method: 'POST', body: payload, clientName });

export const updateTask = (id, payload, clientName) =>
  request(`/tasks/${id}`, { method: 'PATCH', body: payload, clientName });

export const deleteTask = (id, clientName) =>
  request(`/tasks/${id}`, { method: 'DELETE', clientName });
