import { useEffect, useState } from 'react';
import {
  deleteAdvanceRecord,
  deleteAttendanceRecord,
  deleteSiteRecord,
  getContractorHistory,
  toggleWorkerDelete,
  updateContractorPlan,
} from '../api/adminApi.js';

const DEFAULT_PLANS = [
  { id: 'FREE', title: 'Free Plan' },
  { id: 'PREMIUM', title: 'Premium Plan' },
  { id: 'BUSINESS', title: 'Business Plan' },
  { id: 'BUSINESS_PRO', title: 'Business Pro Plan' },
];

function formatInr(value) {
  const num = Math.round(Number(value) || 0);
  const abs = Math.abs(num).toLocaleString('en-IN');
  return num < 0 ? `-₹${abs}` : `₹${abs}`;
}

export default function ContractorHistoryModal({
  tenantId,
  token,
  planOptions = DEFAULT_PLANS,
  onClose,
  onGlobalRefresh,
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [tab, setTab] = useState('workers');
  const [modalSearch, setModalSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [attendancePage, setAttendancePage] = useState(1);
  const [advancePage, setAdvancePage] = useState(1);
  const [refreshTick, setRefreshTick] = useState(0);
  const [planDraft, setPlanDraft] = useState('FREE');
  const [billingDraft, setBillingDraft] = useState('MONTHLY');
  const [savingPlan, setSavingPlan] = useState(false);
  const [busyKey, setBusyKey] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!tenantId) return undefined;
    const controller = new AbortController();
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      setError('');
      getContractorHistory(tenantId, token, {
        from,
        to,
        q: modalSearch,
        attendancePage,
        advancePage,
        limit: 25,
        refresh: refreshTick > 0,
        signal: controller.signal,
      })
        .then((res) => {
          if (!active) return;
          if (res.attendancePagination?.page > res.attendancePagination?.pages) {
            setAttendancePage(res.attendancePagination.pages);
          }
          if (res.advancePagination?.page > res.advancePagination?.pages) {
            setAdvancePage(res.advancePagination.pages);
          }
          setData(res);
          setPlanDraft(String(res.contractor?.subscriptionPlan || 'FREE').toUpperCase());
          setBillingDraft(String(res.contractor?.subscriptionBilling || 'MONTHLY').toUpperCase());
        })
        .catch((err) => {
          if (active && err.name !== 'AbortError') setError(err.message);
        })
        .finally(() => {
          if (active && !controller.signal.aborted) setLoading(false);
        });
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [tenantId, token, from, to, modalSearch, attendancePage, advancePage, refreshTick]);

  const reload = () => {
    setRefreshTick((v) => v + 1);
    onGlobalRefresh?.();
  };

  async function handlePlanSave() {
    setSavingPlan(true);
    setNotice('');
    setError('');
    try {
      const expiry =
        planDraft === 'FREE'
          ? 0
          : Date.now() + (billingDraft === 'ANNUAL' ? 365 : 30) * 24 * 60 * 60 * 1000;
      await updateContractorPlan(tenantId, planDraft, billingDraft, expiry, token);
      setNotice('Contractor subscription plan updated.');
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingPlan(false);
    }
  }

  async function handleToggleWorker(worker) {
    const key = `worker-${worker.id}`;
    setBusyKey(key);
    setNotice('');
    setError('');
    try {
      await toggleWorkerDelete(tenantId, worker.id, token);
      setNotice(`Updated status for ${worker.name}.`);
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey('');
    }
  }

  async function handleDeleteSite(site) {
    if (!window.confirm(`Delete site "${site.name}"?`)) return;
    const key = `site-${site.id}`;
    setBusyKey(key);
    setNotice('');
    setError('');
    try {
      await deleteSiteRecord(tenantId, site.id, token);
      setNotice(`Deleted site "${site.name}".`);
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey('');
    }
  }

  async function handleDeleteAttendance(att) {
    if (!window.confirm(`Delete attendance for ${att.workerName} on ${att.date}?`)) return;
    const key = `att-${att.workerId}-${att.date}`;
    setBusyKey(key);
    setNotice('');
    setError('');
    try {
      await deleteAttendanceRecord(tenantId, att.workerId, att.date, token);
      setNotice(`Deleted attendance record (${att.date}).`);
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey('');
    }
  }

  async function handleDeleteAdvance(adv) {
    if (!window.confirm(`Delete advance of ${formatInr(adv.amount)} for ${adv.workerName}?`)) return;
    const key = `adv-${adv.id}`;
    setBusyKey(key);
    setNotice('');
    setError('');
    try {
      await deleteAdvanceRecord(tenantId, adv.id, token);
      setNotice('Deleted advance record.');
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey('');
    }
  }

  const contractor = data?.contractor;
  const summary = data?.summary;
  const q = modalSearch.trim().toLowerCase();
  const filteredWorkers = (data?.workers || []).filter((w) =>
    !q || String(w.name || '').toLowerCase().includes(q) || String(w.phone || '').toLowerCase().includes(q) || String(w.defaultSiteName || '').toLowerCase().includes(q),
  );
  const filteredSites = (data?.sites || []).filter((s) =>
    !q || String(s.name || '').toLowerCase().includes(q) || String(s.location || '').toLowerCase().includes(q),
  );
  const filteredAttendances = data?.attendances || [];
  const filteredAdvances = data?.advances || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-xs sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200/30 bg-[#f8fafc] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 bg-[linear-gradient(135deg,#0f172a_0%,#1e293b_100%)] px-6 py-5 text-white">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/8 px-2.5 py-0.5 text-[10px] font-medium tracking-widest text-slate-300">
                CONTRACTOR HISTORY &amp; LEDGER
              </span>
              {contractor?.subscriptionPlan && (
                <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 text-[10px] font-medium text-orange-300">
                  {contractor.subscriptionPlan}
                </span>
              )}
              {contractor?.userType && (
                <span className="rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[10px] font-medium text-blue-200">
                  {contractor.userType}
                </span>
              )}
              {(contractor?.isDeleted || contractor?.accountStatus === 'DELETED') && (
                <span className="rounded-full bg-red-500/25 px-2.5 py-0.5 text-[10px] font-semibold text-red-200">
                  DELETED (History Preserved)
                </span>
              )}
              {!(contractor?.isDeleted || contractor?.accountStatus === 'DELETED') &&
                (contractor?.isFrozen || contractor?.accountStatus === 'FROZEN') && (
                <span className="rounded-full bg-amber-500/25 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200">
                  FROZEN (History Preserved)
                </span>
              )}
            </div>
            <h2 className="mt-2 truncate text-lg font-semibold tracking-tight">
              {contractor?.businessName || contractor?.name || tenantId}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {contractor?.name || '-'} &bull; {contractor?.phone || contractor?.email || '-'} &bull; Tenant:{' '}
              <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-blue-100">{tenantId}</span>
            </p>
            {(contractor?.district || contractor?.state || contractor?.country) && (
              <p className="mt-1 text-xs text-slate-300">
                Location: {[contractor.district, contractor.state, contractor.country].filter(Boolean).join(', ')}
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setRefreshTick((v) => v + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/8 px-3 py-2 text-xs font-medium text-white transition hover:bg-white/15"
            >
              <svg className={`size-3.5 ${loading ? 'animate-spin' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36" /><path d="M21 3v6h-6" /></svg>
              Refresh
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="grid size-9 place-items-center rounded-xl border border-white/10 bg-white/8 text-base font-normal text-white transition hover:bg-white/15"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {notice && <p className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-medium text-blue-800">{notice}</p>}
          {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">{error}</p>}

          {loading && !data ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center text-xs text-slate-400">
              Loading contractor full history...
            </div>
          ) : data ? (
            <>
              {/* Summary Strip */}
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-medium text-slate-500">Sites</p>
                  <p className="mt-1.5 whitespace-nowrap text-xl font-semibold tabular-nums text-slate-800">{summary.sitesCount}</p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-medium text-slate-500">Workers</p>
                  <p className="mt-1.5 whitespace-nowrap text-xl font-semibold tabular-nums text-slate-800">
                    {summary.activeWorkersCount}
                    <span className="ml-1 text-xs font-medium text-slate-400">/ {summary.totalWorkersCount}</span>
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-medium text-slate-500">Total Hajri</p>
                  <p className="mt-1.5 whitespace-nowrap text-xl font-semibold tabular-nums text-slate-800">{summary.totalHajri}</p>
                </div>
                <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-4 shadow-xs">
                  <p className="text-[11px] font-medium text-emerald-600">Total Wages</p>
                  <p className="mt-1.5 whitespace-nowrap text-xl font-semibold tabular-nums text-emerald-600">{formatInr(summary.totalWages)}</p>
                </div>
                <div className="rounded-2xl border border-orange-200/70 bg-orange-50/40 p-4 shadow-xs">
                  <p className="text-[11px] font-medium text-orange-500">Total Advances</p>
                  <p className="mt-1.5 whitespace-nowrap text-xl font-semibold tabular-nums text-orange-500">{formatInr(summary.totalAdvances)}</p>
                </div>
                <div className="rounded-2xl border border-blue-200/70 bg-blue-50/50 p-4 shadow-xs">
                  <p className="text-[11px] font-medium text-blue-600">Net Payable</p>
                  <p className={`mt-1.5 whitespace-nowrap text-xl font-semibold tabular-nums ${summary.netPayable >= 0 ? 'text-blue-600' : 'text-red-500'}`}>
                    {formatInr(summary.netPayable)}
                  </p>
                </div>
              </div>

              {/* Plan Control & Date Range Filter */}
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-600">Plan:</span>
                  <select
                    value={planDraft}
                    onChange={(e) => setPlanDraft(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-blue-400 focus:bg-white"
                  >
                    {planOptions.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title || p.name || p.id}
                      </option>
                    ))}
                  </select>
                  <select
                    value={billingDraft}
                    onChange={(e) => setBillingDraft(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-blue-400 focus:bg-white"
                  >
                    <option value="MONTHLY">Monthly</option>
                    <option value="ANNUAL">Annual</option>
                  </select>
                  <button
                    type="button"
                    disabled={savingPlan}
                    onClick={handlePlanSave}
                    className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    {savingPlan ? 'Saving...' : 'Update Plan'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-600">Period:</span>
                  <input
                    type="date"
                    aria-label="From date"
                    value={from}
                    onChange={(e) => {
                      setFrom(e.target.value);
                      setAttendancePage(1);
                      setAdvancePage(1);
                    }}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-blue-400 focus:bg-white"
                  />
                  <span className="text-xs text-slate-400">to</span>
                  <input
                    type="date"
                    aria-label="To date"
                    value={to}
                    onChange={(e) => {
                      setTo(e.target.value);
                      setAttendancePage(1);
                      setAdvancePage(1);
                    }}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-blue-400 focus:bg-white"
                  />
                  {(from || to) && (
                    <button
                      type="button"
                      onClick={() => {
                        setFrom('');
                        setTo('');
                        setAttendancePage(1);
                        setAdvancePage(1);
                      }}
                      className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Tabs + Search */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'workers', label: 'Workers & Ledger', count: filteredWorkers.length },
                    { id: 'sites', label: 'Sites', count: filteredSites.length },
                    { id: 'attendance', label: 'Attendance', count: data?.attendancePagination?.total ?? filteredAttendances.length },
                    { id: 'advances', label: 'Advances', count: data?.advancePagination?.total ?? filteredAdvances.length },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition ${
                        tab === item.id
                          ? 'bg-[#0f172a] text-white'
                          : 'border border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          tab === item.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.count}
                      </span>
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={modalSearch}
                  onChange={(e) => {
                    setModalSearch(e.target.value);
                    setAttendancePage(1);
                    setAdvancePage(1);
                  }}
                  placeholder="Search inside ledger..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-blue-400 sm:w-56"
                />
              </div>

              {/* Tab Content */}
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
                <div className="overflow-x-auto">
                  {tab === 'workers' && (
                    <table className="w-full min-w-[820px] text-left">
                      <thead>
                        <tr className="bg-slate-50/90 text-[10px] font-medium tracking-widest text-slate-400">
                          <th className="px-4 py-3">WORKER</th>
                          <th className="px-4 py-3">SITE</th>
                          <th className="px-4 py-3">DAILY WAGE</th>
                          <th className="px-4 py-3">HAJRI</th>
                          <th className="px-4 py-3">EARNED WAGES</th>
                          <th className="px-4 py-3">ADVANCES</th>
                          <th className="px-4 py-3">NET PAYABLE</th>
                          <th className="px-4 py-3">STATUS</th>
                          <th className="px-4 py-3">ACTION</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredWorkers.map((w) => {
                          const deleted = w.isDeleted === true || w.isDeleted === 1 || w.isDeleted === '1';
                          return (
                            <tr key={w.id} className="hover:bg-slate-50/70">
                              <td className="px-4 py-3">
                                <p className="font-medium text-slate-700">{w.name}</p>
                                <p className="text-[11px] text-slate-400">{w.phone || '-'}</p>
                              </td>
                              <td className="px-4 py-3 text-slate-600">{w.defaultSiteName || '-'}</td>
                              <td className="px-4 py-3 font-medium tabular-nums text-slate-700">{formatInr(w.dailyWage)}</td>
                              <td className="px-4 py-3 font-medium tabular-nums text-slate-700">{w.totalHajri}</td>
                              <td className="px-4 py-3 font-medium tabular-nums text-emerald-600">{formatInr(w.totalWages)}</td>
                              <td className="px-4 py-3 font-medium tabular-nums text-orange-500">{formatInr(w.totalAdvances)}</td>
                              <td
                                className={`px-4 py-3 font-semibold tabular-nums ${
                                  w.netPayable >= 0 ? 'text-blue-600' : 'text-red-500'
                                }`}
                              >
                                {formatInr(w.netPayable)}
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                                    deleted ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
                                  }`}
                                >
                                  {deleted ? 'Deleted' : 'Active'}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <button
                                  type="button"
                                  disabled={busyKey === `worker-${w.id}`}
                                  onClick={() => handleToggleWorker(w)}
                                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                                >
                                  {deleted ? 'Restore' : 'Remove'}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                        {filteredWorkers.length === 0 && (
                          <tr>
                            <td colSpan={9} className="px-4 py-12 text-center text-slate-400">
                              No workers found for this contractor.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}

                  {tab === 'sites' && (
                    <table className="w-full min-w-[600px] text-left">
                      <thead>
                        <tr className="bg-slate-50/90 text-[10px] font-medium tracking-widest text-slate-400">
                          <th className="px-4 py-3">SITE ID</th>
                          <th className="px-4 py-3">SITE NAME</th>
                          <th className="px-4 py-3">LOCATION</th>
                          <th className="px-4 py-3">ASSIGNED WORKERS</th>
                          <th className="px-4 py-3">ACTION</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredSites.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 font-mono text-slate-500">#{s.id}</td>
                            <td className="px-4 py-3 font-medium text-slate-700">{s.name}</td>
                            <td className="px-4 py-3 text-slate-500">{s.location || '-'}</td>
                            <td className="px-4 py-3 font-medium tabular-nums text-blue-600">{s.workersCount}</td>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                disabled={busyKey === `site-${s.id}`}
                                onClick={() => handleDeleteSite(s)}
                                className="rounded-lg border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                        {filteredSites.length === 0 && (
                          <tr>
                            <td colSpan={5} className="px-4 py-12 text-center text-slate-400">
                              No sites found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}

                  {tab === 'attendance' && (
                    <table className="w-full min-w-[680px] text-left">
                      <thead>
                        <tr className="bg-slate-50/90 text-[10px] font-medium tracking-widest text-slate-400">
                          <th className="px-4 py-3">DATE</th>
                          <th className="px-4 py-3">WORKER</th>
                          <th className="px-4 py-3">SITE</th>
                          <th className="px-4 py-3">STATUS</th>
                          <th className="px-4 py-3">UNITS</th>
                          <th className="px-4 py-3">NOTES</th>
                          <th className="px-4 py-3">ACTION</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredAttendances.map((att, idx) => (
                          <tr key={`${att.workerId}-${att.date}-${idx}`} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 whitespace-nowrap text-slate-500">{att.date}</td>
                            <td className="px-4 py-3 font-medium text-slate-700">{att.workerName}</td>
                            <td className="px-4 py-3 text-slate-500">{att.siteName}</td>
                            <td className="px-4 py-3">
                              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-medium text-emerald-600">
                                {att.status || 'P'}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-medium tabular-nums text-slate-700">{att.units ?? 1}</td>
                            <td className="max-w-48 truncate px-4 py-3 text-slate-500">{att.notes || '-'}</td>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                disabled={busyKey === `att-${att.workerId}-${att.date}`}
                                onClick={() => handleDeleteAttendance(att)}
                                className="rounded-lg border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                        {filteredAttendances.length === 0 && (
                          <tr>
                            <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                              No attendance records found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}

                  {tab === 'advances' && (
                    <table className="w-full min-w-[680px] text-left">
                      <thead>
                        <tr className="bg-slate-50/90 text-[10px] font-medium tracking-widest text-slate-400">
                          <th className="px-4 py-3">DATE</th>
                          <th className="px-4 py-3">WORKER</th>
                          <th className="px-4 py-3">SITE</th>
                          <th className="px-4 py-3">AMOUNT</th>
                          <th className="px-4 py-3">MODE</th>
                          <th className="px-4 py-3">NOTES</th>
                          <th className="px-4 py-3">ACTION</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredAdvances.map((adv, idx) => (
                          <tr key={`${adv.id}-${idx}`} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 whitespace-nowrap text-slate-500">{adv.date}</td>
                            <td className="px-4 py-3 font-medium text-slate-700">{adv.workerName}</td>
                            <td className="px-4 py-3 text-slate-500">{adv.siteName}</td>
                            <td className="px-4 py-3 font-semibold tabular-nums text-orange-500">{formatInr(adv.amount)}</td>
                            <td className="px-4 py-3 text-slate-600">{adv.paymentMode || 'CASH'}</td>
                            <td className="max-w-48 truncate px-4 py-3 text-slate-500">{adv.notes || '-'}</td>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                disabled={busyKey === `adv-${adv.id}`}
                                onClick={() => handleDeleteAdvance(adv)}
                                className="rounded-lg border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                        {filteredAdvances.length === 0 && (
                          <tr>
                            <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                              No advance records found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
              {(tab === 'attendance' || tab === 'advances') && (() => {
                const pagination = tab === 'attendance'
                  ? data.attendancePagination
                  : data.advancePagination;
                const setCurrentPage = tab === 'attendance'
                  ? setAttendancePage
                  : setAdvancePage;
                return (
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
                    <span className="text-[11px] text-slate-500">
                      Page {pagination?.page || 1} of {pagination?.pages || 1} · {pagination?.total || 0} records
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={!pagination || pagination.page <= 1}
                        onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-medium text-slate-600 disabled:opacity-40"
                      >Previous</button>
                      <button
                        type="button"
                        disabled={!pagination || pagination.page >= pagination.pages}
                        onClick={() => setCurrentPage((page) => page + 1)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-medium text-slate-600 disabled:opacity-40"
                      >Next</button>
                    </div>
                  </div>
                );
              })()}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
