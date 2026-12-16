import { useEffect, useState } from 'react';
import { createNotification, deleteNotification, getNotifications } from '../api/adminApi.js';

const TARGETS = [
  { id: 'ALL', label: 'All Users (Contractors & Workers)' },
  { id: 'CONTRACTORS', label: 'Contractors Only' },
  { id: 'WORKERS', label: 'Workers Only' },
  { id: 'PAID_PLANS', label: 'Paid Plan Users' },
];

const PRIORITIES = [
  { id: 'INFO', label: 'Info / Update' },
  { id: 'WARNING', label: 'Important Alert' },
  { id: 'PROMO', label: 'Offer / Plan Promo' },
];

export default function NotificationsSection({ token }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState('ALL');
  const [priority, setPriority] = useState('INFO');
  const [sending, setSending] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      setError('');
      getNotifications(token, controller.signal)
        .then((res) => {
          if (active) setItems(res.items || []);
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

  async function handleSend(e) {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    setSending(true);
    setError('');
    setNotice('');
    try {
      const res = await createNotification({ title, message, target, priority }, token);
      setTitle('');
      setMessage('');
      const fcm = res?.fcm;
      const fcmSummary = fcm?.configured
        ? ` FCM sent: ${fcm.sentCount ?? 0}/${fcm.totalTokens ?? 0} device(s).`
        : ' (Saved in app; configure Firebase env vars on server for live FCM push.)';
      setNotice(`Notification published to app users.${fcmSummary}`);
      setRefreshTick((v) => v + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  async function handleDelete(id) {
    setError('');
    setNotice('');
    try {
      await deleteNotification(id, token);
      setNotice('Notification deleted.');
      setRefreshTick((v) => v + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>
      )}
      {notice && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">{notice}</p>
      )}

      <form onSubmit={handleSend} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-sm font-semibold text-slate-900">Send Push Notification / Announcement</h2>
        <p className="mt-0.5 text-xs text-slate-500">Live notifications appear directly inside the MeriHajri app.</p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g., New App Update Available"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-800 outline-none focus:border-blue-400 focus:bg-white"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Target Audience</span>
              <select
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs text-slate-800 outline-none focus:border-blue-400 focus:bg-white"
              >
                {TARGETS.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Priority</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs text-slate-800 outline-none focus:border-blue-400 focus:bg-white"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <label className="mt-4 block">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Message</span>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            rows={3}
            placeholder="Write announcement or alert message..."
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-800 outline-none focus:border-blue-400 focus:bg-white"
          />
        </label>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={sending}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
          >
            {sending ? 'Sending...' : 'Publish Notification'}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Sent Notifications ({items.length})</h3>
          <button
            type="button"
            onClick={() => setRefreshTick((v) => v + 1)}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="py-8 text-center text-xs text-slate-400">Loading notifications...</p>
        ) : !items.length ? (
          <p className="py-8 text-center text-xs text-slate-400">No notifications published yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {items.map((n) => (
              <div key={n.id} className="flex items-start justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900">{n.title}</span>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">{n.target}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      n.priority === 'WARNING' ? 'bg-red-50 text-red-700' : n.priority === 'PROMO' ? 'bg-orange-50 text-orange-700' : 'bg-slate-100 text-slate-600'
                    }`}>{n.priority}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{n.message}</p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    {n.createdAt ? new Date(n.createdAt).toLocaleString('en-IN') : ''} • by {n.createdBy || 'Admin'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(n.id)}
                  className="shrink-0 rounded-lg border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
