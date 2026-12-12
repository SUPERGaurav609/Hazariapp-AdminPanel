import { apiRequest } from './apiClient.js';

export function loginAdmin(email, password) {
  return apiRequest('/admin/auth/login', {
    method: 'POST',
    body: { email: email.trim(), password },
  });
}

export function getAdminProfile(token, signal) {
  return apiRequest('/admin/profile', { token, signal });
}

export function updateAdminProfile(token, payload) {
  return apiRequest('/admin/profile', { method: 'PATCH', token, body: payload });
}

export function changeAdminPassword(token, payload) {
  return apiRequest('/admin/profile/password', { method: 'PATCH', token, body: payload });
}
