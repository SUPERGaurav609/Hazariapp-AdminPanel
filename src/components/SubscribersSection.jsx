import { useEffect, useState } from 'react';
import { getSubscribersSummary } from '../api/adminApi.js';

function formatInr(value) {
  const num = Math.round(Number(value) || 0);
  return `₹${Math.abs(num).toLocaleString('en-IN')}`;
}

export default function SubscribersSection({ token, onOpenContractor }) {
  const [data, setData] = useState({ summary: null, planBreakdown: [], items: [], payments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timer = window.setTimeout(() => {
      if (!active) return;
      setLoading(true);
      setError('');
      getSubscribersSummary(token, { q, plan: planFilter, signal: controller.signal })
        .then((res) => {
          if (active) setData({
            summary: res.summary || null,
            planBreakdown: res.planBreakdown || [],
            items: res.items || [],
            payments: res.payments || [],
          });
        })
        .catch((err) => {
          if (active && err.name !== 'AbortError') setError(err.message);
        })
        .finally(() => {
          if (active && !controller.signal.aborted) setLoading(false);
        });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [token, q, planFilter, refreshTick]);

  const s = data.summary || {};

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">{error}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Paid Subscribers</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{s.paidSubscribers ?? 0}</p>
          <p className="mt-1 text-[11px] text-emerald-600">{s.activePaidSubscribers ?? 0} active plans</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Subscription Amount</p>
          <p className="mt-2 text-2xl font-bold text-blue-600">{formatInr(s.totalRevenue)}</p>
          <p className="mt-1 text-[11px] text-slate-400">
            {s.paymentTransactionsCount > 0
              ? `Razorpay collected: ${formatInr(s.razorpayRevenue)} (${s.paymentTransactionsCount} txns)`
              : 'Calculated from active/paid plans'}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Free Plan Users</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{s.freeUsers ?? 0}</p>
          <p className="mt-1 text-[11px] text-slate-400">Out of {s.totalContractors ?? 0} contractors</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Conversion Rate</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {s.totalContractors ? `${Math.round(((s.paidSubscribers || 0) / s.totalContractors) * 100)}%` : '0%'}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Paid / Total accounts</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {data.planBreakdown.map((b) => (
          <button
            key={b.planId}
            type="button"
            onClick={() => setPlanFilter((prev) => (prev === b.planId ? '' : b.planId))}
            className={`rounded-2xl border p-4 text-left transition ${
              planFilter === b.planId ? 'border-blue-500 bg-blue-50/60' : 'border-slate-200/80 bg-white hover:border-blue-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">{b.title}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">{b.count}</span>
            </div>
            <p className="mt-2 text-lg font-bold text-blue-600">{formatInr(b.totalAmount)}</p>
            <p className="mt-0.5 text-[10px] text-slate-400">
              {b.activeCount} active{b.expiredCount > 0 ? ` • ${b.expiredCount} expired` : ''}
            </p>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search subscriber by name, phone, email..."
              className="min-h-10 w-64 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-slate-800 outline-none focus:border-blue-400 focus:bg-white"
            />
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="min-h-10 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-slate-800 outline-none"
            >
              <option value="">All Plans</option>
              <option value="PAID">Paid Plans Only</option>
              {data.planBreakdown.map((b) => (
                <option key={b.planId} value={b.planId}>{b.title}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => setRefreshTick((v) => v + 1)}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-4">Contractor</th>
                <th className="py-2.5 pr-4">Phone / Email</th>
                <th className="py-2.5 pr-4">Plan</th>
                <th className="py-2.5 pr-4">Cycle</th>
                <th className="py-2.5 pr-4">Amount</th>
                <th className="py-2.5 pr-4">Payment / Source</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Expiry</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={8} className="py-8 text-center text-slate-400">Loading subscribers...</td></tr>
              ) : !data.items.length ? (
                <tr><td colSpan={8} className="py-8 text-center text-slate-400">No subscribers matched.</td></tr>
              ) : (
                data.items.map((u) => (
                  <tr key={u.tenantId} className="hover:bg-slate-50/60">
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => onOpenContractor?.(u.tenantId)}
                        className="font-semibold text-blue-700 hover:underline"
                      >
                        {u.name || u.tenantId}
                      </button>
                      {u.businessName && <div className="text-[11px] text-slate-400">{u.businessName}</div>}
                      {u.location && <div className="text-[10px] text-slate-400">{u.location}</div>}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      <div>{u.phone || '—'}</div>
                      <div className="text-[11px] text-slate-400">{u.email || ''}</div>
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-800">{u.subscriptionPlan}</td>
                    <td className="py-3 pr-4 text-slate-500">{u.subscriptionBilling}</td>
                    <td className="py-3 pr-4 font-bold text-slate-900">{formatInr(u.amount)}</td>
                    <td className="py-3 pr-4">
                      <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                        u.paymentSource === 'RAZORPAY'
                          ? 'bg-blue-50 text-blue-700'
                          : u.paymentSource === 'GOOGLE_PLAY'
                            ? 'bg-purple-50 text-purple-700'
                            : u.paymentSource === 'ADMIN'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-500'
                      }`}>
                        {u.paymentSource || 'FREE'}
                      </span>
                      {u.paymentId && (
                        <div className="mt-0.5 font-mono text-[10px] text-slate-400" title={u.paymentId}>
                          {u.paymentId.length > 20 ? `${u.paymentId.slice(0, 20)}…` : u.paymentId}
                        </div>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        u.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : u.status === 'EXPIRED' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'
                      }`}>{u.status}</span>
                    </td>
                    <td className="py-3 text-slate-500">
                      {u.subscriptionExpiry > 0 ? new Date(u.subscriptionExpiry).toLocaleDateString('en-IN') : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Razorpay Payment Transactions</h3>
            <p className="text-[11px] text-slate-400">Verified subscription payments recorded from Razorpay checkout</p>
          </div>
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
            {data.payments.length} transactions
          </span>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-4">Contractor</th>
                <th className="py-2.5 pr-4">Plan & Cycle</th>
                <th className="py-2.5 pr-4">Amount</th>
                <th className="py-2.5 pr-4">Method</th>
                <th className="py-2.5 pr-4">Payment / Order ID</th>
                <th className="py-2.5 pr-4">Paid On</th>
                <th className="py-2.5">Valid Until</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!data.payments.length ? (
                <tr><td colSpan={7} className="py-6 text-center text-slate-400">No Razorpay transactions recorded yet.</td></tr>
              ) : (
                data.payments.map((p) => (
                  <tr key={p.paymentId || p.id} className="hover:bg-slate-50/60">
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => onOpenContractor?.(p.tenantId)}
                        className="font-semibold text-blue-700 hover:underline"
                      >
                        {p.contractorName || p.tenantId}
                      </button>
                      <div className="text-[11px] text-slate-400">{p.phone || p.email || ''}</div>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="font-semibold text-slate-800">{p.planTitle || p.planId}</span>
                      <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">{p.billing}</span>
                    </td>
                    <td className="py-3 pr-4 font-bold text-emerald-700">{formatInr(p.amount)}</td>
                    <td className="py-3 pr-4 uppercase text-slate-600">{p.method || p.gateway || 'RAZORPAY'}</td>
                    <td className="py-3 pr-4 font-mono text-[10px] text-slate-500">
                      <div>{p.paymentId}</div>
                      {p.orderId && <div className="text-slate-400">{p.orderId}</div>}
                    </td>
                    <td className="py-3 pr-4 text-slate-500">
                      {p.paidAt ? new Date(p.paidAt).toLocaleString('en-IN') : '—'}
                    </td>
                    <td className="py-3 text-slate-500">
                      {p.expiryAt ? new Date(p.expiryAt).toLocaleDateString('en-IN') : '—'}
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
