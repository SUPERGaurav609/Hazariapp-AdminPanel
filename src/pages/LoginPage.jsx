import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router'
import { useAdminAuth } from '../auth/AdminAuthProvider.jsx'

function Icon({ name, className = 'h-5 w-5' }) {
  const common = { className, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  const paths = {
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /><path d="M12 14v3" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    eyeOff: <><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a15 15 0 0 1-3.1 4.1M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1 0 2-.2 2.9-.5" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
  }
  return <svg {...common}>{paths[name]}</svg>
}

function BrandMark({ small = false }) {
  return <div className={`relative grid shrink-0 place-items-center overflow-hidden bg-gradient-to-br from-orange-400 to-orange-600 font-extrabold text-white shadow-lg shadow-orange-600/25 ${small ? 'size-9 rounded-[11px] text-[19px]' : 'size-12 rounded-[15px] text-[25px]'}`} aria-hidden="true"><span className="relative z-10">H</span><i className="absolute -bottom-5 -right-3 size-10 rounded-full border-[7px] border-white/20" /></div>
}

export default function LoginPage() {
  const { login } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(identifier, password)
      setPassword('')
      const requestedPath = location.state?.from?.pathname
      navigate(requestedPath?.startsWith('/admin/') ? requestedPath : '/admin/dashboard', { replace: true })
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 font-sans text-slate-900 lg:h-dvh lg:min-h-0 lg:overflow-hidden">
      <div className="mx-auto grid min-h-screen w-full max-w-[1440px] lg:grid-cols-[1.02fr_0.98fr] lg:h-full lg:min-h-0">
        <aside className="relative hidden overflow-hidden bg-[radial-gradient(ellipse_at_0%_100%,rgba(37,99,235,0.2),transparent_42%),linear-gradient(145deg,#101b31_0%,#101a2b_54%,#17233a_100%)] px-8 py-6 text-white lg:flex lg:flex-col lg:justify-between xl:px-16 xl:py-8">
          <div className="pointer-events-none absolute -right-40 top-[9%] size-[22rem] rounded-full bg-blue-600/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-52 size-[22rem] rounded-full bg-orange-500/15 blur-3xl" />
          <div className="relative z-10 flex items-center gap-3"><BrandMark /><div><p className="text-lg font-extrabold tracking-[0.16em]">MERI HAJRI</p><p className="mt-0.5 text-sm text-slate-300">Central app management</p></div></div>
          <div className="relative z-10 max-w-xl py-5 xl:py-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold tracking-wide text-slate-200"><span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />YOUR WORKFORCE, IN ONE PLACE</div>
            <h1 className="max-w-lg text-4xl font-bold leading-[1.08] tracking-tight xl:text-5xl">A clearer view of <span className="text-orange-400">every workday.</span></h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-300 xl:text-lg">Keep attendance, sites and wage records organised with a workspace built for your team.</p>
            <div className="mt-7 grid max-w-lg grid-cols-2 gap-3">
              <div className="flex min-h-[68px] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.055] p-3 backdrop-blur-sm"><span className="grid size-[38px] shrink-0 place-items-center rounded-xl bg-blue-500/15 text-blue-300"><Icon name="shield" /></span><span><strong className="block text-xs font-semibold text-slate-50">Team overview</strong><small className="mt-1 block text-[10px] text-slate-400">Workers and sites</small></span></div>
              <div className="flex min-h-[68px] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.055] p-3 backdrop-blur-sm"><span className="grid size-[38px] shrink-0 place-items-center rounded-xl bg-orange-500/15 text-orange-300"><Icon name="arrow" /></span><span><strong className="block text-xs font-semibold text-slate-50">Clear records</strong><small className="mt-1 block text-[10px] text-slate-400">Attendance and wages</small></span></div>
            </div>
          </div>
          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400"><span>MADE FOR BETTER WORKDAYS</span><span>Secure workspace</span></div>
        </aside>

        <section className="flex min-h-screen flex-col bg-white px-5 py-4 sm:px-10 lg:min-h-0 lg:overflow-y-auto lg:px-12 lg:py-3 xl:px-16">
          <header className="flex items-center justify-between lg:justify-end"><div className="flex items-center gap-2.5 lg:hidden"><BrandMark small /><span className="text-sm font-extrabold tracking-[0.12em] text-slate-900">MERI HAJRI</span></div><div className="hidden items-center gap-2 rounded-full bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500 lg:flex"><Icon name="shield" className="h-4 w-4 text-emerald-600" />Secure sign in</div></header>
          <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-7 lg:min-h-0 lg:py-2">
            <div className="mb-6"><p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-blue-700">CENTRAL ADMIN PORTAL</p><h1 className="text-[2rem] font-bold tracking-tight text-slate-950 sm:text-4xl">Admin sign in</h1><p className="mt-2 text-sm leading-5 text-slate-500 sm:text-base">Manage every contractor, worker, site, attendance record, report and subscription plan from one place.</p></div>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Admin email</span><span className="flex min-h-12 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-600/10"><Icon name="mail" className="h-5 w-5 shrink-0 text-slate-400" /><input autoComplete="username" className="w-full min-w-0 border-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:outline-none focus-visible:outline-none focus:ring-0" name="identifier" onChange={(event) => setIdentifier(event.target.value)} placeholder="Enter your admin email" required value={identifier} /></span></label>
              <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Password</span><span className="flex min-h-12 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-600/10"><Icon name="lock" className="h-5 w-5 shrink-0 text-slate-400" /><input autoComplete="current-password" className="w-full min-w-0 border-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:outline-none focus-visible:outline-none focus:ring-0" name="password" onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required type={showPassword ? 'text' : 'password'} value={password} /><button aria-label={showPassword ? 'Hide password' : 'Show password'} className="grid shrink-0 place-items-center border-0 bg-transparent text-slate-500 transition hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600" onClick={() => setShowPassword((visible) => !visible)} type="button"><Icon name={showPassword ? 'eyeOff' : 'eye'} className="h-5 w-5" /></button></span></label>
              {error && <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] leading-5 text-red-700" role="alert">{error}</p>}
              <button className="group flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-700 to-blue-500 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-wait disabled:opacity-75" disabled={loading} type="submit"><span>{loading ? 'Signing in…' : 'Sign in to your account'}</span>{!loading && <Icon name="arrow" className="h-5 w-5 transition-transform group-hover:translate-x-1" />}{loading && <span className="size-[17px] animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />}</button>
              <p className="text-center text-xs leading-5 text-slate-400">Your account access is protected and your password is never saved in this browser.</p>
            </form>
          </div>
          <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-400 sm:flex-row"><span>© {new Date().getFullYear()} Meri Hajri</span><span>Central app management portal</span></footer>
        </section>
      </div>
    </main>
  )
}














