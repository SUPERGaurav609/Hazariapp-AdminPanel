function siteFilterValue(site) {
  return JSON.stringify([String(site.tenantId), String(site.id)])
}

export default function AdminDataFilters({
  contractors = [],
  sites = [],
  tenantId = '',
  siteFilter = '',
  optionsLoading = false,
  optionsError = '',
  onTenantChange,
  onSiteChange,
}) {
  const visibleSites = sites.filter((site) => !tenantId || String(site.tenantId) === tenantId)

  return (
    <>
      <label className="flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-slate-500 focus-within:border-blue-400 focus-within:bg-white">
        Contractor
        <select
          aria-label="Filter by contractor"
          value={tenantId}
          onChange={(event) => onTenantChange(event.target.value)}
          disabled={optionsLoading}
          className="min-w-36 border-0 bg-transparent text-xs text-slate-800 outline-none disabled:opacity-60"
        >
          <option value="">All contractors</option>
          {contractors.map((contractor) => (
            <option key={contractor.tenantId} value={contractor.tenantId}>
              {contractor.businessName || contractor.name || contractor.tenantId}
              {contractor.businessName && contractor.name && contractor.businessName !== contractor.name
                ? ` — ${contractor.name}`
                : ''}
            </option>
          ))}
        </select>
      </label>
      <label className="flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-xs text-slate-500 focus-within:border-blue-400 focus-within:bg-white">
        Site
        <select
          aria-label="Filter by site"
          value={siteFilter}
          onChange={(event) => onSiteChange(event.target.value)}
          disabled={optionsLoading}
          className="min-w-36 border-0 bg-transparent text-xs text-slate-800 outline-none disabled:opacity-60"
        >
          <option value="">All sites</option>
          {visibleSites.map((site) => (
            <option key={siteFilterValue(site)} value={siteFilterValue(site)}>
              {site.name || `Site #${site.id}`}
              {site.location ? ` — ${site.location}` : ''}
              {!tenantId ? ` · ${site.contractorBusiness || site.contractorName || site.tenantId}` : ''}
            </option>
          ))}
        </select>
      </label>
      {optionsError && <p role="alert" className="w-full text-xs text-red-600">{optionsError}</p>}
    </>
  )
}
