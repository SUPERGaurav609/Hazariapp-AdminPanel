import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router'
import { useAdminAuth } from '../auth/AdminAuthProvider.jsx'
import { resetAdminPassword, sendAdminResetOtp } from '../api/authApi.js'

function Icon({ name, className = 'h-5 w-5' }) {
  const common = { className, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  const paths = {
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /><path d="M12 14v3" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    eyeOff: <><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a15 15 0 0 1-3.1 4.1M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7c1 0 2-.2 2.9-.5" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    check: <><path d="M20 6 9 17l-5-5" /></>,
  }
  return <svg {...common}>{paths[name]}</svg>
}

function BrandMark({ small = false }) {
  return (
    <div className={`relative grid shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 font-semibold text-white shadow-md shadow-orange-500/20 ${small ? 'size-8 text-base' : 'size-11 text-xl'}`} aria-hidden="true">
      <span className="relative z-10">H</span>
    </div>
  )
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
  const [notice, setNotice] = useState('')
  const [forgotMode, setForgotMode] = useState(false)
  const [resetMobile, setResetMobile] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [sendingOtp, setSendingOtp] = useState(false)
  const [otpNotice, setOtpNotice] = useState('')
  const [resetOtp, setResetOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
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

  async function handleSendOtp() {
    setError('')
    setOtpNotice('')
    setSendingOtp(true)
    try {
      const res = await sendAdminResetOtp(resetMobile)
      setOtpSent(true)
      setOtpNotice(res.message || 'OTP sent to your registered mobile number.')
    } catch (otpError) {
      setError(otpError.message)
    } finally {
      setSendingOtp(false)
    }
  }

  async function handleForgotSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }
    setLoading(true)
    try {
      const res = await resetAdminPassword({
        mobileNumber: resetMobile,
        otp: resetOtp,
        newPassword,
      })
      if (res.email) setIdentifier(res.email)
      setNotice(res.message || 'Password reset successfully. Please sign in.')
      setForgotMode(false)
      setPassword('')
      setResetMobile('')
      setOtpSent(false)
      setOtpNotice('')
      setResetOtp('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (resetError) {
      setError(resetError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 lg:h-dvh lg:min-h-0 lg:overflow-hidden">
      <div className="mx-auto grid min-h-screen w-full max-w-[1440px] lg:grid-cols-[1fr_1fr] lg:h-full lg:min-h-0">

        {/* Left panel */}
        <aside className="relative hidden overflow-hidden bg-[linear-gradient(145deg,#0f172a_0%,#1e293b_100%)] px-10 py-8 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
          <div className="pointer-events-none absolute -right-32 top-0 size-[28rem] rounded-full bg-blue-600/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-40 size-[24rem] rounded-full bg-orange-500/10 blur-3xl" />

          <div className="relative z-10 flex items-center gap-3">
            <BrandMark />
            <div>
              <p className="text-sm font-semibold tracking-widest text-white">MERI HAJRI</p>
              <p className="text-xs text-slate-400 mt-0.5">Admin Console</p>
            </div>
          </div>

          <div className="relative z-10 max-w-md py-6">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-slate-300">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              WORKFORCE MANAGEMENT PLATFORM
            </div>
            <h1 className="text-3xl font-semibold leading-snug tracking-tight text-white xl:text-4xl">
              A clearer view of<br /><span className="text-orange-400">every workday.</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Keep attendance, sites and wage records organised with a workspace built for your team.
            </p>
            <div className="mt-8 space-y-3">
              {[
                { icon: 'shield', title: 'Team overview', desc: 'Workers, sites and contractors' },
                { icon: 'check', title: 'Clear records', desc: 'Attendance, wages and advances' },
              ].map((item) => (
                <div key={item.title} className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/5 px-4 py-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/8 text-blue-300">
                    <Icon name={item.icon} className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-slate-200">{item.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/8 pt-5 text-[11px] text-slate-500">
            <span>© {new Date().getFullYear()} Meri Hajri</span>
            <span>Secure workspace</span>
          </div>
        </aside>

        {/* Right panel */}
        <section className="flex min-h-screen flex-col bg-white px-6 py-5 sm:px-10 lg:min-h-0 lg:overflow-y-auto lg:px-12 xl:px-16">
          <header className="flex items-center justify-between lg:justify-end">
            <div className="flex items-center gap-2.5 lg:hidden">
              <BrandMark small />
              <span className="text-sm font-semibold tracking-widest text-slate-800">MERI HAJRI</span>
            </div>
            <div className="hidden items-center gap-1.5 rounded-full bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-500 lg:flex">
              <Icon name="shield" className="h-3.5 w-3.5 text-emerald-500" />
              Secure sign in
            </div>
          </header>

          <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-8 lg:py-4">
            <div className="mb-7">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-blue-600">Admin Portal</p>
              <h1 className="text-2xl font-semibold text-slate-900">
                {forgotMode ? 'Reset your password' : 'Sign in to your account'}
              </h1>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                {forgotMode
                  ? 'Verify the mobile number registered in your Admin Profile with OTP and set a new password.'
                  : 'Manage contractors, workers, attendance and subscriptions from one place.'}
              </p>
            </div>

            {!forgotMode ? (
              <form className="space-y-4" onSubmit={handleSubmit}>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">Email address</span>
                  <span className="flex h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-3 focus-within:ring-blue-500/10">
                    <Icon name="mail" className="h-4 w-4 shrink-0 text-slate-400" />
                    <input
                      autoComplete="username"
                      className="w-full border-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                      name="identifier"
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="admin@example.com"
                      required
                      value={identifier}
                    />
                  </span>
                </label>

                <label className="block">
                  <span className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-600">
                    <span>Password</span>
                    <button
                      type="button"
                      onClick={() => {
                        setError('')
                        setNotice('')
                        setForgotMode(true)
                      }}
                      className="border-0 bg-transparent p-0 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </span>
                  <span className="flex h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-3 focus-within:ring-blue-500/10">
                    <Icon name="lock" className="h-4 w-4 shrink-0 text-slate-400" />
                    <input
                      autoComplete="current-password"
                      className="w-full border-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                      name="password"
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                    />
                    <button
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="grid shrink-0 place-items-center border-0 bg-transparent text-slate-400 transition hover:text-slate-600"
                      onClick={() => setShowPassword((v) => !v)}
                      type="button"
                    >
                      <Icon name={showPassword ? 'eyeOff' : 'eye'} className="h-4 w-4" />
                    </button>
                  </span>
                </label>

                {notice && (
                  <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700" role="status">
                    {notice}
                  </p>
                )}

                {error && (
                  <p className="rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-xs text-red-600" role="alert">
                    {error}
                  </p>
                )}

                <button
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
                  disabled={loading}
                  type="submit"
                >
                  {loading ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
                      Signing in…
                    </>
                  ) : (
                    <>Sign in<Icon name="arrow" className="h-4 w-4" /></>
                  )}
                </button>

                <p className="text-center text-[11px] text-slate-400">
                  Your session is protected and your password is never stored in this browser.
                </p>
              </form>
            ) : (
              <form className="space-y-4" onSubmit={handleForgotSubmit}>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">Registered Mobile Number</span>
                  <div className="flex gap-2">
                    <span className="flex h-11 flex-1 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-3 focus-within:ring-blue-500/10">
                      <Icon name="shield" className="h-4 w-4 shrink-0 text-slate-400" />
                      <input
                        autoComplete="tel"
                        className="w-full border-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                        maxLength={15}
                        onChange={(e) => {
                          setResetMobile(e.target.value)
                          if (otpSent) {
                            setOtpSent(false)
                            setOtpNotice('')
                          }
                        }}
                        placeholder="10-digit mobile from Admin Profile"
                        required
                        type="tel"
                        value={resetMobile}
                      />
                    </span>
                    <button
                      type="button"
                      disabled={sendingOtp || !resetMobile.trim()}
                      onClick={handleSendOtp}
                      className="h-11 shrink-0 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {sendingOtp ? 'Sending…' : otpSent ? 'Resend OTP' : 'Send OTP'}
                    </button>
                  </div>
                </label>

                {otpNotice && (
                  <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700" role="status">
                    {otpNotice}
                  </p>
                )}

                <label className="block">
                  <span className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-600">
                    <span>Verification OTP</span>
                    <span className="text-[11px] text-slate-400">{otpSent ? 'OTP sent (valid 10 min)' : 'Click Send OTP first'}</span>
                  </span>
                  <span className="flex h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-3 focus-within:ring-blue-500/10">
                    <Icon name="shield" className="h-4 w-4 shrink-0 text-slate-400" />
                    <input
                      className="w-full border-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                      disabled={!otpSent}
                      maxLength={8}
                      onChange={(e) => setResetOtp(e.target.value)}
                      placeholder="Enter OTP"
                      required
                      value={resetOtp}
                    />
                  </span>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">New password</span>
                  <span className="flex h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-3 focus-within:ring-blue-500/10">
                    <Icon name="lock" className="h-4 w-4 shrink-0 text-slate-400" />
                    <input
                      autoComplete="new-password"
                      className="w-full border-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                      minLength={8}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      required
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                    />
                    <button
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                      className="grid shrink-0 place-items-center border-0 bg-transparent text-slate-400 transition hover:text-slate-600"
                      onClick={() => setShowNewPassword((v) => !v)}
                      type="button"
                    >
                      <Icon name={showNewPassword ? 'eyeOff' : 'eye'} className="h-4 w-4" />
                    </button>
                  </span>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">Confirm new password</span>
                  <span className="flex h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-3 focus-within:ring-blue-500/10">
                    <Icon name="lock" className="h-4 w-4 shrink-0 text-slate-400" />
                    <input
                      autoComplete="new-password"
                      className="w-full border-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                      minLength={8}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      required
                      type={showNewPassword ? 'text' : 'password'}
                      value={confirmPassword}
                    />
                  </span>
                </label>

                {error && (
                  <p className="rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-xs text-red-600" role="alert">
                    {error}
                  </p>
                )}

                <button
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
                  disabled={loading}
                  type="submit"
                >
                  {loading ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
                      Resetting password…
                    </>
                  ) : (
                    <>Reset password<Icon name="arrow" className="h-4 w-4" /></>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setError('')
                    setNotice('')
                    setForgotMode(false)
                  }}
                  className="w-full border-0 bg-transparent py-1 text-center text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  ← Back to sign in
                </button>
              </form>
            )}
          </div>

          <footer className="flex items-center justify-between border-t border-slate-100 pt-4 text-[11px] text-slate-400">
            <span>© {new Date().getFullYear()} Meri Hajri</span>
            <span>Central management portal</span>
          </footer>
        </section>
      </div>
    </main>
  )
}
