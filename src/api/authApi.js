import { apiRequest } from './apiClient.js';

export function loginAdmin(email, password) {
  return apiRequest('/admin/auth/login', {
    method: 'POST',
    body: { email: email.trim(), password },
  });
}
