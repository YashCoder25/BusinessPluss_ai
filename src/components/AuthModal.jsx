import { useEffect, useRef, useState } from 'react'
import { X, AlertCircle, Loader2 } from 'lucide-react'
import { login, register, toUser } from '../api'


function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="mono-label mb-1.5 block text-ink3">{label}</span>
      <input className="field" {...props} />
    </label>
  )
}

export default function AuthModal({ mode, onModeChange, onClose, onSuccess }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const firstRef = useRef(null)

  useEffect(() => {
    firstRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, mode])

  const switchMode = (m) => {
    setError('')
    onModeChange(m)
  }

  const submit = (call) => async (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    setError('')
    setBusy(true)
    try {
      const { token, company } = await call(f)
      onSuccess(toUser(company), token)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const handleLogin = submit((f) => login({ username: f.username.trim(), password: f.password }))
  const handleSignup = submit((f) =>
    register({ company_name: f.company.trim(), username: f.username.trim(), email: f.email.trim(), password: f.password }),
  )

  const isLogin = mode === 'login'

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/55 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isLogin ? 'Login' : 'Sign up'}
        className="card relative w-full max-w-md animate-fade-up p-6 sm:p-8"
        style={{ boxShadow: 'var(--shadow)' }}
      >
        <span className="grad-x absolute inset-x-0 top-0 h-0.5 rounded-t-[8px]" />
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-md p-1 text-ink3 transition hover:bg-hover hover:text-ink">
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6 flex gap-5 border-b border-line">
          {['login', 'signup'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className={`mono-label relative pb-2.5 transition ${mode === m ? 'text-ink' : 'text-ink3 hover:text-ink2'}`}
            >
              {m === 'login' ? 'Login' : 'Sign Up'}
              {mode === m && <span className="grad-x absolute inset-x-0 -bottom-px h-0.5" />}
            </button>
          ))}
        </div>

        <h2 className="text-2xl font-semibold tracking-tight text-ink">{isLogin ? 'Welcome back' : 'Create your account'}</h2>
        <p className="mb-5 mt-1 text-sm text-ink2">
          {isLogin ? 'Log in to upload and analyze your data.' : 'Start turning raw data into structured insights.'}
        </p>

        {error && (
          <div role="alert" className="mb-4 flex items-center gap-2 rounded-md border border-bad/30 bg-bad-bg px-3 py-2 text-sm text-bad">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        {isLogin ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <Field ref={firstRef} label="Username" name="username" autoComplete="username" required />
            <Field label="Password" name="password" type="password" autoComplete="current-password" required />
            <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Login'}</button>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="space-y-4">
            <Field label="Company Name" name="company" autoComplete="organization" minLength={2} required />
            <Field label="Username" name="username" autoComplete="username" minLength={3} maxLength={30} pattern="[A-Za-z0-9_.\-]+" title="Letters, numbers, . _ - only" required />
            <Field label="Email" name="email" type="email" autoComplete="email" required />
            <Field label="Password" name="password" type="password" autoComplete="new-password" minLength={6} required />
            <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create account'}</button>
          </form>
        )}
      </div>
    </div>
  )
}
