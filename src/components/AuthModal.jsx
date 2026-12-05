import { useEffect, useRef, useState } from 'react'
import { X, AlertCircle } from 'lucide-react'

// Temporary hardcoded credentials (frontend-only demo).
const DEMO_USER = 'admin'
const DEMO_PASS = 'admin123'

const inputCls =
  'w-full rounded-lg border border-white/10 bg-zinc-900/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-crimson-400/70 focus:ring-2 focus:ring-crimson-500/20'

function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-zinc-400">{label}</span>
      <input className={inputCls} {...props} />
    </label>
  )
}

export default function AuthModal({ mode, onModeChange, onClose, onSuccess }) {
  const [error, setError] = useState('')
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

  const handleLogin = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (f.get('username').trim() === DEMO_USER && f.get('password') === DEMO_PASS) {
      onSuccess({ name: 'Admin', username: DEMO_USER })
    } else {
      setError('Invalid username or password.')
    }
  }

  const handleSignup = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const name = f.get('name').trim()
    // Simulated account creation: no backend, user is logged in immediately.
    onSuccess({ name: name.split(' ')[0] || 'User', fullName: name, email: f.get('email'), company: f.get('company') })
  }

  const isLogin = mode === 'login'

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isLogin ? 'Login' : 'Sign up'}
        className="relative w-full max-w-md animate-fade-up rounded-2xl border border-white/10 bg-zinc-900/90 p-6 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-md p-1 text-zinc-500 transition hover:bg-white/10 hover:text-zinc-200"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6 grid grid-cols-2 rounded-lg bg-zinc-950/80 p-1 text-sm font-medium">
          {['login', 'signup'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className={`rounded-md py-1.5 transition ${
                mode === m ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {m === 'login' ? 'Login' : 'Sign Up'}
            </button>
          ))}
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-zinc-50">
          {isLogin ? 'Welcome back' : 'Create your account'}
        </h2>
        <p className="mb-5 mt-1 text-sm text-zinc-400">
          {isLogin ? 'Log in to upload and analyze your data.' : 'Start turning raw data into insights.'}
        </p>

        {error && (
          <div role="alert" className="mb-4 flex items-center gap-2 rounded-lg border border-crimson-500/30 bg-crimson-500/10 px-3 py-2 text-sm text-crimson-400">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        {isLogin ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <Field ref={firstRef} label="Username" name="username" autoComplete="username" required />
            <Field label="Password" name="password" type="password" autoComplete="current-password" required />
            <button type="submit" className="w-full rounded-lg bg-crimson-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-crimson-500/25 transition hover:bg-crimson-400">
              Login
            </button>
            <p className="text-center text-xs text-zinc-500">Demo credentials: admin / admin123</p>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="space-y-4">
            <Field label="Name" name="name" autoComplete="name" required />
            <Field label="Email" name="email" type="email" autoComplete="email" required />
            <Field label="Company Name" name="company" autoComplete="organization" required />
            <Field label="Password" name="password" type="password" autoComplete="new-password" minLength={6} required />
            <button type="submit" className="w-full rounded-lg bg-crimson-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-crimson-500/25 transition hover:bg-crimson-400">
              Create account
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
