import { useEffect, useState } from 'react';
import { getPlayStoreData, updatePlayStoreData } from '../api/adminApi.js';

export default function PlayStoreSection({ token }) {
  const [form, setForm] = useState({
    packageName: 'com.aistudio.hazriap.wqkrv',
    appTitle: 'MeriHajri Worker Mngt App',
    rating: 0,
    ratingCount: 0,
    downloads: '0',
    version: '',
    lastSyncedAt: 0,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      getPlayStoreData(token, controller.signal)
        .then((res) => {
          if (active && res) setForm((prev) => ({ ...prev, ...res }));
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
  }, [token]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const res = await updatePlayStoreData(form, token);
      if (res?.item) setForm((prev) => ({ ...prev, ...res.item }));
      setNotice('Play Store metrics saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSyncLive() {
    setSyncing(true);
    setError('');
    setNotice('');
    try {
      const res = await updatePlayStoreData({ packageName: form.packageName, syncLive: true }, token);
      if (res?.item) setForm((prev) => ({ ...prev, ...res.item }));
      setNotice('Synced live data from Google Play Store.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSyncing(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center text-xs text-slate-400">
        Loading Play Store data...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>
      )}
      {notice && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">{notice}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Play Store Rating</p>
          <p className="mt-2 text-3xl font-bold text-amber-500">{Number(form.rating || 0).toFixed(1)} ★</p>
          <p className="mt-1 text-[11px] text-slate-400">Out of 5.0</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Rating Count</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{Number(form.ratingCount || 0).toLocaleString('en-IN')}</p>
          <p className="mt-1 text-[11px] text-slate-400">Total reviews & ratings</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Downloads</p>
          <p className="mt-2 text-3xl font-bold text-blue-600">{form.downloads || '0'}</p>
          <p className="mt-1 text-[11px] text-slate-400">
            {form.lastSyncedAt > 0 ? `Synced ${new Date(form.lastSyncedAt).toLocaleDateString('en-IN')}` : 'Package: ' + form.packageName}
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Play Store Listing & Metrics</h2>
            <p className="mt-0.5 text-xs text-slate-500">Sync live from Google Play Store or update metrics manually.</p>
          </div>
          <button
            type="button"
            onClick={handleSyncLive}
            disabled={syncing}
            className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
          >
            {syncing ? 'Syncing...' : 'Sync Live from Play Store'}
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Package Name</span>
            <input
              value={form.packageName}
              onChange={(e) => setForm({ ...form, packageName: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Rating (0 - 5)</span>
            <input
              type="number"
              step="0.1"
              min="0"
              max="5"
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Rating Count</span>
            <input
              type="number"
              min="0"
              value={form.ratingCount}
              onChange={(e) => setForm({ ...form, ratingCount: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Downloads</span>
            <input
              value={form.downloads}
              onChange={(e) => setForm({ ...form, downloads: e.target.value })}
              placeholder="e.g., 10,000+"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">App Version</span>
            <input
              value={form.version || ''}
              onChange={(e) => setForm({ ...form, version: e.target.value })}
              placeholder="e.g., 21.0.0"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs"
            />
          </label>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Metrics'}
          </button>
        </div>
      </form>
    </div>
  );
}
