import { apiRequest } from './apiClient.js';

const endpoints = {
  contractors: '/admin/contractors',
  workers: '/admin/workers',
  sites: '/admin/sites',
  attendance: '/admin/attendance',
  advances: '/admin/advances',
};

export function getDashboard(token, signal, { refresh = false, tenantId = '', siteId = '', siteTenantId = '' } = {}) {
  const query = new URLSearchParams();
  if (refresh) query.set('refresh', '1');
  if (tenantId) query.set('tenantId', tenantId);
  if (siteId) query.set('siteId', siteId);
  if (siteTenantId) query.set('siteTenantId', siteTenantId);
  const qs = query.toString();
  return apiRequest(`/admin/dashboard${qs ? `?${qs}` : ''}`, { token, signal });
}

export function getAdminFilters(token, signal, { refresh = false } = {}) {
  const qs = refresh ? '?refresh=1' : '';
  return apiRequest(`/admin/filters${qs}`, { token, signal });
}

export function getRecords(
  section,
  token,
  { page = 1, limit = 25, q = '', tenantId = '', siteId = '', siteTenantId = '', from = '', to = '', status = '', plan = '', includeDeleted = false, refresh = false, signal } = {},
) {
  const endpoint = endpoints[section];
  if (!endpoint) return Promise.resolve({ items: [], total: 0, page, limit, pages: 0 });
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (q.trim()) query.set('q', q.trim());
  if (tenantId.trim()) query.set('tenantId', tenantId.trim());
  if (siteId) query.set('siteId', siteId);
  if (siteTenantId) query.set('siteTenantId', siteTenantId);
  if (from) query.set('from', from);
  if (to) query.set('to', to);
  if (status) query.set('status', status);
  if (plan) query.set('plan', plan);
  if (section === 'workers' && includeDeleted) query.set('includeDeleted', 'true');
  if (refresh) query.set('refresh', '1');
  return apiRequest(`${endpoint}?${query.toString()}`, { token, signal });
}

export function getContractorHistory(
  tenantId,
  token,
  {
    from = '',
    to = '',
    q = '',
    attendancePage = 1,
    advancePage = 1,
    limit = 25,
    refresh = false,
    signal,
  } = {},
) {
  const query = new URLSearchParams();
  if (from) query.set('from', from);
  if (to) query.set('to', to);
  if (q.trim()) query.set('q', q.trim());
  query.set('attendancePage', String(attendancePage));
  query.set('advancePage', String(advancePage));
  query.set('limit', String(limit));
  if (refresh) query.set('refresh', '1');
  const qs = query.toString();
  return apiRequest(`/admin/contractors/${encodeURIComponent(tenantId)}/history${qs ? `?${qs}` : ''}`, { token, signal });
}

export function updateContractorPlan(tenantId, plan, billing, expiry, token) {
  return apiRequest(`/admin/contractors/${encodeURIComponent(tenantId)}/plan`, {
    method: 'PATCH',
    token,
    body: { plan, billing, expiry },
  });
}

export function toggleContractorFreeze(tenantId, token) {
  return apiRequest(`/admin/contractors/${encodeURIComponent(tenantId)}/freeze`, {
    method: 'PATCH',
    token,
  });
}

export function toggleContractorDelete(tenantId, token) {
  return apiRequest(`/admin/contractors/${encodeURIComponent(tenantId)}/delete`, {
    method: 'PATCH',
    token,
  });
}

export function toggleWorkerDelete(tenantId, workerId, token) {
  return apiRequest(`/admin/workers/${encodeURIComponent(tenantId)}/${encodeURIComponent(workerId)}/toggle-delete`, {
    method: 'PATCH',
    token,
  });
}

export function deleteSiteRecord(tenantId, siteId, token) {
  return apiRequest(`/admin/sites/${encodeURIComponent(tenantId)}/${encodeURIComponent(siteId)}`, {
    method: 'DELETE',
    token,
  });
}

export function deleteAttendanceRecord(tenantId, workerId, date, token) {
  return apiRequest(
    `/admin/attendance/${encodeURIComponent(tenantId)}/${encodeURIComponent(workerId)}/${encodeURIComponent(date)}`,
    { method: 'DELETE', token },
  );
}

export function deleteAdvanceRecord(tenantId, advanceId, token) {
  return apiRequest(`/admin/advances/${encodeURIComponent(tenantId)}/${encodeURIComponent(advanceId)}`, {
    method: 'DELETE',
    token,
  });
}

export function getReports(token, { tenantId = '', siteId = '', siteTenantId = '', from = '', to = '', q = '', refresh = false, signal } = {}) {
  const query = new URLSearchParams();
  if (tenantId.trim()) query.set('tenantId', tenantId.trim());
  if (siteId) query.set('siteId', siteId);
  if (siteTenantId) query.set('siteTenantId', siteTenantId);
  if (from) query.set('from', from);
  if (to) query.set('to', to);
  if (q.trim()) query.set('q', q.trim());
  if (refresh) query.set('refresh', '1');
  const qs = query.toString();
  return apiRequest(`/admin/reports${qs ? `?${qs}` : ''}`, { token, signal });
}

export function getSettings(token, signal, { refresh = false } = {}) {
  const qs = refresh ? '?refresh=1' : '';
  return apiRequest(`/admin/settings${qs}`, { token, signal });
}

export function getAdminPlans(token, signal, { refresh = false } = {}) {
  const qs = refresh ? '?refresh=1' : '';
  return apiRequest(`/admin/plans${qs}`, { token, signal });
}

export function createPlan(payload, token) {
  return apiRequest('/admin/plans', {
    method: 'POST',
    token,
    body: payload,
  });
}

export function updatePlan(id, payload, token) {
  return apiRequest(`/admin/plans/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    token,
    body: payload,
  });
}

export function deletePlan(id, token) {
  return apiRequest(`/admin/plans/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

// Push Notifications
export function getNotifications(token, signal) {
  return apiRequest('/admin/notifications', { token, signal });
}

export function createNotification(payload, token) {
  return apiRequest('/admin/notifications', {
    method: 'POST',
    token,
    body: payload,
  });
}

export function deleteNotification(id, token) {
  return apiRequest(`/admin/notifications/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

// Subscriber Count & Amount
export function getSubscribersSummary(token, { q = '', plan = '', signal } = {}) {
  const query = new URLSearchParams();
  if (q.trim()) query.set('q', q.trim());
  if (plan) query.set('plan', plan);
  const qs = query.toString();
  return apiRequest(`/admin/subscribers${qs ? `?${qs}` : ''}`, { token, signal });
}

// AdMob Earned Amount
export function getAdMobEntries(token, signal) {
  return apiRequest('/admin/admob', { token, signal });
}

export function createAdMobEntry(payload, token) {
  return apiRequest('/admin/admob', {
    method: 'POST',
    token,
    body: payload,
  });
}

export function deleteAdMobEntry(id, token) {
  return apiRequest(`/admin/admob/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

// Play Store Data
export function getPlayStoreData(token, signal) {
  return apiRequest('/admin/playstore', { token, signal });
}

export function updatePlayStoreData(payload, token) {
  return apiRequest('/admin/playstore', {
    method: 'POST',
    token,
    body: payload,
  });
}

// Worker Muster Card
export function getWorkerMusterCard(tenantId, workerId, month, token, signal) {
  const qs = month ? `?month=${encodeURIComponent(month)}` : '';
  return apiRequest(`/admin/workers/${encodeURIComponent(tenantId)}/${encodeURIComponent(workerId)}/muster-card${qs}`, {
    token,
    signal,
  });
}
