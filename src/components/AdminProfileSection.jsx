import { useEffect, useState } from 'react'
import { changeAdminPassword, getAdminProfile, updateAdminProfile } from '../api/authApi.js'

const fieldClass = 'mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-50'

function FormMessage({ message, error = false }) {
  if (!message) return null
  return (
    <p role={error ? 'alert' : 'status'} className={`rounded-xl px-3.5 py-3 text-xs font-medium ${error ? 'border border-red-200 bg-red-50 text-red-700' : 'border border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
      {message}
    </p>
  )
}

export default function AdminProfileSection({ session, onSessionUpdate }) {
  const [profile, setProfile] = useState(session.admin)
  const [displayName, setDisplayName] = useState(session.admin?.displayName || '')
  const [email, setEmail] = useState(session.admin?.email || '')
  const [phone, setPhone] = useState(session.admin?.phone || '')
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState(false)
  const [profileSaving, setProfileSaving] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getAdminProfile(session.token, controller.signal)
      .then((result) => {
        if (!result?.admin) return
        setProfile(result.admin)
        setDisplayName(result.admin.displayName || '')
        setEmail(result.admin.email || '')
        setPhone(result.admin.phone || '')
        onSessionUpdate(result.admin)
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setProfileMessage(error.message)
          setProfileError(true)
        }
      })
    return () => controller.abort()
  }, [session.token, onSessionUpdate])

  async function saveProfile(event) {
    event.preventDefault()
    setProfileSaving(true)
    setProfileMessage('')
    setProfileError(false)
    try {
      const result = await updateAdminProfile(session.token, { displayName, email, phone })
      setProfile(result.admin)
      setDisplayName(result.admin.displayName || '')
      setEmail(result.admin.email || '')
      setPhone(result.admin.phone || '')
      onSessionUpdate(result.admin, result.token)
      setProfileMessage('Profile updated successfully.')
    } catch (error) {
      setProfileMessage(error.message)
      setProfileError(true)
    } finally {
      setProfileSaving(false)
    }
  }

  async function savePassword(event) {
    event.preventDefault()
    setPasswordMessage('')
    setPasswordError(false)
    if (newPassword.length < 8) {
      setPasswordMessage('New password must contain at least 8 characters.')
      setPasswordError(true)
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage('New password and confirmation do not match.')
      setPasswordError(true)
      return
    }

    setPasswordSaving(true)
    try {
      const result = await changeAdminPassword(session.token, { currentPassword, newPassword })
      onSessionUpdate(result.admin, result.token)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMessage('Password changed. Other admin sessions have been signed out.')
    } catch (error) {
      setPasswordMessage(error.message)
      setPasswordError(true)
    } finally {
      setPasswordSaving(false)
    }
  }

  const initial = String(profile?.displayName || profile?.email || 'A').trim().charAt(0).toUpperCase()

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
        <div className="h-28 bg-[linear-gradient(120deg,#0f172a_0%,#1d4ed8_70%,#60a5fa_100%)]" />
        <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:px-7">
          <div className="-mt-11 grid size-20 shrink-0 place-items-center rounded-2xl border-4 border-white bg-orange-500 text-2xl font-bold text-white shadow-sm">{initial}</div>
          <div className="min-w-0 pb-1">
            <h2 className="truncate text-lg font-semibold text-slate-900">{profile?.displayName || 'Admin profile'}</h2>
            <p className="mt-1 truncate text-xs text-slate-500">
              {profile?.email || 'Administrator account'}
              {profile?.phone ? ` • ${profile.phone}` : ''}
            </p>
          </div>
          <span className="sm:ml-auto sm:mb-2 inline-flex w-fit items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-[11px] font-semibold text-blue-700">
            <span className="size-1.5 rounded-full bg-blue-500" />Administrator
          </span>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <form onSubmit={saveProfile} className="space-y-5 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Personal details</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">Update the name and email shown for your admin account.</p>
          </div>
          <label className="block text-xs font-semibold text-slate-600">
            Display name
            <input className={fieldClass} required minLength={2} maxLength={80} autoComplete="name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Email address
            <input className={fieldClass} required type="email" maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Registered mobile number <span className="font-normal text-slate-400">(for OTP password reset)</span>
            <input className={fieldClass} type="tel" maxLength={15} autoComplete="tel" placeholder="10-digit mobile number" value={phone} onChange={(event) => setPhone(event.target.value)} />
          </label>
          <FormMessage message={profileMessage} error={profileError} />
          <button disabled={profileSaving} type="submit" className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60">
            {profileSaving ? 'Saving…' : 'Save profile'}
          </button>
        </form>

        <form onSubmit={savePassword} className="space-y-5 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Change password</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">Use at least 8 characters. Changing it signs out your other admin sessions.</p>
          </div>
          <label className="block text-xs font-semibold text-slate-600">
            Current password
            <input className={fieldClass} required type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            New password
            <input className={fieldClass} required minLength={8} maxLength={128} type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Confirm new password
            <input className={fieldClass} required minLength={8} maxLength={128} type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
          </label>
          <FormMessage message={passwordMessage} error={passwordError} />
          <button disabled={passwordSaving} type="submit" className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-700 disabled:cursor-wait disabled:opacity-60">
            {passwordSaving ? 'Updating…' : 'Change password'}
          </button>
        </form>
      </div>
    </div>
  )
}
