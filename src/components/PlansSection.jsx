import { useEffect, useState } from 'react';
import { createPlan, deletePlan, getAdminPlans, updatePlan } from '../api/adminApi.js';

const EMPTY_FORM = {
  id: '',
  title: '',
  monthlyPrice: 0,
  annualPrice: 0,
  maxWorkers: 50,
  hasAds: false,
  allowReportDownload: true,
  allowWhatsAppShare: true,
  description: '',
  badge: '',
  color: 'blue',
  features: '',
  sortOrder: 10,
  isActive: true,
};

export default function PlansSection({ token, onPlansChanged }) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editingId, setEditingId] = useState('');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      setError('');
      getAdminPlans(token, controller.signal)
      getAdminPlans(token, controller.signal, { refresh: refreshTick > 0 })
        .then((res) => {
          if (active) setPlans(res.items || []);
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

  function openCreate() {
    setEditingId('');
    setCreating(true);
    setForm({ ...EMPTY_FORM, sortOrder: plans.length + 1 });
    setNotice('');
    setError('');
  }

  function openEdit(plan) {
    setCreating(false);
    setEditingId(plan.id);
    setForm({
      id: plan.id,
      title: plan.title || '',
      monthlyPrice: plan.monthlyPrice ?? 0,
      annualPrice: plan.annualPrice ?? 0,
      maxWorkers: plan.maxWorkers ?? 5,
      hasAds: Boolean(plan.hasAds),
      allowReportDownload: plan.allowReportDownload !== false,
      allowWhatsAppShare: plan.allowWhatsAppShare !== false,
      description: plan.description || '',
      badge: plan.badge || '',
      color: plan.color || 'blue',
      features: Array.isArray(plan.features) ? plan.features.join(', ') : '',
      sortOrder: plan.sortOrder ?? 0,
      isActive: plan.isActive !== false,
    });
    setNotice('');
    setError('');
  }

  function closeForm() {
    setCreating(false);
    setEditingId('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const payload = {
        ...form,
        monthlyPrice: Number(form.monthlyPrice) || 0,
        annualPrice: Number(form.annualPrice) || 0,
        maxWorkers: Number(form.maxWorkers) || 5,
        sortOrder: Number(form.sortOrder) || 0,
        features: form.features
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (creating) {
        await createPlan(payload, token);
        setNotice(`Plan "${payload.title}" created.`);
      } else {
        await updatePlan(editingId, payload, token);
        setNotice(`Plan "${payload.title}" updated.`);
      }
      closeForm();
      setRefreshTick((v) => v + 1);
      onPlansChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(plan) {
    if (!window.confirm(`Delete plan "${plan.title}" (${plan.id})?`)) return;
    setError('');
    setNotice('');
    try {
      await deletePlan(plan.id, token);
      setNotice(`Plan "${plan.title}" deleted.`);
      setRefreshTick((v) => v + 1);
      onPlansChanged?.();
    } catch (err) {
      setError(err.message);
    }
  }

  const colorAccents = {
    slate: 'border-t-slate-400',
    blue: 'border-t-blue-600',
    orange: 'border-t-orange-500',
    violet: 'border-t-violet-600',
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold tracking-wider text-blue-700">
            LIVE APP CATALOG
          </span>
          <h2 className="mt-2 text-xl font-semibold text-slate-800">Plans &amp; subscriptions</h2>
          <p className="mt-1 text-xs text-slate-500">
            Manage live subscription plans synced directly to the Meri Hajri mobile app.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="shrink-0 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700"
        >
          + Add Plan
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search plans..."
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-blue-400 focus:bg-white"
          />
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
            onClick={openCreate}
            className="shrink-0 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            + Add Plan
          </button>
        </div>
      </div>

      {notice && <p className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-800">{notice}</p>}
      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">{error}</p>}

      {(creating || editingId) && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">
              {creating ? 'Create New Subscription Plan' : `Edit Plan: ${editingId}`}
            </h3>
            <button type="button" onClick={closeForm} className="text-xs font-semibold text-slate-500 hover:text-slate-800">
              Cancel
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block text-xs">
              <span className="font-semibold text-slate-600">Plan ID</span>
              <input
                required
                disabled={!creating}
                value={form.id}
                onChange={(e) => setForm((f) => ({ ...f, id: e.target.value.toUpperCase() }))}
                placeholder="e.g. ENTERPRISE"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-100"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-slate-600">Plan Title</span>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Enterprise Plan"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-slate-600">Monthly Price (INR)</span>
              <input
                type="number"
                min="0"
                required
                value={form.monthlyPrice}
                onChange={(e) => setForm((f) => ({ ...f, monthlyPrice: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-slate-600">Annual Price (INR)</span>
              <input
                type="number"
                min="0"
                required
                value={form.annualPrice}
                onChange={(e) => setForm((f) => ({ ...f, annualPrice: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-slate-600">Max Workers (999999999 = Unlimited)</span>
              <input
                type="number"
                min="1"
                required
                value={form.maxWorkers}
                onChange={(e) => setForm((f) => ({ ...f, maxWorkers: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-slate-600">Badge (optional)</span>
              <input
                value={form.badge}
                onChange={(e) => setForm((f) => ({ ...f, badge: e.target.value }))}
                placeholder="POPULAR / BEST VALUE"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-slate-600">Sort Order</span>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-slate-600">Color Theme</span>
              <select
                value={form.color}
                onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              >
                <option value="slate">Slate</option>
                <option value="blue">Blue</option>
                <option value="orange">Orange</option>
                <option value="violet">Violet</option>
              </select>
            </label>
          </div>

          <label className="block text-xs">
            <span className="font-semibold text-slate-600">App Description</span>
            <input
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Shown inside the Flutter Subscription screen"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </label>

          <label className="block text-xs">
            <span className="font-semibold text-slate-600">Features (comma separated)</span>
            <input
              value={form.features}
              onChange={(e) => setForm((f) => ({ ...f, features: e.target.value }))}
              placeholder="Ad free, Full reports download, WhatsApp share"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </label>

          <div className="flex flex-wrap gap-5 pt-1 text-xs font-medium text-slate-700">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.hasAds} onChange={(e) => setForm((f) => ({ ...f, hasAds: e.target.checked }))} />
              Includes Ads
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.allowReportDownload}
                onChange={(e) => setForm((f) => ({ ...f, allowReportDownload: e.target.checked }))}
              />
              Allow Report Download
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.allowWhatsAppShare}
                onChange={(e) => setForm((f) => ({ ...f, allowWhatsAppShare: e.target.checked }))}
              />
              Allow WhatsApp Share
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />
              Active in App
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : creating ? 'Create Plan' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {loading && plans.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-400">
          Loading plans from API...
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {plans
            .filter((p) => {
              const q = searchQuery.trim().toLowerCase();
              if (!q) return true;
              return (
                String(p.id).toLowerCase().includes(q) ||
                String(p.title).toLowerCase().includes(q) ||
                String(p.description || '').toLowerCase().includes(q)
              );
            })
            .map((plan) => (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl border border-t-4 border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                colorAccents[plan.color] || 'border-t-blue-600'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold tracking-wider text-blue-700">{plan.id}</span>
                  <div className="flex items-center gap-1.5">
                    {plan.badge && (
                      <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[9px] font-bold text-orange-700">
                        {plan.badge}
                      </span>
                    )}
                    {!plan.isActive && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold text-slate-500">
                        Hidden
                      </span>
                    )}
                  </div>
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-800">{plan.title}</h3>
                <p className="mt-3 text-xl font-semibold text-slate-800">
                  ₹{plan.monthlyPrice}
                  <span className="text-xs font-medium text-slate-400"> / month</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  ₹{plan.annualPrice} / year |{' '}
                  {plan.maxWorkers >= 999999 ? 'Unlimited workers' : `Up to ${plan.maxWorkers} workers`}
                </p>
                <p className="mt-3 text-[11px] leading-4 text-slate-500">{plan.description}</p>
                {Array.isArray(plan.features) && plan.features.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-[11px] text-slate-600">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs font-semibold text-slate-700">{plan.contractorCount ?? 0} contractor accounts</p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(plan)}
                    className="flex-1 rounded-lg border border-blue-200 bg-blue-50 py-1.5 text-[11px] font-medium text-blue-600 hover:bg-blue-100"
                  >
                    Edit Plan
                  </button>
                  {plan.id !== 'FREE' && (
                    <button
                      type="button"
                      onClick={() => handleDelete(plan)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

