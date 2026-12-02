const api = async (url, options = {}) => {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({ message: 'Request failed' }));
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.errors = data.errors || {};
    throw error;
  }
  return data;
};

export const getUsers = (search = '', status = '') =>
  api(`/api/users?search=${encodeURIComponent(search)}&status=${encodeURIComponent(status)}`);

export const getUser = (id) => api(`/api/users/${id}`);
export const createUser = (formData) => api('/api/users', { method: 'POST', body: formData });
export const updateUser = (id, formData) => api(`/api/users/${id}`, { method: 'PUT', body: formData });
export const changeStatus = (id, status) =>
  api(`/api/users/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
export const deleteUser = (id) => api(`/api/users/${id}`, { method: 'DELETE' });
