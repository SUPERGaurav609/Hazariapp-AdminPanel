import { useEffect, useState } from 'react';
import { getSettings } from '../api/adminApi.js';

export default function SettingsSection({ token, onOpenContractor }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      setError('');
      getSettings(token, controller.signal, { refresh: refreshTick > 0 })
        .then((res) => {
          if (active) setData(res);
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
  }, [token, refreshTick]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center text-xs text-slate-400">
        Loading platform status...
      </div>
    );
  }

  if (error) {
    return <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>;
  }

  const cols = data?.collections || {};

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setRefreshTick((v) => v + 1)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
        >
          <svg className={`size-3.5 ${loading ? 'animate-spin' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36" /><path d="M21 3v6h-6" /></svg>
          Refresh Status
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ['Contractors', cols.contractors],
          ['Workers', cols.workers],
          ['Sites', cols.sites],
          ['Attendances', cols.attendances],
          ['Advances', cols.advances],
        ].map(([label, count]) => (
          <div key={label} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-500">{label} in DB</p>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums text-slate-800">{Number(count || 0).toLocaleString('en-IN')}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-slate-800">Admin Accounts</h3>
          <p className="mt-1 text-xs text-slate-500">Registered console administrators</p>
          <div className="mt-4 divide-y divide-slate-100">
            {data?.admins?.map((adm) => (
              <div key={adm.email} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <p className="font-medium text-slate-700">{adm.displayName || adm.email}</p>
                  <p className="text-[11px] text-slate-400">{adm.email}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                    adm.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                  }`}
                >
                  {adm.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-slate-800">Recent Contractor Sync Activity</h3>
          <p className="mt-1 text-xs text-slate-500">Latest contractor accounts synced from the Flutter app</p>
          <div className="mt-4 divide-y divide-slate-100">
            {data?.recentSyncs?.map((c) => (
              <div key={c.tenantId} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-700">{c.businessName || c.name || c.tenantId}</p>
                  <p className="text-[11px] text-slate-400">
                    {c.subscriptionPlan || 'FREE'} &bull;{' '}
                    {c.updatedAt ? new Date(c.updatedAt).toLocaleString('en-IN') : 'Synced'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenContractor(c.tenantId)}
                  className="shrink-0 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                >
                  Inspect
                </button>
              </div>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}

