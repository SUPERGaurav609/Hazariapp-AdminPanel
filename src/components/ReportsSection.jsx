import { useEffect, useState } from 'react';
import { getRecords, getReports } from '../api/adminApi.js';
import AdminDataFilters from './AdminDataFilters.jsx';
import MusterCardModal from './MusterCardModal.jsx';

function formatInr(value) {
  const num = Math.round(Number(value) || 0);
  const abs = Math.abs(num).toLocaleString('en-IN');
  return num < 0 ? `-₹${abs}` : `₹${abs}`;
}

export default function ReportsSection({
  token,
  onOpenContractor,
  filterOptions = { contractors: [], sites: [] },
  filterOptionsLoading,
  filterOptionsError,
  tenantId,
  siteFilter,
  siteId,
  siteTenantId,
  onTenantChange,
  onSiteChange,
}) {
  const [viewMode, setViewMode] = useState('ledgers'); // 'ledgers' | 'muster'
  const [data, setData] = useState({ items: [], totals: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  const [workers, setWorkers] = useState([]);
  const [workersLoading, setWorkersLoading] = useState(false);
  const [workerQuery, setWorkerQuery] = useState('');
  const [musterTarget, setMusterTarget] = useState(null);

  useEffect(() => {
    if (viewMode !== 'muster') return undefined;
    const controller = new AbortController();
    let active = true;
    const timer = window.setTimeout(() => {
      if (!active) return;
      setWorkersLoading(true);
      getRecords('workers', token, {
        q: workerQuery,
        tenantId,
        limit: 100,
        signal: controller.signal,
      })
        .then((res) => {
          if (active) setWorkers(res.items || []);
        })
        .catch((err) => {
          if (active && err.name !== 'AbortError') setError(err.message);
        })
        .finally(() => {
          if (active && !controller.signal.aborted) setWorkersLoading(false);
        });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [viewMode, token, workerQuery, tenantId, refreshTick]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timer = window.setTimeout(() => {
      if (!active) return;
      setLoading(true);
      setError('');
      getReports(token, {
        q,
        from,
        to,
        tenantId,
        siteId,
        siteTenantId,
        refresh: refreshTick > 0,
        signal: controller.signal,
      })
        .then((res) => {
          if (active) setData({ items: res.items || [], totals: res.totals || null });
        })
        .catch((err) => {
          if (active && err.name !== 'AbortError') setError(err.message);
        })
        .finally(() => {
          if (active && !controller.signal.aborted) setLoading(false);
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [token, q, from, to, tenantId, siteId, siteTenantId, refreshTick]);

  function exportCsv() {
    const headers = [
      'Tenant ID',
      'Contractor',
      'Business',
      'Phone/Email',
      'Plan',
      'Sites',
      'Active Workers',
      'Total Hajri',
      'Total Wages (INR)',
      'Total Advances (INR)',
      'Net Payable (INR)',
    ];
    const rows = data.items.map((r) => [
      r.tenantId,
      r.contractorName,
      r.businessName,
      r.phone,
      r.plan,
      r.sitesCount,
      r.activeWorkersCount,
      r.totalHajri,
      r.totalWages,
      r.totalAdvances,
      r.netPayable,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meri-hajri-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const totals = data.totals;

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setViewMode('ledgers')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
            viewMode === 'ledgers' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          Contractor Ledgers
        </button>
        <button
          type="button"
          onClick={() => setViewMode('muster')}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
            viewMode === 'muster' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          Worker Muster Cards
        </button>
      </div>

      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">{error}</p>}

      {viewMode === 'muster' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={workerQuery}
                onChange={(e) => setWorkerQuery(e.target.value)}
                placeholder="Search worker name or phone (e.g., Bansi)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-blue-400 focus:bg-white sm:w-72"
              />
              <AdminDataFilters
                contractors={filterOptions.contractors}
                sites={filterOptions.sites}
                tenantId={tenantId}
                siteFilter={siteFilter}
                optionsLoading={filterOptionsLoading}
                optionsError={filterOptionsError}
                onTenantChange={onTenantChange}
                onSiteChange={onSiteChange}
              />
            </div>
            <button
              type="button"
              onClick={() => setRefreshTick((v) => v + 1)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>

          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead>
                  <tr className="bg-slate-50/90 text-[10px] font-medium tracking-widest text-slate-400">
                    <th className="px-5 py-3">WORKER</th>
                    <th className="px-5 py-3">PHONE</th>
                    <th className="px-5 py-3">DAILY WAGE</th>
                    <th className="px-5 py-3">WORKSPACE</th>
                    <th className="px-5 py-3">MUSTER CARD</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {workers.map((w) => (
                    <tr key={`${w.tenantId}-${w.id}`} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 font-semibold text-slate-800">{w.name}</td>
                      <td className="px-5 py-3.5 text-slate-600">{w.phone || '—'}</td>
                      <td className="px-5 py-3.5 font-semibold text-emerald-700">₹{Math.round(Number(w.dailyWage || 500))}/day</td>
                      <td className="px-5 py-3.5 text-slate-500">{w.contractorBusiness || w.contractorName || w.tenantId}</td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => setMusterTarget({ tenantId: w.tenantId, workerId: w.id })}
                          className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                        >
                          View Muster Card
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!workersLoading && workers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                        No workers matched.
                      </td>
                    </tr>
                  )}
                  {workersLoading && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                        Loading workers for Muster Cards...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : (
        <>

      {totals && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <p className="text-xs font-semibold text-slate-500">Contractors</p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900">{totals.contractors}</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <p className="text-xs font-semibold text-slate-500">Total Hajri</p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900">{totals.totalHajri}</p>
          </div>
          <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-4 shadow-xs">
            <p className="text-xs font-semibold text-emerald-700">Total Wages</p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-emerald-700">{formatInr(totals.totalWages)}</p>
          </div>
          <div className="rounded-2xl border border-orange-200/70 bg-orange-50/40 p-4 shadow-xs">
            <p className="text-xs font-semibold text-orange-700">Total Advances</p>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-orange-600">{formatInr(totals.totalAdvances)}</p>
          </div>
          <div className="rounded-2xl border border-blue-200/70 bg-blue-50/50 p-4 shadow-xs">
            <p className="text-xs font-semibold text-blue-700">Net Payable</p>
            <p className={`mt-1.5 text-2xl font-bold tabular-nums ${totals.netPayable >= 0 ? 'text-blue-700' : 'text-red-600'}`}>
              {formatInr(totals.netPayable)}
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search contractor, business, phone..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-blue-400 focus:bg-white sm:w-64"
          />
          <AdminDataFilters
            contractors={filterOptions.contractors}
            sites={filterOptions.sites}
            tenantId={tenantId}
            siteFilter={siteFilter}
            optionsLoading={filterOptionsLoading}
            optionsError={filterOptionsError}
            onTenantChange={onTenantChange}
            onSiteChange={onSiteChange}
          />
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            From
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-normal text-slate-800 outline-none focus:border-blue-400 focus:bg-white"
            />
          </label>
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            To
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-normal text-slate-800 outline-none focus:border-blue-400 focus:bg-white"
            />
          </label>
          {(q || from || to) && (
            <button
              type="button"
              onClick={() => {
                setQ('');
                setFrom('');
                setTo('');
              }}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Reset
            </button>
          )}
        </div>

        <button
          type="button"
          disabled={data.items.length === 0}
          onClick={exportCsv}
          className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-50"
        >
          Export CSV Ledger
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRefreshTick((v) => v + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <svg className={`size-3.5 ${loading ? 'animate-spin' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36" /><path d="M21 3v6h-6" /></svg>
            Refresh
          </button>
          <button
            type="button"
            disabled={data.items.length === 0}
            onClick={exportCsv}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-50"
          >
            Export CSV Ledger
          </button>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="bg-slate-50/90 text-[10px] font-medium tracking-widest text-slate-400">
                <th className="px-5 py-3">CONTRACTOR</th>
                <th className="px-5 py-3">SITES</th>
                <th className="px-5 py-3">WORKERS</th>
                <th className="px-5 py-3">HAJRI</th>
                <th className="px-5 py-3">TOTAL WAGES</th>
                <th className="px-5 py-3">ADVANCES</th>
                <th className="px-5 py-3">NET PAYABLE</th>
                <th className="px-5 py-3">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {data.items.map((row) => (
                <tr key={row.tenantId} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-slate-700">{row.businessName !== '-' ? row.businessName : row.contractorName}</p>
                    <p className="text-[11px] text-slate-400">
                      {row.contractorName} &bull; {row.phone}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 font-medium tabular-nums text-slate-700">{row.sitesCount}</td>
                  <td className="px-5 py-3.5 font-medium tabular-nums text-slate-700">{row.activeWorkersCount}</td>
                  <td className="px-5 py-3.5 font-medium tabular-nums text-slate-700">{row.totalHajri}</td>
                  <td className="px-5 py-3.5 font-medium tabular-nums text-emerald-600">{formatInr(row.totalWages)}</td>
                  <td className="px-5 py-3.5 font-medium tabular-nums text-orange-500">{formatInr(row.totalAdvances)}</td>
                  <td className={`px-5 py-3.5 font-semibold tabular-nums ${row.netPayable >= 0 ? 'text-blue-600' : 'text-red-500'}`}>
                    {formatInr(row.netPayable)}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => onOpenContractor(row.tenantId)}
                      className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      Worker Ledger
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && data.items.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    No matching report records found.
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400">
                    Calculating live reports...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
        </>
      )}

      {musterTarget && (
        <MusterCardModal
          tenantId={musterTarget.tenantId}
          workerId={musterTarget.workerId}
          token={token}
          onClose={() => setMusterTarget(null)}
        />
      )}
    </div>
  );
}
