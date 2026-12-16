import { useEffect, useState } from 'react';
import { getWorkerMusterCard } from '../api/adminApi.js';

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function shiftMonthKey(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1 + delta, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

function formatMonthDisplay(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1, 1);
  return dt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();
}

function formatMonthChip(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1, 1);
  return dt.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

function formatHajri(val) {
  const num = Number(val) || 0;
  return Number.isInteger(num) ? String(num) : num.toFixed(1).replace(/\.0$/, '');
}

function formatRupees(val) {
  const num = Math.round(Number(val) || 0);
  const abs = Math.abs(num).toLocaleString('en-IN');
  return num < 0 ? `-₹${abs}` : `₹${abs}`;
}

export default function MusterCardModal({ tenantId, workerId, initialMonth, token, onClose }) {
  const currentMonthKey = getCurrentMonthKey();
  const [selectedMonth, setSelectedMonth] = useState(initialMonth || currentMonthKey);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      setError('');
      getWorkerMusterCard(tenantId, workerId, selectedMonth, token, controller.signal)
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
  }, [tenantId, workerId, selectedMonth, token]);

  const recentMonths = [0, -1, -2, -3].map((d) => shiftMonthKey(currentMonthKey, d));
  const isNextDisabled = selectedMonth >= currentMonthKey;

  const worker = data?.worker || {};
  const attByDay = data?.attByDay || {};
  const advByDay = data?.advByDay || {};
  const totals = data?.totals || { totalHajri: 0, totalPay: 0, totalAdvance: 0, balance: 0 };
  const daysInMonth = data?.daysInMonth || 31;
  const monthDisplay = formatMonthDisplay(selectedMonth);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm sm:p-5">
      <div className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-[#0F1E36] shadow-2xl">
        {/* Top Navy Header (matches Flutter MusterCardScreen) */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 text-white">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold">Muster Roll Card</h2>
            <p className="truncate text-[11px] text-slate-400">
              {worker.name || `Worker #${workerId}`} • {monthDisplay}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
              className="grid size-8 place-items-center rounded-lg text-white hover:bg-white/10"
              title="Previous Month"
            >
              ‹
            </button>
            <button
              type="button"
              disabled={isNextDisabled}
              onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
              className="grid size-8 place-items-center rounded-lg text-white hover:bg-white/10 disabled:opacity-35"
              title="Next Month"
            >
              ›
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="ml-1 rounded-lg bg-[#FF6B00] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#E05600]"
            >
              Print / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="ml-1 grid size-8 place-items-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
              title="Close"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Month Switcher Chips */}
        <div className="flex gap-2 overflow-x-auto px-4 pb-3">
          {recentMonths.map((m) => {
            const isSel = selectedMonth === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMonth(m)}
                className={`shrink-0 rounded-xl px-3 py-1 text-[11px] font-bold text-white transition ${
                  isSel ? 'bg-[#FF6B00]' : 'bg-[#1E2D44] hover:bg-[#293D5C]'
                }`}
              >
                {formatMonthChip(m)}
              </button>
            );
          })}
        </div>

        {/* Scrollable Authentic Mint-Green Muster Card */}
        <div className="flex-1 overflow-y-auto px-3 pb-4 sm:px-4">
          {loading ? (
            <div className="rounded-xl bg-white/10 py-14 text-center text-xs text-slate-300">
              Loading Muster Roll Card...
            </div>
          ) : error ? (
            <div className="rounded-xl bg-red-500/20 p-4 text-center text-xs text-red-200">{error}</div>
          ) : (
            <div
              className="rounded border-[2.5px] border-[#153B32] bg-[#BCE7D6] p-3 text-[#0B2923]"
              style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}
            >
              {/* Title Box */}
              <div className="border-[1.5px] border-[#153B32] py-1.5 text-center text-base font-black tracking-[0.25em] text-[#0B2923]">
                MUSTER CARD
              </div>

              {/* Info Box */}
              <div className="mt-2 rounded-lg border-[1.5px] border-[#153B32] p-2.5 text-[11px] leading-relaxed">
                <div className="flex gap-2">
                  <span className="w-36 shrink-0 font-bold text-[#0B2923]/80">CONTRACTOR:</span>
                  <span className="font-bold">{data?.contractorName || '—'}</span>
                </div>
                <div className="flex gap-2">
                  <span className="w-36 shrink-0 font-bold text-[#0B2923]/80">SITE / ADDRESS:</span>
                  <span className="font-bold">{data?.siteName || 'All Sites'}</span>
                </div>
                <div className="flex gap-2">
                  <span className="w-36 shrink-0 font-bold text-[#0B2923]/80">WORKER NAME:</span>
                  <span className="font-bold">
                    {worker.name}
                    {worker.phone ? ` (${worker.phone})` : ''}
                  </span>
                </div>
                <div className="flex gap-2">
                  <span className="w-36 shrink-0 font-bold text-[#0B2923]/80">DAILY RATE / MONTH:</span>
                  <span className="font-bold">
                    ₹{Math.round(Number(worker.dailyWage || 500))}/Day • {monthDisplay}
                  </span>
                </div>
              </div>

              {/* 2-Column Register Table (16 rows) */}
              <div className="mt-2 border-[1.5px] border-[#153B32]">
                <div className="grid grid-cols-6 bg-[#153B32]/12 py-1 text-center text-[10px] font-bold">
                  <div>Date</div>
                  <div>Hajri</div>
                  <div className="border-r-[1.5px] border-[#153B32]">Adv.</div>
                  <div>Date</div>
                  <div>Hajri</div>
                  <div>Adv.</div>
                </div>

                {Array.from({ length: 16 }, (_, i) => {
                  const lDay = i + 1;
                  const rDay = i + 17;
                  const lAtt = attByDay[lDay]?.status || '';
                  const lAdv = advByDay[lDay];
                  const rValid = rDay <= daysInMonth;
                  const rIsTotal = rDay === 32;
                  const rLabel = rIsTotal ? 'TOT' : String(rDay);
                  const rAtt = rIsTotal
                    ? formatHajri(totals.totalHajri)
                    : rValid
                      ? attByDay[rDay]?.status || ''
                      : '—';
                  const rAdv = rIsTotal
                    ? String(Math.round(totals.totalAdvance))
                    : rValid && advByDay[rDay]
                      ? String(Math.round(advByDay[rDay]))
                      : '';

                  return (
                    <div
                      key={lDay}
                      className="grid grid-cols-6 border-t border-[#153B32]/70 py-1 text-center text-[10.5px]"
                    >
                      <div className="font-bold">{lDay}</div>
                      <div className={`font-bold ${lAtt === 'A' ? 'text-[#B91C1C]' : 'text-[#047857]'}`}>
                        {lAtt}
                      </div>
                      <div className="border-r-[1.5px] border-[#153B32] text-[10px]">
                        {lAdv ? Math.round(lAdv) : ''}
                      </div>
                      <div className="font-bold">{rLabel}</div>
                      <div className={`font-bold ${rAtt === 'A' ? 'text-[#B91C1C]' : 'text-[#047857]'}`}>
                        {rAtt}
                      </div>
                      <div className="text-[10px]">{rAdv}</div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Summary + Signature */}
              <div className="mt-2 grid grid-cols-12 gap-1.5">
                <div className="col-span-7 space-y-1 border-[1.5px] border-[#153B32] p-2 text-[11px]">
                  <div className="flex justify-between gap-2">
                    <span className="font-bold">TOTAL HAJRI:</span>
                    <span className="font-black">{formatHajri(totals.totalHajri)}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="font-bold">TOTAL WAGES:</span>
                    <span className="font-black">{formatRupees(totals.totalPay)}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="font-bold">ADVANCE:</span>
                    <span className="font-black">{formatRupees(totals.totalAdvance)}</span>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-[#153B32]/40 pt-1">
                    <span className="font-bold">{totals.balance >= 0 ? 'NET BALANCE:' : 'ADV. BAAKI:'}</span>
                    <span className={`font-black ${totals.balance >= 0 ? 'text-[#047857]' : 'text-[#B91C1C]'}`}>
                      {formatRupees(totals.balance)}
                    </span>
                  </div>
                </div>
                <div className="col-span-5 flex items-end justify-center border-[1.5px] border-[#153B32] p-2 text-center">
                  <span className="text-[8.5px] font-bold leading-tight">
                    RECEIVER&apos;S SIGNATURE OR THUMB IMPRESSION
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
