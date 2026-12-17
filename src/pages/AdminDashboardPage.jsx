import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import {
  deleteAdvanceRecord,
  deleteAttendanceRecord,
  deleteSiteRecord,
  getAdminFilters,
  getAdminPlans,
  getDashboard,
  getRecords,
  toggleContractorDelete,
  toggleContractorFreeze,
  toggleWorkerDelete,
  updateContractorPlan,
} from '../api/adminApi.js'
import AdMobSection from '../components/AdMobSection.jsx'
import AdminDataFilters from '../components/AdminDataFilters.jsx'
import AdminProfileSection from '../components/AdminProfileSection.jsx'
import ContractorHistoryModal from '../components/ContractorHistoryModal.jsx'
import MusterCardModal from '../components/MusterCardModal.jsx'
import NotificationsSection from '../components/NotificationsSection.jsx'
import PlansSection from '../components/PlansSection.jsx'
import PlayStoreSection from '../components/PlayStoreSection.jsx'
import SettingsSection from '../components/SettingsSection.jsx'
import SubscribersSection from '../components/SubscribersSection.jsx'
import { downloadContractorCsvReport } from '../utils/csvReport.js'

const navGroups = [
  { label: 'WORKSPACE', items: [{ id: 'dashboard', label: 'Dashboard', icon: 'grid' }] },
  {
    label: 'ACCOUNTS & WORKFORCE',
    items: [
      { id: 'contractors', label: 'Contractors', icon: 'building' },
      { id: 'workers', label: 'Workers', icon: 'users' },
      { id: 'notifications', label: 'Push Notification', icon: 'bell' },
    ],
  },
  {
    label: 'RECORDS & INSIGHTS',
    items: [
      { id: 'subscribers', label: 'Subscriber Count & Amount', icon: 'plan' },
      { id: 'advances', label: 'Advances & wages', icon: 'wallet' },
      // { id: 'admob', label: 'AdMob Earned Amount', icon: 'chart' },
    ],
  },
  {
    label: 'PLATFORM',
    items: [
      { id: 'profile', label: 'Admin profile', icon: 'profile' },
      { id: 'plans', label: 'Plans & subscriptions', icon: 'plan' },
      { id: 'settings', label: 'App settings', icon: 'settings' },
      { id: 'playstore', label: 'Play Store Data', icon: 'store' },
    ],
  },
]

const DEFAULT_PLANS = [
  { id: 'FREE', title: 'Free Plan' },
  { id: 'PREMIUM', title: 'Premium Plan' },
  { id: 'BUSINESS', title: 'Business Plan' },
  { id: 'BUSINESS_PRO', title: 'Business Pro Plan' },
]

const sections = {
  contractors: {
    title: 'Contractors',
    subtitle: 'Contractor accounts, sites, workers, wages, advances and subscription plans.',
    icon: 'building',
    columns: [
      ['name', 'CONTRACTOR'],
      ['identity', 'PHONE / EMAIL'],
      ['country', 'COUNTRY'],
      ['state', 'STATE'],
      ['district', 'DISTRICT'],
      ['userType', 'USER TYPE'],
      ['contractorStatus', 'STATUS'],
      ['sitesCount', 'SITES'],
      ['workersCount', 'WORKERS'],
      ['totalWages', 'WAGES'],
      ['totalAdvances', 'ADVANCES'],
      ['netPayable', 'NET PAYABLE'],
      ['planControl', 'PLAN & BILLING'],
      ['historyAction', 'HISTORY'],
      ['rowAction', 'ACCESS & REPORT'],
    ],
  },
  workers: {
    title: 'Workers',
    subtitle: 'Worker profiles, contractor, daily wages, site assignment, status and login access.',
    icon: 'users',
    columns: [
      ['name', 'WORKER'],
      ['contractorBusiness', 'BUSINESS'],
      ['contractorName', 'CONTRACTOR'],
      ['userType', 'USER TYPE'],
      ['phone', 'PHONE'],
      ['dailyWage', 'DAILY WAGE'],
      ['defaultSiteDisplay', 'DEFAULT SITE'],
      ['hasLoginAccess', 'LOGIN'],
      ['workerStatus', 'STATUS'],
      ['tenantLink', 'WORKSPACE'],
      ['rowAction', 'ACTION'],
    ],
  },
  sites: {
    title: 'Construction sites',
    subtitle: 'Sites registered in the workforce app and their assigned teams.',
    icon: 'pin',
    columns: [
      ['id', 'SITE ID'],
      ['name', 'SITE'],
      ['location', 'LOCATION'],
      ['contractorBusiness', 'BUSINESS'],
      ['contractorName', 'CONTRACTOR'],
      ['workersCount', 'WORKERS'],
      ['attendanceWorkersCount', 'WORKERS WITH HAJRI'],
      ['tenantLink', 'WORKSPACE'],
      ['rowAction', 'ACTION'],
    ],
  },
  attendance: {
    title: 'Attendance history',
    subtitle: 'Daily attendance records, status, units and overtime.',
    icon: 'calendar',
    columns: [
      ['date', 'DATE'],
      ['workerName', 'WORKER'],
      ['contractorBusiness', 'BUSINESS'],
      ['contractorName', 'CONTRACTOR'],
      ['siteDisplay', 'SITE'],
      ['status', 'STATUS'],
      ['units', 'UNITS'],
      ['tenantLink', 'WORKSPACE'],
      ['rowAction', 'ACTION'],
    ],
  },
  advances: {
    title: 'Advances & wages',
    subtitle: 'Worker advances, payment modes and wage ledger entries.',
    icon: 'wallet',
    columns: [
      ['date', 'DATE'],
      ['workerName', 'WORKER'],
      ['contractorBusiness', 'BUSINESS'],
      ['amount', 'AMOUNT'],
      ['paymentMode', 'PAYMENT MODE'],
      ['tenantLink', 'WORKSPACE'],
      ['rowAction', 'ACTION'],
    ],
  },
  settings: {
    title: 'App settings',
    subtitle: 'Live database collections, admin accounts and contractor sync status.',
    icon: 'settings',
    columns: [],
  },
  notifications: {
    title: 'Push Notification',
    subtitle: 'Send live announcements and alerts directly to MeriHajri app users.',
    icon: 'bell',
    columns: [],
  },
  subscribers: {
    title: 'Subscriber Count & Amount',
    subtitle: 'Live paid & free subscriber breakdown and subscription revenue.',
    icon: 'plan',
    columns: [],
  },
  admob: {
    title: 'AdMob Earned Amount',
    subtitle: 'Track AdMob revenue, impressions, clicks, and Worker Portal ad earnings.',
    icon: 'chart',
    columns: [],
  },
  playstore: {
    title: 'Play Store Data',
    subtitle: 'Live Google Play Store rating, rating count, and app downloads.',
    icon: 'store',
    columns: [],
  },
  profile: {
    title: 'Admin profile',
    subtitle: 'Manage your administrator details and account password.',
    icon: 'profile',
    columns: [],
  },
}

function Icon({ name, className = 'size-5' }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    building: <><path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16M2 21h20" /><path d="M9 7h2m2 0h2M9 11h2m2 0h2M10 21v-5h4v5" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
    profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M8 14h2m4 0h2m-8 4h2" /></>,
    wallet: <><rect x="3" y="5" width="18" height="15" rx="2" /><path d="M3 8h18M16 14h2M6 5V3h12v2" /></>,
    report: <><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M9 13h6m-6 4h6" /></>,
    plan: <><path d="m12 3 2.5 5.2L20 9l-4 4 .9 5.8-4.9-2.6-4.9 2.6L8 13 4 9l5.5-.8L12 3Z" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19 13.5a7 7 0 0 0 0-3l2-1.5-2-3.4-2.3.8a7 7 0 0 0-2.6-1.5L13.7 2h-3.4l-.4 2.9a7 7 0 0 0-2.6 1.5L5 5.6 3 9l2 1.5a7 7 0 0 0 0 3L3 15l2 3.4 2.3-.8a7 7 0 0 0 2.6 1.5l.4 2.9h3.4l.4-2.9a7 7 0 0 0 2.6-1.5l2.3.8 2-3.4-2-1.5Z" /></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6" /></>,
    signout: <><path d="M10 17l5-5-5-5m5 5H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></>,
    refresh: <><path d="M21 12a9 9 0 1 1-2.64-6.36" /><path d="M21 3v6h-6" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-3 3" /></>,
    store: <><path d="m4 4 16 8-16 8V4Z" /></>,
  }
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function BrandMark() {
  return <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-lg font-semibold text-white shadow-md shadow-orange-500/20">H</span>
}

function NavButton({ item, active, onClick, compact = false }) {
  return (
    <button
      onClick={onClick}
      type="button"
      className={`group flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium transition ${
        active ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200'
      } ${compact ? 'w-auto shrink-0' : 'w-full'}`}
    >
      <Icon name={item.icon} className={`size-4 shrink-0 ${active ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`} />
      <span className="whitespace-nowrap">{item.label}</span>
    </button>
  )
}

function StatCard({ label, value, note, icon, tint }) {
  const tints = {
    blue: 'bg-blue-50 text-blue-600 ring-blue-100',
    orange: 'bg-orange-50 text-orange-600 ring-orange-100',
    green: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    violet: 'bg-violet-50 text-violet-600 ring-violet-100',
  }
  return (
    <article className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold leading-none tracking-tight text-slate-900">{value}</p>
        </div>
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl ring-1 ${tints[tint]}`}>
          <Icon name={icon} className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-[11px] text-slate-400">{note}</p>
    </article>
  )
}

function formatInr(value) {
  const num = Math.round(Number(value) || 0)
  const abs = Math.abs(num).toLocaleString('en-IN')
  return num < 0 ? `-₹${abs}` : `₹${abs}`
}

function displayValue(field, row) {
  if (field === 'identity') return row.phone || row.email || '-'
  if (field === 'dailyWage' || field === 'amount') return formatInr(row[field])
  if (field === 'hasLoginAccess') return row.hasLoginAccess ? 'Enabled' : 'Off'
  if (field === 'sitesCount') return row.stats?.sitesCount ?? 0
  if (field === 'workersCount') return row.stats
    ? `${row.stats.activeWorkersCount ?? 0} / ${row.stats.totalWorkersCount ?? 0}`
    : (row.workersCount ?? '—')
  if (field === 'attendanceWorkersCount') return row[field] ?? '—'
  if (field === 'defaultSiteDisplay') return row.defaultSiteName ? `${row.defaultSiteName} (#${row.defaultSiteId})` : (row.defaultSiteId == null ? 'Unassigned' : `Site #${row.defaultSiteId}`)
  if (field === 'siteDisplay') return row.siteName ? `${row.siteName} (#${row.siteId})` : `Site #${row.siteId}`
  if (field === 'totalWages') return formatInr(row.stats?.totalWages)
  if (field === 'totalAdvances') return formatInr(row.stats?.totalAdvances)
  if (field === 'netPayable') return formatInr(row.stats?.netPayable)
  const value = row[field]
  return value === undefined || value === null || value === '' ? '-' : String(value)
}

function recordActionKey(page, row) {
  return `${page}-${row.recordKey || [row.tenantId || '', row.id ?? '', row.workerId ?? '', row.siteId ?? '', row.date || ''].join(':')}`
}

const VALID_PAGES = [...navGroups.flatMap((group) => group.items.map((item) => item.id)), 'settings']

function computePlanExpiry(plan, billing) {
  if (plan === 'FREE') return 0
  return Date.now() + (billing === 'ANNUAL' ? 365 : 30) * 24 * 60 * 60 * 1000
}

function RecordsTable({ activePage, section, records, loading, error, page, pages, onPageChange, token, onRefresh, onOpenContractor, onOpenMusterCard, planOptions }) {
  const [drafts, setDrafts] = useState({})
  const [saving, setSaving] = useState('')
  const [downloadingCsv, setDownloadingCsv] = useState('')
  const [notice, setNotice] = useState('')
  const fields = section.columns

  async function handleDownloadCsv(tenantId, contractorName, rowKey) {
    setDownloadingCsv(rowKey)
    setNotice('')
    try {
      await downloadContractorCsvReport({ token, tenantId, contractorName })
      setNotice(`Downloaded CSV report for ${contractorName || tenantId || 'all contractors'}.`)
    } catch (err) {
      setNotice(err.message || 'Failed to download CSV report.')
    } finally {
      setDownloadingCsv('')
    }
  }

  async function savePlan(row) {
    const key = String(row.tenantId || '')
    if (!key) { setNotice('This contractor record has no tenant ID.'); return }
    const draft = drafts[key] || { plan: String(row.subscriptionPlan || 'FREE').toUpperCase(), billing: String(row.subscriptionBilling || 'MONTHLY').toUpperCase() }
    const expiry = computePlanExpiry(draft.plan, draft.billing)
    setSaving(key)
    setNotice('')
    try {
      await updateContractorPlan(key, draft.plan, draft.billing, expiry, token)
      setNotice(`Plan updated for ${row.name || key}.`)
      onRefresh()
    } catch (saveError) {
      setNotice(saveError.message)
    } finally {
      setSaving('')
    }
  }

  async function handleContractorFreeze(row) {
    const tid = String(row.tenantId || '')
    if (!tid) return
    const actionKey = `freeze-${recordActionKey(activePage, row)}`
    const nextFrozen = !(row.isFrozen || row.accountStatus === 'FROZEN')
    if (!window.confirm(`${nextFrozen ? 'Freeze' : 'Unfreeze'} contractor "${row.businessName || row.name || tid}"? Their records and history will remain preserved.`)) return
    setSaving(actionKey)
    setNotice('')
    try {
      await toggleContractorFreeze(tid, token)
      setNotice(`${nextFrozen ? 'Froze' : 'Unfroze'} contractor "${row.businessName || row.name || tid}" (history preserved).`)
      onRefresh()
    } catch (actionError) {
      setNotice(actionError.message)
    } finally {
      setSaving('')
    }
  }

  async function handleRowAction(row) {
    const tid = String(row.tenantId || '')
    if (!tid) return
    const actionKey = recordActionKey(activePage, row)
    setSaving(actionKey)
    setNotice('')
    try {
      if (activePage === 'contractors') {
        const nextDeleted = !(row.isDeleted || row.accountStatus === 'DELETED')
        if (!window.confirm(`${nextDeleted ? 'Delete' : 'Restore'} contractor "${row.businessName || row.name || tid}"? All attendance, advances & history records will be kept intact.`)) {
          setSaving('')
          return
        }
        await toggleContractorDelete(tid, token)
        setNotice(`${nextDeleted ? 'Deleted' : 'Restored'} contractor "${row.businessName || row.name || tid}" (records & history preserved).`)
      } else if (activePage === 'workers') {
        await toggleWorkerDelete(tid, row.id, token)
        setNotice(`Updated status for ${row.name}.`)
      } else if (activePage === 'sites') {
        if (!window.confirm(`Delete site "${row.name}"?`)) { setSaving(''); return }
        await deleteSiteRecord(tid, row.id, token)
        setNotice(`Deleted site "${row.name}".`)
      } else if (activePage === 'attendance') {
        if (!window.confirm(`Delete attendance for ${row.workerName || row.workerId} on ${row.date}?`)) { setSaving(''); return }
        await deleteAttendanceRecord(tid, row.workerId, row.date, token)
        setNotice(`Deleted attendance record (${row.date}).`)
      } else if (activePage === 'advances') {
        if (!window.confirm(`Delete advance of ${formatInr(row.amount)}?`)) { setSaving(''); return }
        await deleteAdvanceRecord(tid, row.id, token)
        setNotice('Deleted advance record.')
      }
      onRefresh()
    } catch (actionError) {
      setNotice(actionError.message)
    } finally {
      setSaving('')
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02]">
      {notice && <p role="status" className="border-b border-blue-100 bg-blue-50 px-5 py-2.5 text-xs text-blue-800">{notice}</p>}
      {error && <p role="alert" className="border-b border-red-100 bg-red-50 px-5 py-2.5 text-xs text-red-700">{error}</p>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left">
          <thead>
            <tr className="bg-slate-50/80">
              {fields.map(([, label]) => (
                <th key={label} className="px-4 py-3 text-[10px] font-medium tracking-widest text-slate-400">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.map((row, index) => {
              const isDeleted = row.isDeleted === true || row.isDeleted === 1 || row.isDeleted === '1' || row.accountStatus === 'DELETED'
              const isFrozen = !isDeleted && (row.isFrozen === true || row.isFrozen === 1 || row.isFrozen === '1' || row.accountStatus === 'FROZEN')
              const actionKey = recordActionKey(activePage, row)
              const rowBgClass = activePage === 'contractors'
                ? (isDeleted
                    ? 'bg-red-50/75 hover:bg-red-100/70'
                    : isFrozen
                      ? 'bg-amber-50/85 hover:bg-amber-100/75'
                      : 'hover:bg-slate-50/70')
                : 'hover:bg-slate-50/70'
              return (
                <tr key={row.recordKey || [activePage, row.tenantId || '', row.id ?? '', row.workerId ?? '', row.siteId ?? '', row.date || '', index].join(':')} className={`align-middle transition-colors ${rowBgClass}`}>
                  {fields.map(([field, label]) => (
                    <td key={label} className="px-4 py-3.5 text-xs text-slate-600">
                      {field === 'planControl' ? (
                        <div className="flex items-center gap-1.5">
                          <select
                            aria-label={`Plan for ${row.name}`}
                            className="max-w-28 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px]"
                            value={(drafts[String(row.tenantId)] || {}).plan || String(row.subscriptionPlan || 'FREE').toUpperCase()}
                            onChange={(event) => setDrafts((previous) => ({ ...previous, [String(row.tenantId)]: { ...(previous[String(row.tenantId)] || { billing: String(row.subscriptionBilling || 'MONTHLY').toUpperCase() }), plan: event.target.value } }))}
                          >
                            {planOptions.map((plan) => <option key={plan.id} value={plan.id}>{plan.title || plan.name || plan.id}</option>)}
                          </select>
                          <select
                            aria-label={`Billing cycle for ${row.name}`}
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px]"
                            value={(drafts[String(row.tenantId)] || {}).billing || String(row.subscriptionBilling || 'MONTHLY').toUpperCase()}
                            onChange={(event) => setDrafts((previous) => ({ ...previous, [String(row.tenantId)]: { ...(previous[String(row.tenantId)] || { plan: String(row.subscriptionPlan || 'FREE').toUpperCase() }), billing: event.target.value } }))}
                          >
                            <option value="MONTHLY">Monthly</option>
                            <option value="ANNUAL">Annual</option>
                          </select>
                          <button
                            disabled={saving === String(row.tenantId)}
                            onClick={() => savePlan(row)}
                            type="button"
                            className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-[11px] font-semibold text-white disabled:opacity-50"
                          >
                            {saving === String(row.tenantId) ? '...' : 'Save'}
                          </button>
                        </div>
                      ) : field === 'historyAction' ? (
                        <button
                          type="button"
                          onClick={() => onOpenContractor(row.tenantId)}
                          className="shrink-0 whitespace-nowrap rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                        >
                          View History
                        </button>
                      ) : field === 'tenantLink' ? (
                        <button
                          type="button"
                          onClick={() => onOpenContractor(row.tenantId)}
                          className="font-mono text-[11px] text-blue-700 underline hover:text-blue-900"
                        >
                          {row.tenantId || '-'}
                        </button>
                      ) : field === 'contractorStatus' ? (
                        (() => {
                          const isDel = Boolean(row.isDeleted || row.accountStatus === 'DELETED')
                          const isFrz = Boolean(row.isFrozen || row.accountStatus === 'FROZEN')
                          return (
                            <span
                              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                                isDel
                                  ? 'border-red-300 bg-red-100 text-red-800'
                                  : isFrz
                                    ? 'border-amber-300 bg-amber-100 text-amber-800'
                                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              <span
                                className={`size-1.5 rounded-full ${
                                  isDel ? 'bg-red-600' : isFrz ? 'bg-amber-500' : 'bg-emerald-500'
                                }`}
                              />
                              {isDel ? 'Deleted' : isFrz ? 'Frozen' : 'Active'}
                            </span>
                          )
                        })()
                      ) : field === 'country' || field === 'state' || field === 'district' ? (
                        <span className="whitespace-nowrap text-xs font-medium text-slate-700">{row[field] || '—'}</span>
                      ) : field === 'userType' ? (
                        row.userType ? (
                          <span className="inline-flex whitespace-nowrap rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                            {row.userType}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )
                      ) : field === 'workerStatus' ? (
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${isDeleted ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                          {isDeleted ? 'Deleted' : 'Active'}
                        </span>
                      ) : field === 'rowAction' ? (
                        <div className="flex flex-nowrap items-center gap-1.5 whitespace-nowrap">
                          {activePage === 'contractors' && (
                            <>
                              {(() => {
                                const isDel = Boolean(row.isDeleted || row.accountStatus === 'DELETED')
                                const isFrz = Boolean(row.isFrozen || row.accountStatus === 'FROZEN')
                                const freezeKey = `freeze-${actionKey}`
                                return (
                                  <>
                                    {!isDel && (
                                      <button
                                        type="button"
                                        disabled={saving === freezeKey}
                                        onClick={() => handleContractorFreeze(row)}
                                        className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold disabled:opacity-50 ${
                                          isFrz
                                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                            : 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100'
                                        }`}
                                      >
                                        {saving === freezeKey ? '...' : isFrz ? 'Unfreeze' : 'Freeze'}
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      disabled={saving === actionKey}
                                      onClick={() => handleRowAction(row)}
                                      className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold disabled:opacity-50 ${
                                        isDel
                                          ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                                          : 'border-red-200 text-red-600 hover:bg-red-50'
                                      }`}
                                    >
                                      {saving === actionKey ? '...' : isDel ? 'Restore' : 'Delete'}
                                    </button>
                                  </>
                                )
                              })()}
                              <button
                                type="button"
                                disabled={downloadingCsv === actionKey}
                                onClick={() => handleDownloadCsv(row.tenantId, row.businessName || row.name, actionKey)}
                                className="shrink-0 whitespace-nowrap rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                              >
                                {downloadingCsv === actionKey ? 'Exporting...' : 'Download CSV'}
                              </button>
                            </>
                          )}
                          {activePage === 'workers' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onOpenMusterCard?.(row.tenantId, row.id)}
                                className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                              >
                                Muster Card
                              </button>
                              <button
                                type="button"
                                disabled={downloadingCsv === actionKey}
                                onClick={() => handleDownloadCsv(row.tenantId, row.contractorBusiness || row.tenantId, actionKey)}
                                className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                              >
                                {downloadingCsv === actionKey ? 'Exporting...' : 'Report CSV'}
                              </button>
                            </>
                          )}
                          {activePage !== 'contractors' && (
                            <button
                              type="button"
                              disabled={saving === actionKey}
                              onClick={() => handleRowAction(row)}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold disabled:opacity-50 ${
                                activePage === 'workers'
                                  ? 'border-slate-200 text-slate-700 hover:bg-slate-100'
                                  : 'border-red-200 text-red-600 hover:bg-red-50'
                              }`}
                            >
                              {activePage === 'workers' ? (isDeleted ? 'Restore' : 'Remove') : 'Delete'}
                            </button>
                          )}
                        </div>
                      ) : field === 'location' ? (
                        <div className="min-w-[140px]">
                          <p className="text-xs font-medium text-slate-700">
                            {[row.district, row.state, row.country].filter(Boolean).join(', ') || '—'}
                          </p>
                          {row.userType && (
                            <span className="mt-0.5 inline-block rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                              {row.userType}
                            </span>
                          )}
                        </div>
                      ) : field === 'name' && activePage === 'contractors' ? (
                        <div>
                          <p className="font-medium text-slate-700">{row.businessName || row.name || '-'}</p>
                          <p className="text-[11px] text-slate-400">{row.name || '-'}</p>
                        </div>
                      ) : (
                        <span className={
                          field === 'name' ? 'font-medium text-slate-700'
                            : field === 'totalWages' ? 'font-medium text-emerald-600'
                            : field === 'totalAdvances' || field === 'amount' ? 'font-medium text-orange-500'
                            : field === 'netPayable' ? `font-semibold ${(row.stats?.netPayable ?? 0) >= 0 ? 'text-blue-600' : 'text-red-500'}`
                            : ''
                        }>
                          {displayValue(field, row)}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              )
            })}
            {!loading && records.length === 0 && (
              <tr>
                <td colSpan={fields.length} className="px-6 py-16 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-400"><Icon name={section.icon} /></span>
                  <p className="mt-3 text-sm font-medium text-slate-600">No records found</p>
                  <p className="mt-1 text-xs text-slate-400">There are no matching records for this section.</p>
                </td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan={fields.length} className="px-6 py-14 text-center text-xs text-slate-400">Loading records...</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
        <span className="text-[11px] text-slate-400">Page {page} of {Math.max(pages, 1)}</span>
        <div className="flex gap-2">
          <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-medium text-slate-600 disabled:opacity-40">Previous</button>
          <button type="button" disabled={page >= pages} onClick={() => onPageChange(page + 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-medium text-slate-600 disabled:opacity-40">Next</button>
        </div>
      </div>
    </section>
  )
}

export default function AdminDashboardPage({ session, onSignOut, onSessionUpdate }) {
  const { section = 'dashboard' } = useParams()
  const navigate = useNavigate()
  const activePage = VALID_PAGES.includes(section) ? section : 'dashboard'
  const [overview, setOverview] = useState(null)
  const [filterOptions, setFilterOptions] = useState({ contractors: [], sites: [] })
  const [filterOptionsLoading, setFilterOptionsLoading] = useState(true)
  const [filterOptionsError, setFilterOptionsError] = useState('')
  const [planOptions, setPlanOptions] = useState(DEFAULT_PLANS)
  const [records, setRecords] = useState([])
  const [recordTotal, setRecordTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [tenantFilter, setTenantFilter] = useState('')
  const [siteFilter, setSiteFilter] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [contractorStatusFilter, setContractorStatusFilter] = useState('')
  const [contractorPlanFilter, setContractorPlanFilter] = useState('')
  const [includeDeleted, setIncludeDeleted] = useState(false)
  const [selectedTenantId, setSelectedTenantId] = useState('')
  const [musterTarget, setMusterTarget] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const setActivePage = (pageId) => {
    setPage(1)
    setSearch('')
    setDebouncedSearch('')
    setFromDate('')
    setToDate('')
    setIncludeDeleted(false)
    navigate('/admin/' + pageId)
  }
  const user = session.admin
  const token = session.token
  const activeSection = sections[activePage]
  const menuItems = useMemo(() => navGroups.flatMap((group) => group.items), [])
  const selectedSite = filterOptions.sites.find((site) => (
    JSON.stringify([String(site.tenantId), String(site.id)]) === siteFilter
  ))
  const selectedSiteId = selectedSite ? String(selectedSite.id) : ''
  const selectedSiteTenantId = selectedSite ? String(selectedSite.tenantId) : ''
  const today = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())
  const handleTenantFilterChange = (nextTenantId) => {
    setTenantFilter(nextTenantId)
    setPage(1)
    if (selectedSite && nextTenantId && String(selectedSite.tenantId) !== nextTenantId) {
      setSiteFilter('')
    }
  }
  const handleSiteFilterChange = (nextSiteFilter) => {
    setSiteFilter(nextSiteFilter)
    setPage(1)
  }

  useEffect(() => {
    if (!VALID_PAGES.includes(section)) navigate('/admin/dashboard', { replace: true })
  }, [section, navigate])

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    getAdminFilters(token, controller.signal, { refresh: refreshKey > 0 })
      .then((result) => {
        if (active) {
          setFilterOptions({ contractors: result.contractors || [], sites: result.sites || [] })
          setFilterOptionsError('')
        }
      })
      .catch((loadError) => {
        if (active && loadError.name !== 'AbortError') setFilterOptionsError(loadError.message)
      })
      .finally(() => {
        if (active && !controller.signal.aborted) setFilterOptionsLoading(false)
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [token, refreshKey])

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    getAdminPlans(token, controller.signal, { refresh: refreshKey > 0 })
      .then((res) => { if (active && res?.items?.length) setPlanOptions(res.items) })
      .catch(() => {})
    return () => {
      active = false
      controller.abort()
    }
  }, [token, refreshKey])

  useEffect(() => {
    if (activePage !== 'dashboard') return undefined
    const controller = new AbortController()
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      setLoading(true)
      setError('')
      getDashboard(token, controller.signal, {
        refresh: refreshKey > 0,
        tenantId: tenantFilter,
        siteId: selectedSiteId,
        siteTenantId: selectedSiteTenantId,
      })
        .then((res) => { if (active) setOverview(res) })
        .catch((loadError) => { if (active && loadError.name !== 'AbortError') setError(loadError.message) })
        .finally(() => { if (active && !controller.signal.aborted) setLoading(false) })
    })
    return () => {
      active = false
      controller.abort()
    }
  }, [activePage, token, refreshKey, tenantFilter, selectedSiteId, selectedSiteTenantId])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    if (!activeSection?.columns.length) return undefined
    const controller = new AbortController()
    let active = true
    Promise.resolve().then(() => {
      if (!active) return
      setLoading(true)
      setError('')
      getRecords(activePage, token, {
        page,
        limit: 25,
        q: debouncedSearch,
        tenantId: tenantFilter,
        siteId: selectedSiteId,
        siteTenantId: selectedSiteTenantId,
        from: fromDate,
        to: toDate,
        status: activePage === 'contractors' ? contractorStatusFilter : '',
        plan: activePage === 'contractors' ? contractorPlanFilter : '',
        includeDeleted,
        refresh: refreshKey > 0,
        signal: controller.signal,
      })
        .then((result) => {
          if (!active) return
          setRecords(result.items || [])
          setRecordTotal(result.total || 0)
        })
        .catch((loadError) => { if (active && loadError.name !== 'AbortError') setError(loadError.message) })
        .finally(() => { if (active && !controller.signal.aborted) setLoading(false) })
    })
    return () => {
      active = false
      controller.abort()
    }
  }, [activePage, activeSection, page, debouncedSearch, tenantFilter, selectedSiteId, selectedSiteTenantId, fromDate, toDate, contractorStatusFilter, contractorPlanFilter, includeDeleted, token, refreshKey])

  const adminName = user?.displayName || user?.email || 'System Admin'
  const pages = Math.max(1, Math.ceil(recordTotal / 25))

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900 lg:h-dvh lg:overflow-hidden">
      <div className="flex min-h-screen lg:h-full lg:min-h-0">
        <aside className="hidden w-[240px] shrink-0 flex-col bg-[#0f172a] px-3 py-5 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:overflow-hidden">
          <div className="flex shrink-0 items-center gap-2.5 px-2 pb-6">
            <BrandMark />
            <div>
              <p className="text-xs font-semibold tracking-widest text-white">MERI HAJRI</p>
              <p className="mt-0.5 text-[10px] text-slate-500">ADMIN CONSOLE</p>
            </div>
          </div>
          <nav className="min-h-0 flex-1 space-y-5 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {navGroups.map((group) => (
              <div key={group.label}>
                <p className="mb-1.5 px-3 text-[9px] font-semibold tracking-widest text-slate-600">{group.label}</p>
                <div className="space-y-0.5">
                  {group.items.map((item) => (
                    <NavButton key={item.id} item={item} active={activePage === item.id} onClick={() => setActivePage(item.id)} />
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <button type="button" onClick={onSignOut} className="mt-3 flex shrink-0 items-center gap-2.5 rounded-lg border border-red-900/40 bg-red-950/30 px-3 py-2 text-left text-xs font-medium text-red-400 transition hover:bg-red-950/50">
            <Icon name="signout" className="size-4" />Sign out
          </button>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col lg:h-dvh lg:min-h-0 lg:overflow-hidden">
          <header className="sticky top-0 z-20 border-b border-slate-200/60 bg-white/95 backdrop-blur-xl">
            <div className="flex h-16 items-center justify-between gap-4 px-5 sm:px-7 xl:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#0f172a] text-base font-semibold text-orange-400 lg:hidden">H</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">{activePage === 'dashboard' ? 'Dashboard' : activeSection?.title || 'Plans & subscriptions'}</p>
                  <p className="hidden text-[11px] text-slate-400 sm:block">Meri Hajri <span className="mx-1 text-slate-300">/</span> Admin console</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="hidden text-right sm:block">
                  <p className="text-xs font-medium text-slate-700">{adminName}</p>
                  <p className="mt-0.5 text-[10px] text-slate-400">Administrator</p>
                </div>
                <span className="grid size-8 place-items-center rounded-lg bg-blue-50 text-xs font-semibold text-blue-600">{adminName.slice(0, 1).toUpperCase()}</span>
                <button type="button" onClick={onSignOut} aria-label="Sign out" className="grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 lg:hidden">
                  <Icon name="signout" className="size-4" />
                </button>
              </div>
            </div>
            <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 lg:hidden">
              {menuItems.map((item) => <NavButton key={item.id} item={item} active={activePage === item.id} onClick={() => setActivePage(item.id)} compact />)}
            </nav>
          </header>

          <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 sm:px-7 sm:py-8 xl:px-10 lg:min-h-0 lg:overflow-y-auto">
            {activePage === 'dashboard' ? (
              <div className="space-y-5">
                <section className="relative overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#0f172a_0%,#1e293b_100%)] px-6 py-6 text-white sm:px-7">
                  <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-blue-500/10 blur-3xl" />
                  <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                    <div className="max-w-xl">
                      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-medium tracking-widest text-slate-300">
                        <span className="size-1.5 rounded-full bg-emerald-400" />CENTRAL ADMIN OVERVIEW
                      </div>
                      <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Good day, {adminName.split('@')[0]}</h1>
                      <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-slate-400">One place to oversee every contractor, worker, worksite, attendance record, wage ledger and plan.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-slate-300"><Icon name="calendar" className="size-3.5 text-blue-300" />{today}</span>
                      <button type="button" onClick={() => setRefreshKey((value) => value + 1)} className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-[11px] font-medium text-slate-800 transition hover:bg-blue-50"><Icon name="refresh" className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />Refresh</button>
                      <span className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-[11px] ${error ? 'border-red-300/20 bg-red-400/10 text-red-300' : overview ? 'border-emerald-300/20 bg-emerald-400/10 text-emerald-300' : 'border-blue-300/20 bg-blue-400/10 text-blue-200'}`}>
                        <span className={`size-1.5 rounded-full ${error ? 'bg-red-400' : overview ? 'bg-emerald-400' : 'bg-blue-300'}`} />
                        {error ? 'API offline' : overview ? 'Live data' : loading ? 'Loading' : 'Connecting'}
                      </span>
                    </div>
                  </div>
                </section>

                {error && <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700"><span>{error}</span><button type="button" onClick={() => setRefreshKey((value) => value + 1)} className="font-bold underline">Retry</button></div>}

                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                  <AdminDataFilters
                    contractors={filterOptions.contractors}
                    sites={filterOptions.sites}
                    tenantId={tenantFilter}
                    siteFilter={siteFilter}
                    optionsLoading={filterOptionsLoading}
                    optionsError={filterOptionsError}
                    onTenantChange={handleTenantFilterChange}
                    onSiteChange={handleSiteFilterChange}
                  />
                </div>

                <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <StatCard label="Contractors" value={overview ? overview.counts.contractors.toLocaleString('en-IN') : '-'} note="Business accounts" icon="building" tint="blue" />
                  <StatCard label="Active workers" value={overview ? overview.counts.workers.toLocaleString('en-IN') : '-'} note={overview ? `${overview.counts.historicalWorkers} historical workers` : 'Active workforce'} icon="users" tint="orange" />
                  <StatCard label="Construction sites" value={overview ? overview.counts.sites.toLocaleString('en-IN') : '-'} note="Registered work locations" icon="pin" tint="green" />
                  <StatCard label="Attendance today" value={overview ? overview.counts.attendanceToday.toLocaleString('en-IN') : '-'} note={overview?.today || 'Daily hajri records'} icon="calendar" tint="violet" />
                </section>

                <section className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(290px,0.85fr)]">
                  <article className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                      <div>
                        <h2 className="text-sm font-semibold text-slate-800">Latest attendance</h2>
                        <p className="mt-0.5 text-[11px] text-slate-400">Recent records across contractor workspaces</p>
                      </div>
                      <button onClick={() => setActivePage('attendance')} type="button" className="rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-blue-700 transition hover:bg-blue-50">
                        View history <Icon name="arrow" className="ml-1 inline size-3.5" />
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[660px] text-left">
                        <thead>
                          <tr className="bg-slate-50/70">
                            {['WORKER', 'SITE', 'WORKSPACE', 'DATE', 'STATUS'].map((heading) => (
                              <th key={heading} className="px-5 py-2.5 text-[9px] font-medium tracking-widest text-slate-400">{heading}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {overview?.recentAttendance?.map((row, index) => (
                            <tr key={`${row.tenantId}-${row.id || index}`} className="hover:bg-slate-50/60">
                              <td className="px-5 py-3 text-xs font-medium text-slate-700">{row.workerName || `Worker #${row.workerId}`}</td>
                              <td className="px-5 py-3 text-xs text-slate-600">{row.siteName || `Site #${row.siteId}`}</td>
                              <td className="max-w-40 truncate px-5 py-3 text-xs sm:px-6">
                                <button type="button" onClick={() => setSelectedTenantId(row.tenantId)} className="text-blue-700 underline hover:text-blue-900">
                                  {row.contractorBusiness || row.contractorName || row.tenantId}
                                </button>
                              </td>
                              <td className="whitespace-nowrap px-5 py-3 text-xs text-slate-400">{row.date}</td>
                              <td className="px-5 py-3"><span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-600">{row.status || 'P'} - {row.units ?? 1}</span></td>
                            </tr>
                          ))}
                          {!overview?.recentAttendance?.length && (
                            <tr><td colSpan="5" className="px-6 py-12 text-center text-xs text-slate-400">{loading ? 'Loading attendance...' : 'No attendance records found.'}</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </article>

                  <article className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <h2 className="text-sm font-semibold text-slate-800">Subscription plans</h2>
                        <p className="mt-0.5 text-[11px] text-slate-400">Contractor accounts by plan</p>
                      </div>
                      <span className="grid size-9 place-items-center rounded-xl bg-violet-50 text-violet-700"><Icon name="plan" className="size-[18px]" /></span>
                    </div>
                    <div className="mt-5 space-y-4">
                      {planOptions.map((plan) => {
                        const count = overview?.plans?.find((item) => String(item.plan).toUpperCase() === plan.id)?.count || 0
                        const total = overview?.counts.contractors || 0
                        const width = total ? Math.round((count / total) * 100) : 0
                        const barColor = { FREE: 'bg-slate-400', PREMIUM: 'bg-blue-500', BUSINESS: 'bg-orange-500', BUSINESS_PRO: 'bg-violet-500' }[plan.id] || 'bg-blue-500'
                        return (
                          <div key={plan.id}>
                            <div className="mb-1.5 flex items-center justify-between gap-3">
                              <span className="text-xs font-medium text-slate-600">{plan.title || plan.id}</span>
                              <span className="text-[11px] text-slate-400">{count}</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                              <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${width}%` }} />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    <button onClick={() => setActivePage('plans')} type="button" className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-[11px] font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600">
                      View plan details <Icon name="arrow" className="size-3.5" />
                    </button>
                  </article>
                </section>

                <section className="grid gap-4 xl:grid-cols-2">
                  <article className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-semibold text-slate-800">Advance activity</h2>
                        <p className="mt-0.5 text-[11px] text-slate-400">Recent worker payments</p>
                      </div>
                      <span className="grid size-9 place-items-center rounded-xl bg-orange-50 text-orange-700"><Icon name="wallet" className="size-[18px]" /></span>
                    </div>
                    <div className="mt-3 divide-y divide-slate-100">
                      {overview?.recentAdvances?.slice(0, 4).map((row, index) => (
                        <div key={`${row.tenantId}-${row.id || index}`} className="flex items-center justify-between gap-3 py-3">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-slate-700">{row.workerName || `Worker #${row.workerId}`}</p>
                            <p className="mt-1 truncate text-[10px] text-slate-400">
                              <button type="button" onClick={() => setSelectedTenantId(row.tenantId)} className="text-blue-700 underline">
                                {row.contractorBusiness || row.contractorName || row.tenantId}
                              </button>
                              {' '}- {row.date}
                            </p>
                          </div>
                          <span className="shrink-0 text-xs font-semibold text-orange-500">{formatInr(row.amount)}</span>
                        </div>
                      ))}
                      {!overview?.recentAdvances?.length && <p className="py-8 text-center text-xs text-slate-400">{loading ? 'Loading advances...' : 'No advance records found.'}</p>}
                    </div>
                    <button onClick={() => setActivePage('advances')} type="button" className="mt-2 text-[11px] font-medium text-blue-600 hover:text-blue-800">
                      Open wage ledger <Icon name="arrow" className="ml-1 inline size-3.5" />
                    </button>
                  </article>

                  <article className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-semibold text-slate-800">Admin shortcuts</h2>
                        <p className="mt-0.5 text-[11px] text-slate-400">Open a section to manage app records</p>
                      </div>
                      <span className="grid size-9 place-items-center rounded-xl bg-blue-50 text-blue-700"><Icon name="grid" className="size-[18px]" /></span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {[{ id: 'contractors', label: 'Contractors', icon: 'building' }, { id: 'workers', label: 'Workers', icon: 'users' }, { id: 'subscribers', label: 'Subscribers', icon: 'plan' }, { id: 'notifications', label: 'Push Notification', icon: 'bell' }].map((item) => (
                        <button key={item.id} onClick={() => setActivePage(item.id)} type="button" className="flex items-center gap-2.5 rounded-xl border border-slate-100 px-3 py-3 text-left text-xs font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50">
                          <span className="grid size-8 place-items-center rounded-lg bg-slate-50 text-blue-700"><Icon name={item.icon} className="size-4" /></span>
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </article>
                </section>
              </div>
            ) : activePage === 'plans' ? (
              <PlansSection token={token} onPlansChanged={() => setRefreshKey((v) => v + 1)} />
            ) : (
              <div className="space-y-6">
                <header className="relative isolate overflow-hidden rounded-2xl border border-slate-200/60 bg-white px-6 py-5 shadow-sm sm:px-7">
                  <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[10px] font-medium tracking-widest text-blue-600">
                        <span className="size-1.5 rounded-full bg-blue-500" />APP MODULE
                      </span>
                      <h1 className="mt-2.5 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{activeSection.title}</h1>
                      <p className="mt-1 max-w-2xl text-sm text-slate-500">{activeSection.subtitle}</p>
                    </div>
                    {activeSection.columns.length > 0 && (
                      <div className="flex shrink-0 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                        <span className="text-xl font-semibold text-blue-600">{recordTotal.toLocaleString('en-IN')}</span>
                        <span className="text-xs text-slate-500">Total records</span>
                      </div>
                    )}
                  </div>
                </header>

                {activeSection.columns.length ? (
                  <>
                    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="flex min-h-10 w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-slate-400 transition focus-within:border-blue-400 focus-within:bg-white sm:w-64">
                          <Icon name="search" className="size-4" />
                          <input
                            className="w-full border-0 bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={`Search ${activeSection.title.toLowerCase()}`}
                          />
                        </label>
                        {activePage === 'contractors' && (
                          <>
                            <select
                              aria-label="Filter by account status"
                              value={contractorStatusFilter}
                              onChange={(e) => { setContractorStatusFilter(e.target.value); setPage(1) }}
                              className="min-h-10 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-slate-700 outline-none focus:border-blue-400 focus:bg-white"
                            >
                              <option value="">All Status</option>
                              <option value="ACTIVE">Active Only</option>
                              <option value="FROZEN">Frozen Only</option>
                              <option value="DELETED">Deleted Only</option>
                            </select>
                            <select
                              aria-label="Filter by subscription plan"
                              value={contractorPlanFilter}
                              onChange={(e) => { setContractorPlanFilter(e.target.value); setPage(1) }}
                              className="min-h-10 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs font-medium text-slate-700 outline-none focus:border-blue-400 focus:bg-white"
                            >
                              <option value="">All Plans</option>
                              {planOptions.map((p) => (
                                <option key={p.id} value={p.id}>{p.title || p.name || p.id}</option>
                              ))}
                            </select>
                          </>
                        )}
                        {activePage !== 'contractors' && (
                          <AdminDataFilters
                            contractors={filterOptions.contractors}
                            sites={filterOptions.sites}
                            tenantId={tenantFilter}
                            siteFilter={siteFilter}
                            optionsLoading={filterOptionsLoading}
                            optionsError={filterOptionsError}
                            onTenantChange={handleTenantFilterChange}
                            onSiteChange={handleSiteFilterChange}
                          />
                        )}
                        {(activePage === 'attendance' || activePage === 'advances') && (
                          <>
                            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                              From
                              <input
                                type="date"
                                value={fromDate}
                                onChange={(e) => { setFromDate(e.target.value); setPage(1) }}
                                className="min-h-10 rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 text-xs font-normal text-slate-800 outline-none focus:border-blue-400 focus:bg-white"
                              />
                            </label>
                            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                              To
                              <input
                                type="date"
                                value={toDate}
                                onChange={(e) => { setToDate(e.target.value); setPage(1) }}
                                className="min-h-10 rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 text-xs font-normal text-slate-800 outline-none focus:border-blue-400 focus:bg-white"
                              />
                            </label>
                          </>
                        )}
                        {activePage === 'workers' && (
                          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-600">
                            <input
                              type="checkbox"
                              checked={includeDeleted}
                              onChange={(e) => { setIncludeDeleted(e.target.checked); setPage(1) }}
                            />
                            Include deleted
                          </label>
                        )}
                        {(search || tenantFilter || siteFilter || fromDate || toDate || contractorStatusFilter || contractorPlanFilter || includeDeleted) && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearch('')
                              setDebouncedSearch('')
                              setTenantFilter('')
                              setSiteFilter('')
                              setFromDate('')
                              setToDate('')
                              setContractorStatusFilter('')
                              setContractorPlanFilter('')
                              setIncludeDeleted(false)
                              setPage(1)
                            }}
                            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {(activePage === 'contractors' || activePage === 'workers') && (
                          <button
                            type="button"
                            onClick={() => {
                              const selected = filterOptions.contractors.find((c) => c.tenantId === tenantFilter)
                              downloadContractorCsvReport({
                                token,
                                tenantId: activePage === 'workers' ? tenantFilter : '',
                                contractorName: selected?.businessName || selected?.name || '',
                              }).catch((err) => window.alert(err.message || 'CSV export failed'))
                            }}
                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                          >
                            Download {activePage === 'workers' && tenantFilter ? 'Contractor ' : ''}CSV
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setRefreshKey((v) => v + 1)}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          <Icon name="refresh" className={`size-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
                        </button>
                      </div>
                    </div>
                    <RecordsTable
                      key={activePage}
                      activePage={activePage}
                      section={activeSection}
                      records={records}
                      loading={loading}
                      error={error}
                      page={page}
                      pages={pages}
                      onPageChange={setPage}
                      token={token}
                      onRefresh={() => setRefreshKey((value) => value + 1)}
                      onOpenContractor={setSelectedTenantId}
                      onOpenMusterCard={(tid, wid) => setMusterTarget({ tenantId: tid, workerId: wid })}
                      planOptions={planOptions}
                    />
                  </>
                ) : activePage === 'profile' ? (
                  <AdminProfileSection session={session} onSessionUpdate={onSessionUpdate} />
                ) : activePage === 'notifications' ? (
                  <NotificationsSection token={token} />
                ) : activePage === 'subscribers' ? (
                  <SubscribersSection token={token} onOpenContractor={setSelectedTenantId} />
                ) : activePage === 'admob' ? (
                  <AdMobSection token={token} />
                ) : activePage === 'playstore' ? (
                  <PlayStoreSection token={token} />
                ) : (
                  <SettingsSection token={token} onOpenContractor={setSelectedTenantId} />
                )}
              </div>
            )}
          </main>

          <footer className="border-t border-slate-200/80 px-4 py-4 text-center text-[10px] text-slate-400 sm:px-7 sm:text-left xl:px-10">
            Meri Hajri Admin Console | Workforce, attendance, reports and subscription management
          </footer>
        </div>
      </div>

      {selectedTenantId && (
        <ContractorHistoryModal
          tenantId={selectedTenantId}
          token={token}
          planOptions={planOptions}
          onClose={() => setSelectedTenantId('')}
          onGlobalRefresh={() => setRefreshKey((v) => v + 1)}
        />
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
  )
}
