import { getContractorHistory, getReports } from '../api/adminApi.js';

function escapeCsvCell(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

function triggerCsvDownload(filename, headers, rows) {
  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function downloadContractorCsvReport({ token, tenantId = '', contractorName = '' }) {
  const cleanTenant = String(tenantId || '').trim();
  const dateStr = new Date().toISOString().slice(0, 10);

  if (cleanTenant) {
    const detail = await getContractorHistory(cleanTenant, token, {
      limit: 1,
      refresh: true,
    });
    const contractor = detail?.contractor || {};
    const cName = contractor.name || contractorName || '';
    const cBusiness = contractor.businessName || '';
    const workers = detail?.workers || [];
    const totals = detail?.totals || {};

    const headers = [
      'Tenant ID',
      'Contractor',
      'Business Name',
      'Worker ID',
      'Worker Name',
      'Phone',
      'Daily Wage (INR)',
      'Site',
      'Status',
      'Total Hajri',
      'Total Wages (INR)',
      'Total Advances (INR)',
      'Net Payable (INR)',
    ];

    const rows = workers.map((w) => [
      w.tenantId || cleanTenant,
      cName,
      cBusiness,
      w.id ?? '',
      w.name || '',
      w.phone || '',
      Math.round(Number(w.dailyWage || 0)),
      w.defaultSiteName || 'All Sites',
      w.isDeleted ? 'Deleted' : 'Active',
      Number(w.totalHajri || 0),
      Math.round(Number(w.totalWages || 0)),
      Math.round(Number(w.totalAdvances || 0)),
      Math.round(Number(w.netPayable || 0)),
    ]);

    const grandTotalHajri = workers.reduce((s, w) => s + Number(w.totalHajri || 0), 0);
    const grandTotalWages = workers.reduce((s, w) => s + Math.round(Number(w.totalWages || 0)), 0);
    const grandTotalAdvances = workers.reduce((s, w) => s + Math.round(Number(w.totalAdvances || 0)), 0);
    const grandNetPayable = workers.reduce((s, w) => s + Math.round(Number(w.netPayable || 0)), 0);

    rows.push([
      cleanTenant,
      cName || 'TOTAL',
      cBusiness,
      '',
      'GRAND TOTAL',
      '',
      '',
      '',
      '',
      Math.round(grandTotalHajri * 100) / 100,
      grandTotalWages,
      grandTotalAdvances,
      grandNetPayable,
    ]);

    const slug = cleanTenant.replace(/[^a-zA-Z0-9_-]/g, '_');
    triggerCsvDownload(`merihajri-report-${slug}-${dateStr}.csv`, headers, rows);
    return;
  }

  // All contractors summary CSV
  const reportRes = await getReports(token, { refresh: true });
  const items = reportRes?.items || [];
  const totals = reportRes?.totals || {};

  const headers = [
    'Tenant ID',
    'Contractor',
    'Business Name',
    'Phone/Email',
    'Plan',
    'Sites',
    'Active Workers',
    'Total Hajri',
    'Total Wages (INR)',
    'Total Advances (INR)',
    'Net Payable (INR)',
  ];

  const rows = items.map((r) => [
    r.tenantId || '',
    r.contractorName || '',
    r.businessName || '',
    r.phone || '',
    r.plan || 'FREE',
    Number(r.sitesCount || 0),
    Number(r.activeWorkersCount || 0),
    Number(r.totalHajri || 0),
    Math.round(Number(r.totalWages || 0)),
    Math.round(Number(r.totalAdvances || 0)),
    Math.round(Number(r.netPayable || 0)),
  ]);

  rows.push([
    'ALL',
    'GRAND TOTAL',
    '',
    '',
    '',
    Number(totals.sitesCount || 0),
    Number(totals.activeWorkersCount || 0),
    Number(totals.totalHajri || 0),
    Math.round(Number(totals.totalWages || 0)),
    Math.round(Number(totals.totalAdvances || 0)),
    Math.round(Number(totals.netPayable || 0)),
  ]);

  triggerCsvDownload(`merihajri-all-contractors-${dateStr}.csv`, headers, rows);
}
