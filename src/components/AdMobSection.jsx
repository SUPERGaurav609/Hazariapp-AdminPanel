import { useEffect, useState } from 'react';
import { createAdMobEntry, deleteAdMobEntry, getAdMobEntries } from '../api/adminApi.js';

function formatInr(value) {
  const num = Number(value) || 0;
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export default function AdMobSection({ token }) {
  const [data, setData] = useState({ totals: {}, items: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [placement, setPlacement] = useState('ALL');
  const [impressions, setImpressions] = useState('');
  const [clicks, setClicks] = useState('');
  const [earnedAmountInr, setEarnedAmountInr] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      setError('');
      getAdMobEntries(token, controller.signal)
        .then((res) => {
          if (active) setData({ totals: res.totals || {}, items: res.items || [] });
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

  async function handleAdd(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await createAdMobEntry({
        date,
        placement,
        impressions: Number(impressions) || 0,
        clicks: Number(clicks) || 0,
        earnedAmountInr: Number(earnedAmountInr) || 0,
        notes,
      }, token);
      setImpressions('');
      setClicks('');
      setEarnedAmountInr('');
      setNotes('');
      setNotice('AdMob earnings entry saved.');
      setRefreshTick((v) => v + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await deleteAdMobEntry(id, token);
      setRefreshTick((v) => v + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  const t = data.totals || {};

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>
      )}
      {notice && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">{notice}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total AdMob Earned</p>
          <p className="mt-2 text-2xl font-bold text-emerald-600">{formatInr(t.totalEarned)}</p>
          <p className="mt-1 text-[11px] text-slate-400">Across {data.items.length} entries</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Worker Portal Earned</p>
          <p className="mt-2 text-2xl font-bold text-blue-600">{formatInr(t.workerPortalEarned)}</p>
          <p className="mt-1 text-[11px] text-slate-400">Worker Portal banners & interstitial</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Impressions</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{(t.totalImpressions || 0).toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Clicks</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{(t.totalClicks || 0).toLocaleString('en-IN')}</p>
        </div>
      </div>

      <form onSubmit={handleAdd} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-sm font-semibold text-slate-900">Record AdMob Earnings</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Date</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Placement</span>
            <select
              value={placement}
              onChange={(e) => setPlacement(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
            >
              <option value="ALL">All Placements</option>
              <option value="WORKER_PORTAL">Worker Portal</option>
              <option value="CONTRACTOR_BANNER">Contractor Banner</option>
              <option value="INTERSTITIAL">Interstitial</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Impressions</span>
            <input
              type="number"
              min="0"
              value={impressions}
              onChange={(e) => setImpressions(e.target.value)}
              placeholder="0"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Clicks</span>
            <input
              type="number"
              min="0"
              value={clicks}
              onChange={(e) => setClicks(e.target.value)}
              placeholder="0"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Earned (₹)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={earnedAmountInr}
              onChange={(e) => setEarnedAmountInr(e.target.value)}
              required
              placeholder="0.00"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes..."
            className="min-w-[220px] flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Add Entry'}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900">AdMob Earnings Ledger</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5 pr-4">Placement</th>
                <th className="py-2.5 pr-4">Impressions</th>
                <th className="py-2.5 pr-4">Clicks</th>
                <th className="py-2.5 pr-4">Earned</th>
                <th className="py-2.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="py-8 text-center text-slate-400">Loading AdMob data...</td></tr>
              ) : !data.items.length ? (
                <tr><td colSpan={6} className="py-8 text-center text-slate-400">No AdMob entries recorded yet.</td></tr>
              ) : (
                data.items.map((row) => (
                  <tr key={row.id}>
                    <td className="py-3 pr-4 font-medium text-slate-800">{row.date}</td>
                    <td className="py-3 pr-4"><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">{row.placement}</span></td>
                    <td className="py-3 pr-4 text-slate-600">{(row.impressions || 0).toLocaleString('en-IN')}</td>
                    <td className="py-3 pr-4 text-slate-600">{(row.clicks || 0).toLocaleString('en-IN')}</td>
                    <td className="py-3 pr-4 font-bold text-emerald-600">{formatInr(row.earnedAmountInr)}</td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => handleDelete(row.id)}
                        className="rounded-lg border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
